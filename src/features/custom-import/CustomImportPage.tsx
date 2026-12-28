import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Camera,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  FileJson,
  ImagePlus,
  Sparkles,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { RichText } from '@/components/RichText';
import { useActiveSubject } from '@/hooks/useActiveSubject';
import { PRACTICE_QUESTIONS } from '@/content/question-bank';
import {
  QuestionSchema,
  type ChapterId,
  type Question,
  type StudyGuideDeck,
  type StudyGuideItem,
  type StudyGuideItemKind,
  type StudyGuidePage,
} from '@/content/schemas';
import { db } from '@/lib/db';
import {
  compressImageBlob,
  createDemoStudyGuideDataUrl,
  createStudyGuideItems,
  extractQuestionsFromImage,
  gradeStudyGuideItems,
  parseQuickAnswerKey,
} from '@/lib/image-study-guide';
import {
  scanParsedTextIssues,
  scanRawJsonLatexIssues,
  type LatexWarning,
} from '@/lib/latex-guard';

function getPromptTemplate(isEnglish: boolean): string {
  const subjectName = isEnglish ? 'Tiếng Anh 11 (Global Success)' : 'Vật lí 11';
  const latexRule = isEnglish
    ? '2. Giữ nguyên câu tiếng Anh, ký hiệu phiên âm và dấu [gạch chân] nếu có.\n3. TUYỆT ĐỐI KHÔNG chèn HTML thô (<br>, <b>, <div>...).'
    : '2. Mọi lệnh LaTeX trong JSON phải ESCAPE 2 DẤU GẠCH CHÉO: viết "\\\\lambda", "\\\\frac", "\\\\text", "\\\\mu", "\\\\pi", "\\\\omega", "\\\\Delta".\n3. TUYỆT ĐỐI KHÔNG chèn HTML thô (<br>, <b>, <div>...).';
  return `Hãy chuyển bộ câu hỏi ${subjectName} dưới đây thành một mảng JSON hợp lệ theo ĐÚNG schema sau.
Quy tắc bắt buộc:
1. Chỉ xuất JSON thuần (không bọc lời giải thích ngoài code block).
${latexRule}
4. Trường "type" chỉ dùng: "multiple_choice" | "true_false" | "short_answer" | "essay".
5. Trường "difficulty" chỉ dùng: "biet" | "hieu" | "van_dung".
6. Mọi câu đều đặt "reviewed": false, "version": 1, "source": "custom_import".
7. Đủ 3 nấc "hints" và "solution" gồm "formulaAndUnits" & "finalAnswerAndTrap" (câu tính toán thêm "summaryAndConversion" & "calculation").
8. Kiểm tra lại đáp án trước khi xuất. Nếu chỗ nào trong ảnh đề cương mờ/thiếu dữ kiện, hãy ghi chú rõ để tôi kiểm tra.

[Dán nội dung hoặc đính kèm ảnh đề cương của bạn tại đây]`;
}

const SAMPLE_CUSTOM_JSON = JSON.stringify(
  [
    {
      id: 'dc-sample-001',
      lessonId: 'c2-b12b',
      chapter: 'ch2',
      topicId: 'c2-giao-thoa',
      topic: 'Giao thoa ánh sáng khe Young',
      difficulty: 'hieu',
      type: 'short_answer',
      skills: ['doi-don-vi', 'chon-cong-thuc'],
      prompt:
        'Đề cương lớp: Trong thí nghiệm khe Young, $\\lambda = 500\\,\\text{nm}$, $a = 1\\,\\text{mm}$, $D = 2{,}4\\,\\text{m}$. Tính khoảng vân $i$ (đơn vị $\\text{mm}$).',
      correctAnswer: 1.2,
      unit: 'mm',
      rounding: { decimals: 1, tolerance: 0.01 },
      hints: [
        'Đổi $\\lambda$ từ $\\text{nm}$ sang $\\mu\\text{m}$.',
        'Dùng công thức $i = \\frac{\\lambda D}{a}$.',
        'Tính $0{,}5 \\times 2{,}4 \\div 1$.',
      ],
      solution: {
        formulaAndUnits: '$i = \\frac{\\lambda D}{a}$ ($\\lambda$: $\\mu$m, $D$: m, $a$: mm $\\Rightarrow i$: mm).',
        summaryAndConversion: '**Đổi đơn vị:** $\\lambda = 500\\,\\text{nm} = 0{,}5\\,\\mu\\text{m}$.',
        calculation: '$i = \\frac{0{,}5 \\cdot 2{,}4}{1} = 1{,}2\\,\\text{mm}$.',
        finalAnswerAndTrap: 'Chốt: **1,2** ($\\text{mm}$).',
      },
      reviewed: false,
      version: 1,
      source: 'custom_import',
    },
  ],
  null,
  2,
);

const QUICK_SYMBOLS = ['λ', 'ω', 'φ', 'Δ', 'π', 'μm', 'Ω', 'm/s²', '²', '⇒'];

const CHAPTER_LABELS: Record<ChapterId, string> = {
  ch0: 'Chặng 0 · Nền tảng',
  ch1: 'Ch.1 · Dao động',
  ch2: 'Ch.2 · Sóng',
  ch3: 'Ch.3 · Điện trường',
  ch4: 'Ch.4 · Dòng điện',
};

type DuplicatePolicy = 'prefix' | 'skip' | 'overwrite';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

function defaultDeckTitle(isEnglish = false): string {
  const subject = isEnglish ? 'Tiếng Anh 11' : 'Vật lí 11';
  return `Đề cương ${subject} (${new Date().toLocaleDateString('vi-VN')})`;
}

export function CustomImportPage() {
  const activeSubject = useActiveSubject();
  const isEnglish = activeSubject.id === 'anh11';
  const [mainTab, setMainTab] = useState<'image' | 'json'>('image');
  const [toast, setToast] = useState<string | null>(null);

  // Image Study Guide state
  const [decks, setDecks] = useState<StudyGuideDeck[]>([]);
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [zoomPct, setZoomPct] = useState<100 | 150 | 200>(100);
  const [studySubTab, setStudySubTab] = useState<'sheet' | 'note' | 'ai'>('sheet');
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [showGraded, setShowGraded] = useState(false);
  const [revealedKeyIds, setRevealedKeyIds] = useState<Record<string, boolean>>({});
  const [keyBoxOpen, setKeyBoxOpen] = useState(false);
  const [showKeyInputText, setShowKeyInputText] = useState(false);
  const [quickKeyInput, setQuickKeyInput] = useState('');

  // Staging area for creating a new deck
  const [draftTitle, setDraftTitle] = useState<string>(() => defaultDeckTitle(isEnglish));
  const [draftChapter, setDraftChapter] = useState<ChapterId>('ch2');
  const [stagedImages, setStagedImages] = useState<string[]>([]);
  const [busyImg, setBusyImg] = useState(false);

  // Optional AI extraction state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPreview, setAiPreview] = useState<Question[]>([]);

  // JSON Import state (Tab 2)
  const [rawJson, setRawJson] = useState('');
  const [dupPolicy, setDupPolicy] = useState<DuplicatePolicy>('prefix');
  const [rawWarnings, setRawWarnings] = useState<LatexWarning[]>([]);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [validPreview, setValidPreview] = useState<Question[]>([]);
  const [savedItems, setSavedItems] = useState<Question[]>([]);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const appendInputRef = useRef<HTMLInputElement>(null);
  const pageNoteRef = useRef<HTMLTextAreaElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 3200);
  }, []);

  const loadAll = useCallback(async () => {
    const [customRows, deckRows] = await Promise.all([
      db.customQuestions.toArray(),
      db.studyGuides.orderBy('updatedAt').reverse().toArray(),
    ]);
    setSavedItems(customRows);
    setDecks(deckRows);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    setShowGraded(false);
    setRevealedKeyIds({});
    setOnlyWrong(false);
    setKeyBoxOpen(false);
    setQuickKeyInput('');
    setShowKeyInputText(false);
  }, [activeDeckId, activePageIdx]);

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? null,
    [decks, activeDeckId],
  );
  const activePage: StudyGuidePage | null = activeDeck
    ? (activeDeck.pages[activePageIdx] ?? activeDeck.pages[0] ?? null)
    : null;

  const gradeSummary = useMemo(
    () => (activePage ? gradeStudyGuideItems(activePage.items) : null),
    [activePage],
  );

  const persistDeck = useCallback(async (updated: StudyGuideDeck) => {
    const next = { ...updated, updatedAt: Date.now() };
    await db.studyGuides.put(next);
    setDecks((prev) => {
      const rest = prev.filter((d) => d.id !== next.id);
      return [next, ...rest];
    });
  }, []);

  const addCompressedBlobs = useCallback(
    async (blobs: Blob[], appendToActive = false) => {
      if (blobs.length === 0) return;
      setBusyImg(true);
      try {
        const urls: string[] = [];
        for (const blob of blobs) {
          const url = await compressImageBlob(blob);
          if (url) urls.push(url);
        }
        if (urls.length === 0) return;

        if (appendToActive && activeDeck) {
          const start = activeDeck.pages.length;
          const added: StudyGuidePage[] = urls.map((dataUrl, i) => ({
            id: `sgp-${Date.now().toString(36)}-${start + i + 1}`,
            label: `Trang ${start + i + 1}`,
            dataUrl,
            items: [],
          }));
          const updated: StudyGuideDeck = {
            ...activeDeck,
            pages: [...activeDeck.pages, ...added],
            updatedAt: Date.now(),
          };
          await persistDeck(updated);
          setActivePageIdx(start);
          showToast(`Đã thêm ${added.length} trang ảnh vào bộ đề cương!`);
        } else {
          setStagedImages((prev) => [...prev, ...urls]);
          showToast(`Đã thêm ${urls.length} ảnh đề cương — bấm "Lưu & Học ngay" để bắt đầu!`);
        }
      } finally {
        setBusyImg(false);
      }
    },
    [activeDeck, persistDeck, showToast],
  );

  // Listen to Ctrl+V / Cmd+V paste anywhere while on the Image tab
  useEffect(() => {
    if (mainTab !== 'image') return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        void addCompressedBlobs(imageFiles, Boolean(activeDeck));
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [mainTab, activeDeck, addCompressedBlobs]);

  const handlePasteButton = async () => {
    try {
      if (navigator.clipboard && 'read' in navigator.clipboard) {
        const clipItems = await navigator.clipboard.read();
        const blobs: Blob[] = [];
        for (const ci of clipItems) {
          const imgType = ci.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            blobs.push(await ci.getType(imgType));
          }
        }
        if (blobs.length > 0) {
          await addCompressedBlobs(blobs, Boolean(activeDeck));
          return;
        }
      }
    } catch {
      // Clipboard API permission denied or unsupported on mobile browser
    }
    showToast('Chưa thấy ảnh trong bộ nhớ tạm — nhấn Ctrl+V (máy tính) hoặc bấm Chọn ảnh / Chụp ảnh nhé.');
  };

  const handlePickFiles = (e: ChangeEvent<HTMLInputElement>, appendToActive = false) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length > 0) {
      void addCompressedBlobs(files, appendToActive);
    }
  };

  const handleCreateDemoDeck = async () => {
    const dataUrl = createDemoStudyGuideDataUrl();
    if (!dataUrl) return;
    const now = Date.now();
    const deck: StudyGuideDeck = {
      id: `sg-${now.toString(36)}`,
      title: 'Đề cương mẫu · Chương 2: Sóng',
      chapter: 'ch2',
      createdAt: now,
      updatedAt: now,
      pages: [
        {
          id: `sgp-${now.toString(36)}-1`,
          label: 'Trang 1',
          dataUrl,
          note: 'Nhớ: v = λ·f, đơn vị λ là m (SI).',
          items: createStudyGuideItems(4, 'mc', 1).map((it, idx) => ({
            ...it,
            answerKey: ['A', 'C', 'C', 'D'][idx],
          })),
        },
      ],
    };
    await persistDeck(deck);
    setActiveDeckId(deck.id);
    setActivePageIdx(0);
    setStudySubTab('sheet');
    setShowGraded(false);
    setRevealedKeyIds({});
    setOnlyWrong(false);
    showToast('Đã mở ảnh đề cương mẫu kèm 4 câu (đáp án đã ẩn sẵn để em tự làm)!');
  };

  const handleSaveNewDeck = async () => {
    if (stagedImages.length === 0) return;
    const now = Date.now();
    const deck: StudyGuideDeck = {
      id: `sg-${now.toString(36)}`,
      title: draftTitle.trim() || defaultDeckTitle(isEnglish),
      chapter: draftChapter,
      createdAt: now,
      updatedAt: now,
      pages: stagedImages.map((dataUrl, i) => ({
        id: `sgp-${now.toString(36)}-${i + 1}`,
        label: `Trang ${i + 1}`,
        dataUrl,
        items: [],
      })),
    };
    await persistDeck(deck);
    setStagedImages([]);
    setDraftTitle(defaultDeckTitle(isEnglish));
    setActiveDeckId(deck.id);
    setActivePageIdx(0);
    setStudySubTab('sheet');
    setShowGraded(false);
    setOnlyWrong(false);
    showToast(`Đã lưu offline ${deck.pages.length} trang ảnh đề cương!`);
  };

  const handleDeleteDeck = async (id: string) => {
    if (!window.confirm('Xóa bộ ảnh đề cương này khỏi máy?')) return;
    await db.studyGuides.delete(id);
    setDecks((prev) => prev.filter((d) => d.id !== id));
    if (activeDeckId === id) {
      setActiveDeckId(null);
      setActivePageIdx(0);
    }
  };

  const updateActivePage = async (updater: (page: StudyGuidePage) => StudyGuidePage) => {
    if (!activeDeck || !activePage) return;
    const nextPages = activeDeck.pages.map((p, idx) => (idx === activePageIdx ? updater(p) : p));
    await persistDeck({ ...activeDeck, pages: nextPages });
  };

  const handleAddItems = async (kind: StudyGuideItemKind, count: number) => {
    if (!activePage) return;
    const startNumber = activePage.items.length + 1;
    const added = createStudyGuideItems(count, kind, startNumber);
    await updateActivePage((p) => ({ ...p, items: [...p.items, ...added] }));
    setShowGraded(false);
  };

  const handleUpdateItem = async (itemId: string, patch: Partial<StudyGuideItem>) => {
    await updateActivePage((p) => ({
      ...p,
      items: p.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    }));
  };

  const handleDeleteItem = async (itemId: string) => {
    await updateActivePage((p) => ({
      ...p,
      items: p.items.filter((it) => it.id !== itemId),
    }));
  };

  const handleApplyQuickKey = async () => {
    if (!activePage) return;
    const parsed = parseQuickAnswerKey(quickKeyInput);
    const keys = Object.keys(parsed);
    if (keys.length === 0) {
      showToast('Chưa đọc được đáp án. Thử gõ dạng: 1A 2C 3B 4D hoặc ACBDA.');
      return;
    }
    const maxNum = Math.max(...keys.map(Number));
    let items = [...activePage.items];
    if (items.length < maxNum) {
      items = [...items, ...createStudyGuideItems(maxNum - items.length, 'mc', items.length + 1)];
    }
    items = items.map((it, idx) => {
      const k = parsed[idx + 1];
      return k ? { ...it, answerKey: k } : it;
    });
    await updateActivePage((p) => ({ ...p, items }));
    setQuickKeyInput('');
    setShowKeyInputText(false);
    setKeyBoxOpen(false);
    setShowGraded(false);
    setRevealedKeyIds({});
    showToast(`Đã lưu ẩn ${keys.length} đáp án! Làm bài xong hãy bấm "Chấm điểm" nhé.`);
  };

  const handleInsertNoteSymbol = async (sym: string) => {
    if (!activePage) return;
    const cur = activePage.note ?? '';
    const el = pageNoteRef.current;
    const start = el?.selectionStart ?? cur.length;
    const end = el?.selectionEnd ?? cur.length;
    const next = cur.slice(0, start) + sym + cur.slice(end);
    await updateActivePage((p) => ({ ...p, note: next }));
    requestAnimationFrame(() => {
      pageNoteRef.current?.focus();
    });
  };

  const handleScanImageAi = async () => {
    if (!activeDeck || !activePage) return;
    setAiLoading(true);
    setAiError(null);
    setAiPreview([]);
    const res = await extractQuestionsFromImage(activePage.dataUrl, activeDeck.chapter);
    setAiLoading(false);
    if (!res.ok) {
      setAiError(res.error);
      return;
    }
    setAiPreview(res.questions);
    showToast(`AI đã tách được ${res.questions.length} câu hỏi hợp lệ!`);
  };

  const handleSaveAiQuestions = async () => {
    if (aiPreview.length === 0) return;
    await db.customQuestions.bulkPut(aiPreview);
    await loadAll();
    setAiPreview([]);
    showToast(`Đã lưu ${aiPreview.length} câu hỏi vào Ngân hàng Đề cương — vào Luyện để làm ngay!`);
  };

  // JSON Tab handlers (unchanged logic)
  const handleCopyPrompt = async () => {
    const promptText = getPromptTemplate(isEnglish);
    try {
      await navigator.clipboard.writeText(promptText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = promptText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('Đã sao chép prompt mẫu! Em dán vào AI kèm ảnh/nội dung đề cương.');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRawJson(String(reader.result ?? ''));
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleValidate = () => {
    setRawWarnings([]);
    setItemErrors([]);
    setValidPreview([]);
    const trimmed = rawJson.trim();
    if (!trimmed) {
      setItemErrors(['Vui lòng dán nội dung JSON hoặc chọn tệp .json.']);
      return;
    }
    setRawWarnings(scanRawJsonLatexIssues(trimmed));

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      setItemErrors([
        `Lỗi cú pháp JSON: ${err instanceof Error ? err.message : 'Không đọc được JSON'}. Hãy kiểm tra dấu ngoặc kép hoặc lệnh LaTeX thiếu \\\\.`,
      ]);
      return;
    }

    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const errs: string[] = [];
    const okList: Question[] = [];

    arr.forEach((rawItem, idx) => {
      const check = QuestionSchema.safeParse(rawItem);
      if (!check.success) {
        const msgs = check.error.issues.map((i) => `${i.path.join('.') || 'root'}: ${i.message}`).join('; ');
        errs.push(`Câu #${idx + 1}: ${msgs}`);
        return;
      }
      const textIssues: LatexWarning[] = [];
      for (const s of collectStrings(check.data)) textIssues.push(...scanParsedTextIssues(s));
      if (textIssues.length > 0) {
        errs.push(`Câu #${idx + 1} (${check.data.id}): ${textIssues.map((w) => w.message).join(' ')}`);
        return;
      }
      okList.push({ ...check.data, reviewed: false, source: 'custom_import', examPoolOnly: false });
    });

    setItemErrors(errs);
    setValidPreview(okList);
  };

  const handleConfirmImport = async () => {
    if (validPreview.length === 0) return;
    const existingIds = new Set([
      ...PRACTICE_QUESTIONS.map((q) => q.id),
      ...savedItems.map((q) => q.id),
    ]);
    const toPut: Question[] = [];
    let skipped = 0;

    for (const q of validPreview) {
      if (existingIds.has(q.id)) {
        if (dupPolicy === 'skip') {
          skipped++;
          continue;
        }
        if (dupPolicy === 'prefix') {
          toPut.push({ ...q, id: `dc-${Date.now().toString(36)}-${q.id}` });
          continue;
        }
      }
      toPut.push(q);
    }

    if (toPut.length > 0) await db.customQuestions.bulkPut(toPut);
    await loadAll();
    setValidPreview([]);
    setRawJson('');
    setRawWarnings([]);
    setItemErrors([]);
    showToast(`Đã nhập ${toPut.length} câu hỏi${skipped > 0 ? ` (bỏ qua ${skipped} câu trùng)` : ''}!`);
  };

  const handleDeleteSaved = async (id: string) => {
    await db.customQuestions.delete(id);
    await loadAll();
  };

  const cycleZoom = () => setZoomPct((z) => (z === 100 ? 150 : z === 150 ? 200 : 100));

  const visibleItems = useMemo(() => {
    if (!activePage) return [];
    if (!onlyWrong || !gradeSummary) return activePage.items;
    return activePage.items.filter((it) => gradeSummary.wrongIds.includes(it.id));
  }, [activePage, onlyWrong, gradeSummary]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Đề cương của tôi</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Dán trực tiếp hoặc chụp ảnh đề cương trên lớp để học &amp; chấm điểm ngay — lưu offline trên máy.
        </p>
      </div>

      {/* Top 2-Tab Segmented Control */}
      <div
        className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
        role="tablist"
        aria-label="Cách thêm đề cương"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === 'image'}
          onClick={() => setMainTab('image')}
          className={`min-h-[44px] rounded-lg px-2 text-sm font-semibold transition-colors ${
            mainTab === 'image'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Dán ảnh đề cương
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === 'json'}
          onClick={() => setMainTab('json')}
          className={`min-h-[44px] rounded-lg px-2 text-sm font-semibold transition-colors ${
            mainTab === 'json'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Nhập JSON (nâng cao)
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--color-success)]"
        >
          {toast}
        </div>
      )}

      {/* ==================== TAB 1: IMAGE STUDY GUIDE ==================== */}
      {mainTab === 'image' && (
        <div className="space-y-5">
          {!activeDeck ? (
            <>
              {/* Upload / Paste / Camera Card */}
              <Card className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    Dán ảnh hoặc chụp ảnh đề cương
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Trên máy tính có thể bấm <strong>Ctrl+V</strong> trực tiếp để dán ảnh chụp màn hình.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => void handlePasteButton()}
                    disabled={busyImg}
                    className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
                  >
                    <ClipboardPaste className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>Dán ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    disabled={busyImg}
                    className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
                  >
                    <ImagePlus className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>Chọn ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={busyImg}
                    className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
                  >
                    <Camera className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>Chụp ảnh</span>
                  </button>
                </div>

                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handlePickFiles(e, false)}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handlePickFiles(e, false)}
                />

                {stagedImages.length > 0 ? (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <label className="text-xs font-semibold text-[var(--text-secondary)]">
                        Tên bộ đề cương
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-medium text-[var(--text-primary)]"
                        />
                      </label>
                      <label className="text-xs font-semibold text-[var(--text-secondary)]">
                        Chương trọng tâm
                        <select
                          value={draftChapter}
                          onChange={(e) => setDraftChapter(e.target.value as ChapterId)}
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-medium text-[var(--text-primary)]"
                        >
                          {Object.entries(CHAPTER_LABELS).map(([k, lbl]) => (
                            <option key={k} value={k}>{lbl}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {stagedImages.map((src, i) => (
                        <div key={i} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border)]">
                          <img src={src} alt={`Ảnh tạm ${i + 1}`} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setStagedImages((prev) => prev.filter((_, idx) => idx !== i))}
                            aria-label={`Bỏ ảnh ${i + 1}`}
                            className="absolute right-0.5 top-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <Button fullWidth onClick={() => void handleSaveNewDeck()}>
                      <span>Lưu &amp; Học ngay ({stagedImages.length} trang)</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleCreateDemoDeck()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1-soft)] px-3.5 text-xs font-bold text-[var(--accent-ch1)]"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Thử ảnh đề cương mẫu</span>
                    </button>
                  </div>
                )}
              </Card>

              {/* Saved Image Decks */}
              <Card className="space-y-3">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Bộ ảnh đề cương đã lưu ({decks.length})
                </h2>
                {decks.length === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Chưa có ảnh đề cương nào. Dán/chụp ảnh phía trên hoặc bấm <strong>Thử ảnh đề cương mẫu</strong> để trải nghiệm ngay!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {decks.map((d) => {
                      const masteredCount = d.pages.filter((p) => p.mastered).length;
                      return (
                        <div
                          key={d.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {d.pages[0] && (
                              <img
                                src={d.pages[0].dataUrl}
                                alt={d.title}
                                className="h-12 w-10 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-sm font-bold text-[var(--text-primary)]">{d.title}</div>
                              <div className="text-xs text-[var(--text-secondary)]">
                                {d.pages.length} trang · Đã thuộc {masteredCount}/{d.pages.length} · {d.chapter.toUpperCase()}
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveDeckId(d.id);
                                setActivePageIdx(0);
                                setShowGraded(false);
                                setOnlyWrong(false);
                                setAiError(null);
                                setAiPreview([]);
                              }}
                              className="min-h-[44px] rounded-xl bg-[var(--accent-ch1)] px-3 text-xs font-bold text-[var(--accent-ch1-ink)]"
                            >
                              Mở học
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteDeck(d.id)}
                              aria-label={`Xóa bộ ${d.title}`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--color-error)]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </>
          ) : (
            /* Active Image Study Workspace */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveDeckId(null);
                    setActivePageIdx(0);
                    setZoomPct(100);
                  }}
                  className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                >
                  ← Danh sách ảnh
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => appendInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <ImagePlus className="h-4 w-4 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>Thêm trang</span>
                  </button>
                  <input
                    ref={appendInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handlePickFiles(e, true)}
                  />
                </div>
              </div>

              <Card className="space-y-3 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="min-w-0 truncate text-base font-bold text-[var(--text-primary)]">
                    {activeDeck.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => void updateActivePage((p) => ({ ...p, mastered: !p.mastered }))}
                    aria-pressed={Boolean(activePage?.mastered)}
                    className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3 text-xs font-bold ${
                      activePage?.mastered
                        ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{activePage?.mastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                  </button>
                </div>

                {/* Page switcher + zoom control */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activePageIdx === 0}
                      onClick={() => setActivePageIdx((i) => Math.max(0, i - 1))}
                      className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold disabled:opacity-40"
                    >
                      Trước
                    </button>
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      Trang {activePageIdx + 1}/{activeDeck.pages.length}
                    </span>
                    <button
                      type="button"
                      disabled={activePageIdx >= activeDeck.pages.length - 1}
                      onClick={() => setActivePageIdx((i) => Math.min(activeDeck.pages.length - 1, i + 1))}
                      className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold disabled:opacity-40"
                    >
                      Sau
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={cycleZoom}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
                  >
                    <ZoomIn className="h-4 w-4 text-[var(--accent-ch1)]" aria-hidden="true" />
                    <span>{zoomPct}%</span>
                  </button>
                </div>

                {/* Zoomable Image Viewer */}
                {activePage && (
                  <div className="max-h-[400px] overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg-page)]">
                    <img
                      src={activePage.dataUrl}
                      alt={`${activeDeck.title} - ${activePage.label}`}
                      style={{ width: `${zoomPct}%`, maxWidth: 'none' }}
                      className="block h-auto"
                    />
                  </div>
                )}
              </Card>

              {/* 3-Tab Study Panel */}
              <div
                className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
                role="tablist"
                aria-label="Công cụ học theo ảnh"
              >
                {(
                  [
                    ['sheet', 'Phiếu trả lời'],
                    ['note', 'Ghi chú'],
                    ['ai', 'Tách AI'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={studySubTab === id}
                    onClick={() => setStudySubTab(id)}
                    className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                      studySubTab === id
                        ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {studySubTab === 'sheet' && activePage && (
                <Card className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleAddItems('mc', 5)}
                      className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
                    >
                      +5 câu A/B/C/D
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAddItems('tf', 1)}
                      className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
                    >
                      +1 Đúng/Sai
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAddItems('sa', 1)}
                      className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
                    >
                      +1 Trả lời ngắn
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAddItems('essay', 1)}
                      className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
                    >
                      +1 Tự luận
                    </button>
                  </div>

                  {/* Quick Batch Answer Key Importer */}
                  <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setKeyBoxOpen((v) => !v)}
                        aria-expanded={keyBoxOpen}
                        className="min-h-[44px] text-xs font-bold text-[var(--accent-ch1)] underline"
                      >
                        {keyBoxOpen
                          ? 'Ẩn ô nhập đáp án'
                          : gradeSummary && gradeSummary.gradable > 0
                            ? `Cập nhật đáp án ẩn (${gradeSummary.gradable} câu)`
                            : 'Nạp đáp án ẩn để máy chấm'}
                      </button>
                      {activePage.items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowGraded((v) => {
                              if (v) setRevealedKeyIds({});
                              return !v;
                            });
                          }}
                          className="min-h-[44px] rounded-xl bg-[var(--accent-ch1)] px-3.5 text-xs font-bold text-[var(--accent-ch1-ink)]"
                        >
                          {showGraded ? 'Ẩn chấm điểm' : 'Chấm điểm'}
                        </button>
                      )}
                    </div>

                    {keyBoxOpen && (
                      <div className="space-y-2 pt-1">
                        <p className="text-xs text-[var(--text-secondary)]">
                          Đáp án sẽ được <strong>khóa ẩn</strong> ngay sau khi lưu — khi chấm chỉ báo Đúng/Chưa đúng, không tự lộ đáp án.
                        </p>
                        <div className="flex gap-1.5">
                          <input
                            type={showKeyInputText ? 'text' : 'password'}
                            value={quickKeyInput}
                            onChange={(e) => setQuickKeyInput(e.target.value)}
                            autoComplete="off"
                            placeholder="VD: 1A 2C 3C 4D hoặc ACBDA"
                            aria-label="Nhập nhanh đáp án"
                            className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowKeyInputText((v) => !v)}
                            className="min-h-[44px] shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-secondary)]"
                          >
                            {showKeyInputText ? 'Ẩn chữ' : 'Hiện chữ'}
                          </button>
                        </div>
                        <Button onClick={() => void handleApplyQuickKey()}>
                          Lưu &amp; khóa ẩn đáp án
                        </Button>
                      </div>
                    )}

                    {showGraded && gradeSummary && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 text-xs font-bold">
                        <span>
                          Đã làm: {gradeSummary.answered}/{activePage.items.length}
                          {gradeSummary.gradable > 0 && (
                            <>
                              {' '}· Đúng: <span className="text-[var(--color-success)]">{gradeSummary.correct}/{gradeSummary.gradable}</span>
                            </>
                          )}
                        </span>
                        {gradeSummary.wrongIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setOnlyWrong((v) => !v)}
                            className="min-h-[44px] rounded-lg border border-[var(--color-error)] bg-[var(--color-error-soft)] px-2.5 text-[var(--color-error)]"
                          >
                            {onlyWrong ? 'Hiện tất cả' : `Chỉ xem câu sai (${gradeSummary.wrongIds.length})`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Interactive Answer Items */}
                  {visibleItems.length === 0 ? (
                    <p className="text-sm text-[var(--text-secondary)]">
                      {onlyWrong
                        ? 'Không có câu nào sai!'
                        : 'Bấm "+5 câu A/B/C/D" hoặc các nút phía trên để vừa nhìn ảnh vừa làm bài ngay trên điện thoại.'}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {visibleItems.map((it) => {
                        const status = showGraded ? gradeSummary?.resultsById[it.id] : undefined;
                        return (
                          <div
                            key={it.id}
                            className={`space-y-2 rounded-xl border p-3 ${
                              status === 'correct'
                                ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]'
                                : status === 'wrong'
                                  ? 'border-[var(--color-error)] bg-[var(--color-error-soft)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-page)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-bold text-[var(--text-primary)]">
                                  {it.label}{' '}
                                  {status === 'correct' && (
                                    <span className="text-xs text-[var(--color-success)]">✓ Đúng</span>
                                  )}
                                  {status === 'wrong' && (
                                    <span className="text-xs text-[var(--color-error)]">
                                      ✕ Chưa đúng
                                      {revealedKeyIds[it.id] && it.answerKey ? ` · Đáp án: ${it.answerKey}` : ''}
                                    </span>
                                  )}
                                </span>
                                {status === 'wrong' && it.answerKey && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedKeyIds((prev) => ({ ...prev, [it.id]: !prev[it.id] }))
                                    }
                                    className="min-h-[32px] rounded-lg border border-[var(--color-error)]/40 bg-[var(--bg-card)] px-2 text-[11px] font-semibold text-[var(--color-error)]"
                                  >
                                    {revealedKeyIds[it.id] ? 'Ẩn đáp án' : 'Xem đáp án'}
                                  </button>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleUpdateItem(it.id, { bookmarked: !it.bookmarked })}
                                  aria-label={`Đánh dấu ${it.label}`}
                                  aria-pressed={Boolean(it.bookmarked)}
                                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border ${
                                    it.bookmarked
                                      ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                                  }`}
                                >
                                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteItem(it.id)}
                                  aria-label={`Xóa ${it.label}`}
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            {it.kind === 'mc' && (
                              <div className="grid grid-cols-4 gap-1.5">
                                {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                                  const selected = it.userAnswer.toUpperCase() === opt;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => void handleUpdateItem(it.id, { userAnswer: selected ? '' : opt })}
                                      aria-pressed={selected}
                                      className={`min-h-[44px] rounded-xl border text-sm font-bold ${
                                        selected
                                          ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                                          : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {it.kind === 'tf' && (
                              <div className="grid grid-cols-4 gap-1.5">
                                {(['a', 'b', 'c', 'd'] as const).map((sub, sIdx) => {
                                  const chars = (it.userAnswer.padEnd(4, '_').slice(0, 4)).split('');
                                  const cur = chars[sIdx];
                                  const cycle = () => {
                                    chars[sIdx] = cur === 'Đ' ? 'S' : cur === 'S' ? '_' : 'Đ';
                                    void handleUpdateItem(it.id, { userAnswer: chars.join('') });
                                  };
                                  return (
                                    <button
                                      key={sub}
                                      type="button"
                                      onClick={cycle}
                                      className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                                        cur === 'Đ'
                                          ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                                          : cur === 'S'
                                            ? 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                                            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                                      }`}
                                    >
                                      {sub}: {cur === '_' ? '?' : cur}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {it.kind === 'sa' && (
                              <input
                                type="text"
                                inputMode="decimal"
                                value={it.userAnswer}
                                onChange={(e) => void handleUpdateItem(it.id, { userAnswer: e.target.value })}
                                placeholder="Nhập đáp số (VD: 0,5 hoặc -2)..."
                                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
                              />
                            )}

                            {it.kind === 'essay' && (
                              <textarea
                                rows={2}
                                value={it.userAnswer}
                                onChange={(e) => void handleUpdateItem(it.id, { userAnswer: e.target.value })}
                                placeholder="Ghi công thức, thay số và đơn vị..."
                                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-2.5 text-sm text-[var(--text-primary)]"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              )}

              {studySubTab === 'note' && activePage && (
                <Card className="space-y-3">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {QUICK_SYMBOLS.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => void handleInsertNoteSymbol(sym)}
                        className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 font-mono text-sm font-bold"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  <textarea
                    ref={pageNoteRef}
                    rows={5}
                    value={activePage.note ?? ''}
                    onChange={(e) => void updateActivePage((p) => ({ ...p, note: e.target.value }))}
                    placeholder="Ghi tóm tắt công thức, mẹo giải hoặc câu hay sai trên trang đề cương này (tự lưu offline)..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-base text-[var(--text-primary)]"
                  />
                </Card>
              )}

              {studySubTab === 'ai' && activePage && (
                <Card className="space-y-3">
                  <p className="text-sm text-[var(--text-secondary)]">
                    Quét tự động câu hỏi từ trang ảnh đề cương hiện tại thành bài luyện trắc nghiệm / trả lời ngắn. (Cần bật <code>GEMINI_API_KEY</code> trên máy chủ Cloudflare Pages; khi offline em cứ dùng tab <strong>Phiếu trả lời</strong>.)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => void handleScanImageAi()} disabled={aiLoading}>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>{aiLoading ? 'Đang quét ảnh...' : 'Quét ảnh → Tạo câu hỏi'}</span>
                    </Button>
                    <Button variant="secondary" onClick={() => void handleCopyPrompt()}>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Sao chép prompt</span>
                    </Button>
                  </div>
                  {aiError && (
                    <div className="rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-sm text-[var(--text-primary)]">
                      {aiError}
                    </div>
                  )}
                  {aiPreview.length > 0 && (
                    <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-sm text-[var(--color-success)]">
                          Đã tách {aiPreview.length} câu hỏi hợp lệ
                        </strong>
                        <Button onClick={() => void handleSaveAiQuestions()}>
                          Lưu vào Đề cương
                        </Button>
                      </div>
                      {aiPreview.map((q) => (
                        <div key={q.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm">
                          <RichText text={q.prompt} />
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ADVANCED JSON IMPORT ==================== */}
      {mainTab === 'json' && (
        <div className="space-y-5">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Bước 1 · Sao chép prompt chuyển đề cương → JSON
              </h2>
              <Button variant="secondary" onClick={() => void handleCopyPrompt()}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Sao chép prompt</span>
              </Button>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Dán prompt này kèm ảnh hoặc văn bản đề cương vào AI để nhận mảng JSON chuẩn schema, có escape kép <code>\\lambda</code>, <code>\\frac</code>.
            </p>
          </Card>

          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Bước 2 · Dán JSON hoặc tải tệp .json
              </h2>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setRawJson(SAMPLE_CUSTOM_JSON)}>
                  <FileJson className="h-4 w-4" aria-hidden="true" />
                  <span>Nạp mẫu</span>
                </Button>
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-sm font-semibold text-[var(--text-primary)]">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Chọn .json</span>
                  <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="sr-only" />
                </label>
              </div>
            </div>

            <textarea
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              rows={7}
              placeholder='[{"id": "dc-001", ...}]'
              aria-label="Nội dung JSON đề cương"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 font-mono text-sm text-[var(--text-primary)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="text-sm font-semibold text-[var(--text-secondary)]">
                Khi trùng ID câu hỏi:
                <select
                  value={dupPolicy}
                  onChange={(e) => setDupPolicy(e.target.value as DuplicatePolicy)}
                  className="ml-2 min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="prefix">Gắn tiền tố mới</option>
                  <option value="skip">Bỏ qua câu trùng</option>
                  <option value="overwrite">Ghi đè</option>
                </select>
              </label>
              <Button onClick={handleValidate}>Kiểm tra &amp; Xem trước</Button>
            </div>
          </Card>

          {rawWarnings.length > 0 && (
            <Card className="space-y-2 border-[var(--color-warn)] bg-[var(--color-warn-soft)]">
              <div className="flex items-center gap-2 text-base font-bold text-[var(--color-warn)]">
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Cảnh báo LaTeX thiếu dấu gạch chéo kép ({rawWarnings.length} vị trí)</span>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-primary)]">
                {rawWarnings.slice(0, 6).map((w, i) => (
                  <li key={i}>{w.message}</li>
                ))}
              </ul>
            </Card>
          )}

          {itemErrors.length > 0 && (
            <Card className="space-y-2 border-[var(--color-error)] bg-[var(--color-error-soft)]">
              <div className="text-base font-bold text-[var(--color-error)]">
                Phát hiện lỗi dữ liệu ({itemErrors.length})
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-primary)]">
                {itemErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </Card>
          )}

          {validPreview.length > 0 && (
            <Card className="space-y-3 border-[var(--color-success)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-base font-bold text-[var(--color-success)]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Xem trước {validPreview.length} câu hỏi hợp lệ</span>
                </div>
                <Button onClick={() => void handleConfirmImport()}>
                  Xác nhận nhập ({validPreview.length})
                </Button>
              </div>
              <div className="space-y-2">
                {validPreview.map((q) => (
                  <div key={q.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-sm">
                    <div className="mb-1 flex flex-wrap gap-1.5 font-semibold text-[var(--text-secondary)]">
                      <span>{q.id}</span>
                      <span>·</span>
                      <span>{q.type}</span>
                      <span>·</span>
                      <span>{q.chapter.toUpperCase()}</span>
                    </div>
                    <div className="text-base text-[var(--text-primary)]">
                      <RichText text={q.prompt} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Đã lưu trên máy ({savedItems.length} câu)
              </h2>
              {savedItems.length > 0 && (
                <Link
                  to="/luyen?source=custom"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-3.5 text-sm font-bold text-[var(--accent-ch1-ink)]"
                >
                  <span>Luyện đề cương ngay</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            {savedItems.length === 0 ? (
              <p className="text-base text-[var(--text-secondary)]">
                Chưa có câu hỏi đề cương nào. Em có thể bấm "Nạp mẫu" để thử ngay!
              </p>
            ) : (
              <div className="space-y-2">
                {savedItems.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3"
                  >
                    <div className="min-w-0 flex-1 text-sm">
                      <div className="font-bold text-[var(--text-secondary)]">
                        {q.id} · {q.topic}
                      </div>
                      <div className="mt-0.5 text-base text-[var(--text-primary)]">
                        <RichText text={q.prompt} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSaved(q.id)}
                      aria-label={`Xóa câu ${q.id}`}
                      className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--color-error)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

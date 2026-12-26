import { useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Copy,
  FileJson,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { RichText } from '@/components/RichText';
import { PRACTICE_QUESTIONS } from '@/content/question-bank';
import { QuestionSchema, type Question } from '@/content/schemas';
import { db } from '@/lib/db';
import {
  scanParsedTextIssues,
  scanRawJsonLatexIssues,
  type LatexWarning,
} from '@/lib/latex-guard';

const PROMPT_TEMPLATE = `Hãy chuyển bộ câu hỏi Vật lí 11 dưới đây thành một mảng JSON hợp lệ theo ĐÚNG schema sau.
Quy tắc bắt buộc:
1. Chỉ xuất JSON thuần (không bọc lời giải thích ngoài code block).
2. Mọi lệnh LaTeX trong JSON phải ESCAPE 2 DẤU GẠCH CHÉO: viết "\\\\lambda", "\\\\frac", "\\\\text", "\\\\mu", "\\\\pi", "\\\\omega", "\\\\Delta".
3. TUYỆT ĐỐI KHÔNG chèn HTML thô (<br>, <b>, <div>...).
4. Trường "type" chỉ dùng: "multiple_choice" | "true_false" | "short_answer" | "essay".
5. Trường "difficulty" chỉ dùng: "biet" | "hieu" | "van_dung".
6. Mọi câu đều đặt "reviewed": false, "version": 1, "source": "custom_import".
7. Đủ 3 nấc "hints" và "solution" gồm "formulaAndUnits" & "finalAnswerAndTrap" (câu tính toán thêm "summaryAndConversion" & "calculation").
8. Kiểm tra lại từng phép tính và đơn vị trước khi xuất. Nếu chỗ nào trong ảnh đề cương mờ/thiếu số liệu, hãy ghi chú rõ để tôi kiểm tra.

[Dán nội dung hoặc đính kèm ảnh đề cương của bạn tại đây]`;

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

type DuplicatePolicy = 'prefix' | 'skip' | 'overwrite';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

export function CustomImportPage() {
  const [rawJson, setRawJson] = useState('');
  const [dupPolicy, setDupPolicy] = useState<DuplicatePolicy>('prefix');
  const [rawWarnings, setRawWarnings] = useState<LatexWarning[]>([]);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [validPreview, setValidPreview] = useState<Question[]>([]);
  const [savedItems, setSavedItems] = useState<Question[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const loadSaved = async () => {
    const rows = await db.customQuestions.toArray();
    setSavedItems(rows);
  };

  useEffect(() => {
    void loadSaved();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 3000);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(PROMPT_TEMPLATE);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROMPT_TEMPLATE;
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
    reader.onload = () => {
      setRawJson(String(reader.result ?? ''));
    };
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

    // Layer 1: Raw JSON LaTeX single-backslash scan BEFORE JSON.parse
    const latexIssues = scanRawJsonLatexIssues(trimmed);
    setRawWarnings(latexIssues);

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
      for (const s of collectStrings(check.data)) {
        textIssues.push(...scanParsedTextIssues(s));
      }
      if (textIssues.length > 0) {
        errs.push(
          `Câu #${idx + 1} (${check.data.id}): ${textIssues.map((w) => w.message).join(' ')}`,
        );
        return;
      }

      okList.push({
        ...check.data,
        reviewed: false,
        source: 'custom_import',
        examPoolOnly: false,
      });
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

    if (toPut.length > 0) {
      await db.customQuestions.bulkPut(toPut);
    }
    await loadSaved();
    setValidPreview([]);
    setRawJson('');
    setRawWarnings([]);
    setItemErrors([]);
    showToast(`Đã nhập ${toPut.length} câu hỏi${skipped > 0 ? ` (bỏ qua ${skipped} câu trùng)` : ''}!`);
  };

  const handleDeleteSaved = async (id: string) => {
    await db.customQuestions.delete(id);
    await loadSaved();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Đề cương của tôi (Import JSON)
        </h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">
          Chuyển đề cương trên lớp thành JSON rồi nhập vào luyện tập cục bộ trên máy (tuyệt đối an toàn, tự bắt lỗi LaTeX và HTML thô).
        </p>
      </div>

      {toast && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-4 py-2.5 text-base font-semibold text-[var(--color-success)]"
        >
          {toast}
        </div>
      )}

      {/* Step 1: Copy prompt template */}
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

      {/* Step 2: Paste or upload JSON */}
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

      {/* Layer 1 Warnings: Unescaped LaTeX */}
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

      {/* Validation Errors */}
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

      {/* Step 3 & 4: Preview & Confirm */}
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

      {/* Saved custom questions list */}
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
  );
}

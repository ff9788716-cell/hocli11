import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  PlusCircle,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { RichText } from '@/components/RichText';
import { AdminUsersPanel } from './AdminUsersPanel';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { ALL_BUILTIN_QUESTIONS } from '@/content/question-bank';
import {
  QuestionSchema,
  type ChapterId,
  type Difficulty,
  type Question,
  type QuestionType,
} from '@/content/schemas';
import { db } from '@/lib/db';
import { scanParsedTextIssues } from '@/lib/latex-guard';
import { formatNumberVN, parseNumberInput } from '@/lib/number-parse';
import {
  applyReviewOverrides,
  buildReviewExportPayload,
  loadReviewOverrides,
  saveQuestionReview,
  type ReviewOverridesMap,
} from '@/lib/review-store';

const PAGE_SIZE = 10;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

export function AdminReviewPage() {
  const [tab, setTab] = useState<'review' | 'author' | 'users'>('review');
  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [overrides, setOverrides] = useState<ReviewOverridesMap>({});
  const [chapterFilter, setChapterFilter] = useState<'all' | ChapterId>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'practice' | 'examOnly' | 'custom'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unreviewed' | 'reviewed'>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Authoring form state
  const [formType, setFormType] = useState<QuestionType>('short_answer');
  const [formChapter, setFormChapter] = useState<ChapterId>('ch1');
  const [formTopicId, setFormTopicId] = useState('c1-dddh');
  const [formDifficulty, setFormDifficulty] = useState<Difficulty>('biet');
  const [formPrompt, setFormPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [formMcCorrect, setFormMcCorrect] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [formSaAnswer, setFormSaAnswer] = useState('');
  const [formSaUnit, setFormSaUnit] = useState('cm');
  const [formSaDecimals, setFormSaDecimals] = useState(1);
  const [tfItems, setTfItems] = useState<
    { key: 'a' | 'b' | 'c' | 'd'; text: string; answer: boolean; level: Difficulty; explanation: string }[]
  >([
    { key: 'a', text: '', answer: true, level: 'biet', explanation: '' },
    { key: 'b', text: '', answer: true, level: 'hieu', explanation: '' },
    { key: 'c', text: '', answer: false, level: 'hieu', explanation: '' },
    { key: 'd', text: '', answer: true, level: 'van_dung', explanation: '' },
  ]);
  const [essayAnswerSummary, setEssayAnswerSummary] = useState('');
  const [rubricItems, setRubricItems] = useState<
    { label: string; level: Difficulty; criterion: string; points: number }[]
  >([
    { label: '1a', level: 'biet', criterion: '', points: 0.5 },
    { label: '1b', level: 'hieu', criterion: '', points: 0.5 },
    { label: '1c', level: 'van_dung', criterion: '', points: 0.5 },
  ]);
  const [hint1, setHint1] = useState('');
  const [hint2, setHint2] = useState('');
  const [hint3, setHint3] = useState('');
  const [solFormula, setSolFormula] = useState('');
  const [solCalc, setSolCalc] = useState('');
  const [solFinal, setSolFinal] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const loadData = async () => {
    const [custom, ov] = await Promise.all([
      db.customQuestions.toArray(),
      loadReviewOverrides(db),
    ]);
    setCustomQuestions(custom);
    setOverrides(ov);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 3000);
  };

  const chapterLessons = useMemo(() => {
    return FULL_CURRICULUM.find((c) => c.id === formChapter)?.lessons ?? [];
  }, [formChapter]);

  useEffect(() => {
    if (chapterLessons.length > 0 && !chapterLessons.some((l) => l.topicId === formTopicId)) {
      setFormTopicId(chapterLessons[0].topicId);
    }
  }, [chapterLessons, formTopicId]);

  const allQuestions = useMemo(() => {
    const combined = [...ALL_BUILTIN_QUESTIONS, ...customQuestions];
    return applyReviewOverrides(combined, overrides);
  }, [customQuestions, overrides]);

  const approvedCount = useMemo(
    () => allQuestions.filter((q) => q.reviewed).length,
    [allQuestions],
  );

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) return false;
      if (sourceFilter === 'practice' && (q.examPoolOnly || q.source === 'custom_import')) return false;
      if (sourceFilter === 'examOnly' && !q.examPoolOnly) return false;
      if (sourceFilter === 'custom' && q.source !== 'custom_import') return false;
      if (statusFilter === 'reviewed' && !q.reviewed) return false;
      if (statusFilter === 'unreviewed' && q.reviewed) return false;
      if (qLower && !`${q.id} ${q.topic} ${q.prompt}`.toLowerCase().includes(qLower)) return false;
      return true;
    });
  }, [allQuestions, chapterFilter, sourceFilter, statusFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [chapterFilter, sourceFilter, statusFilter, query]);

  const handlePatchReview = async (
    qId: string,
    patch: { reviewed?: boolean; layer2Checked?: boolean; reviewerNote?: string },
  ) => {
    const next = await saveQuestionReview(db, qId, patch);
    setOverrides(next);
  };

  const handleExportPatch = () => {
    const payload = buildReviewExportPayload([...ALL_BUILTIN_QUESTIONS, ...customQuestions], overrides);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vatli11-reviewed-patch-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất file duyệt (${payload.approvedCount}/${payload.totalQuestions} câu đã duyệt).`);
  };

  const handleCreateQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setFormErrors([]);

    const lessonMeta = chapterLessons.find((l) => l.topicId === formTopicId) ?? chapterLessons[0];
    const id = `gv-${Date.now().toString(36)}`;

    let candidate: unknown;
    if (formType === 'multiple_choice') {
      candidate = {
        id,
        lessonId: lessonMeta?.id ?? 'c1-b01',
        chapter: formChapter,
        topicId: formTopicId,
        topic: lessonMeta?.title ?? formTopicId,
        difficulty: formDifficulty,
        type: 'multiple_choice',
        skills: ['chon-cong-thuc'],
        prompt: formPrompt.trim(),
        options: [
          { key: 'A', text: optA.trim(), explanation: formMcCorrect === 'A' ? 'Đáp án đúng.' : 'Phương án nhiễu.' },
          { key: 'B', text: optB.trim(), explanation: formMcCorrect === 'B' ? 'Đáp án đúng.' : 'Phương án nhiễu.' },
          { key: 'C', text: optC.trim(), explanation: formMcCorrect === 'C' ? 'Đáp án đúng.' : 'Phương án nhiễu.' },
          { key: 'D', text: optD.trim(), explanation: formMcCorrect === 'D' ? 'Đáp án đúng.' : 'Phương án nhiễu.' },
        ],
        correctAnswer: formMcCorrect,
        hints: [hint1.trim(), hint2.trim(), hint3.trim()],
        solution: {
          formulaAndUnits: solFormula.trim(),
          calculation: solCalc.trim() || undefined,
          finalAnswerAndTrap: solFinal.trim(),
        },
        reviewed: false,
        version: 1,
        source: 'custom_import',
        examPoolOnly: false,
      };
    } else if (formType === 'true_false') {
      candidate = {
        id,
        lessonId: lessonMeta?.id ?? 'c1-b01',
        chapter: formChapter,
        topicId: formTopicId,
        topic: lessonMeta?.title ?? formTopicId,
        difficulty: formDifficulty,
        type: 'true_false',
        skills: ['chon-cong-thuc'],
        prompt: formPrompt.trim(),
        statements: tfItems.map((st) => ({
          key: st.key,
          text: st.text.trim(),
          answer: st.answer,
          level: st.level,
          explanation: st.explanation.trim() || (st.answer ? 'Mệnh đề đúng.' : 'Mệnh đề sai.'),
        })),
        correctAnswer: tfItems.map((st) => st.answer) as [boolean, boolean, boolean, boolean],
        hints: [hint1.trim(), hint2.trim(), hint3.trim()],
        solution: {
          formulaAndUnits: solFormula.trim(),
          calculation: solCalc.trim() || undefined,
          finalAnswerAndTrap: solFinal.trim(),
        },
        reviewed: false,
        version: 1,
        source: 'custom_import',
        examPoolOnly: false,
      };
    } else if (formType === 'essay') {
      candidate = {
        id,
        lessonId: lessonMeta?.id ?? 'c1-b01',
        chapter: formChapter,
        topicId: formTopicId,
        topic: lessonMeta?.title ?? formTopicId,
        difficulty: formDifficulty,
        type: 'essay',
        skills: ['chon-cong-thuc'],
        prompt: formPrompt.trim(),
        correctAnswer: essayAnswerSummary.trim(),
        rubric: rubricItems.map((r) => ({
          label: r.label.trim(),
          topicId: formTopicId,
          level: r.level,
          criterion: r.criterion.trim(),
          points: Number(r.points) || 0.5,
        })),
        hints: [hint1.trim(), hint2.trim(), hint3.trim()],
        solution: {
          formulaAndUnits: solFormula.trim(),
          calculation: solCalc.trim() || undefined,
          finalAnswerAndTrap: solFinal.trim(),
        },
        reviewed: false,
        version: 1,
        source: 'custom_import',
        examPoolOnly: false,
      };
    } else {
      const parsedNum = parseNumberInput(formSaAnswer);
      if (!parsedNum.ok) {
        setFormErrors([`Đáp số chưa hợp lệ: ${parsedNum.error}`]);
        return;
      }
      candidate = {
        id,
        lessonId: lessonMeta?.id ?? 'c1-b01',
        chapter: formChapter,
        topicId: formTopicId,
        topic: lessonMeta?.title ?? formTopicId,
        difficulty: formDifficulty,
        type: 'short_answer',
        skills: ['chon-cong-thuc'],
        prompt: formPrompt.trim(),
        correctAnswer: parsedNum.value,
        unit: formSaUnit.trim(),
        rounding: { decimals: formSaDecimals, tolerance: formSaDecimals === 0 ? 0.05 : 0.02 },
        hints: [hint1.trim(), hint2.trim(), hint3.trim()],
        solution: {
          formulaAndUnits: solFormula.trim(),
          calculation: solCalc.trim() || undefined,
          finalAnswerAndTrap: solFinal.trim(),
        },
        reviewed: false,
        version: 1,
        source: 'custom_import',
        examPoolOnly: false,
      };
    }

    const check = QuestionSchema.safeParse(candidate);
    if (!check.success) {
      setFormErrors(check.error.issues.map((i) => `${i.path.join('.') || 'root'}: ${i.message}`));
      return;
    }

    const textIssues = collectStrings(check.data).flatMap((s) => scanParsedTextIssues(s));
    if (textIssues.length > 0) {
      setFormErrors(textIssues.map((w) => w.message));
      return;
    }

    await db.customQuestions.put(check.data);
    await loadData();
    setFormPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setFormSaAnswer('');
    setTfItems([
      { key: 'a', text: '', answer: true, level: 'biet', explanation: '' },
      { key: 'b', text: '', answer: true, level: 'hieu', explanation: '' },
      { key: 'c', text: '', answer: false, level: 'hieu', explanation: '' },
      { key: 'd', text: '', answer: true, level: 'van_dung', explanation: '' },
    ]);
    setEssayAnswerSummary('');
    setRubricItems([
      { label: '1a', level: 'biet', criterion: '', points: 0.5 },
      { label: '1b', level: 'hieu', criterion: '', points: 0.5 },
      { label: '1c', level: 'van_dung', criterion: '', points: 0.5 },
    ]);
    setHint1('');
    setHint2('');
    setHint3('');
    setSolFormula('');
    setSolCalc('');
    setSolFinal('');
    showToast(`Đã lưu câu ${check.data.id} (reviewed: false) vào kho câu hỏi trên máy!`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Quản trị soạn &amp; duyệt câu hỏi
          </h1>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            Lưu cục bộ trên trình duyệt (0 PII). Đã duyệt{' '}
            <strong>{approvedCount}/{allQuestions.length}</strong> câu.
          </p>
        </div>
        <Button variant="secondary" onClick={handleExportPatch}>
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Xuất bảng duyệt JSON</span>
        </Button>
      </div>

      {toast && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-4 py-2.5 text-base font-semibold text-[var(--color-success)]"
        >
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Chọn mục quản trị">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'review'}
          onClick={() => setTab('review')}
          className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-bold ${
            tab === 'review'
              ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Duyệt câu</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'author'}
          onClick={() => setTab('author')}
          className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-bold ${
            tab === 'author'
              ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Soạn câu</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'users'}
          onClick={() => setTab('users')}
          className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-bold ${
            tab === 'users'
              ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Người dùng</span>
        </button>
      </div>

      {tab === 'users' ? (
        <AdminUsersPanel />
      ) : tab === 'review' ? (
        <div className="space-y-3">
          {/* Filters */}
          <Card className="space-y-3 p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo mã câu, chủ đề, nội dung..."
                aria-label="Tìm câu hỏi để duyệt"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-9 pr-3 text-base text-[var(--text-primary)]"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                aria-label="Lọc chương"
                value={chapterFilter}
                onChange={(e) => setChapterFilter(e.target.value as 'all' | ChapterId)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-semibold"
              >
                <option value="all">Mọi chương</option>
                <option value="ch0">Chặng 0</option>
                <option value="ch1">Ch.1 Dao động</option>
                <option value="ch2">Ch.2 Sóng</option>
                <option value="ch3">Ch.3 Điện trường</option>
                <option value="ch4">Ch.4 Dòng điện</option>
              </select>
              <select
                aria-label="Lọc nguồn"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-semibold"
              >
                <option value="all">Mọi nguồn</option>
                <option value="practice">Luyện tập gốc</option>
                <option value="examOnly">Riêng đề thi (examOnly)</option>
                <option value="custom">Tự soạn / Import</option>
              </select>
              <select
                aria-label="Lọc trạng thái duyệt"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-semibold"
              >
                <option value="all">Tất cả ({filtered.length})</option>
                <option value="unreviewed">Chưa duyệt</option>
                <option value="reviewed">Đã duyệt</option>
              </select>
            </div>
          </Card>

          {/* List */}
          {pageItems.map((q) => {
            const ov = overrides[q.id];
            const isOpen = expandedId === q.id;
            const ansSummary =
              typeof q.correctAnswer === 'number'
                ? `${formatNumberVN(q.correctAnswer, 4)} ${q.unit ?? ''}`
                : Array.isArray(q.correctAnswer)
                  ? q.correctAnswer.map((b, i) => `${['a', 'b', 'c', 'd'][i]}=${b ? 'Đ' : 'S'}`).join(' · ')
                  : q.correctAnswer;

            return (
              <Card key={q.id} className="space-y-3 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                    <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-primary)]">{q.id}</span>
                    <span className="rounded border border-[var(--border)] px-2 py-0.5 text-[var(--text-secondary)]">{q.chapter.toUpperCase()}</span>
                    <span className="rounded border border-[var(--border)] px-2 py-0.5 text-[var(--text-secondary)]">{q.type}</span>
                    {q.reviewed ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[var(--color-success-soft)] px-2 py-0.5 text-[var(--color-success)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Đã duyệt
                      </span>
                    ) : (
                      <span className="rounded bg-[var(--color-warn-soft)] px-2 py-0.5 text-[var(--color-warn)]">
                        Chưa duyệt
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : q.id)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span>{isOpen ? 'Thu gọn' : 'Xem giải'}</span>
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <div className="text-base text-[var(--text-primary)]">
                  <RichText text={q.prompt} />
                </div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Đáp án chuẩn: <strong className="text-[var(--text-primary)]">{ansSummary}</strong>
                </div>

                {isOpen && (
                  <div className="space-y-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-sm">
                    <p><strong>Bước 1:</strong> <RichText text={q.solution.formulaAndUnits} /></p>
                    {q.solution.summaryAndConversion && <p><strong>Bước 2:</strong> <RichText text={q.solution.summaryAndConversion} /></p>}
                    {q.solution.calculation && <p><strong>Bước 3:</strong> <RichText text={q.solution.calculation} /></p>}
                    <p><strong>Bước 4:</strong> <RichText text={q.solution.finalAnswerAndTrap} /></p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 border-t border-[var(--border)] pt-2.5 sm:grid-cols-2">
                  <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm font-semibold text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={Boolean(ov?.layer2Checked)}
                      onChange={(e) => void handlePatchReview(q.id, { layer2Checked: e.target.checked })}
                      className="h-5 w-5 accent-[var(--accent-ch2)]"
                    />
                    <span>Lớp 2 · AI giải độc lập</span>
                  </label>
                  <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-success)]/50 bg-[var(--bg-page)] px-3 text-sm font-semibold text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={q.reviewed}
                      onChange={(e) => void handlePatchReview(q.id, { reviewed: e.target.checked })}
                      className="h-5 w-5 accent-[var(--color-success)]"
                    />
                    <span>Lớp 3 · GV duyệt phát hành</span>
                  </label>
                </div>

                <input
                  type="text"
                  value={ov?.reviewerNote ?? ''}
                  onChange={(e) => void handlePatchReview(q.id, { reviewerNote: e.target.value })}
                  placeholder="Ghi chú duyệt (VD: đã bấm lại Casio chế độ RAD)..."
                  aria-label={`Ghi chú duyệt cho câu ${q.id}`}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
              </Card>
            );
          })}

          {/* Pagination */}
          <div className="flex items-center justify-between gap-2 pt-2">
            <Button variant="secondary" disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
              Trang trước
            </Button>
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              Trang {safePage + 1}/{totalPages}
            </span>
            <Button variant="secondary" disabled={safePage >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>
              Trang sau
            </Button>
          </div>
        </div>
      ) : (
        /* Authoring Form */
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Soạn nhanh câu hỏi mới (lưu `reviewed: false`)
            </h2>
            <Link
              to="/luyen?source=custom"
              className="inline-flex min-h-[40px] items-center gap-1 text-sm font-bold text-[var(--accent-ch1)]"
            >
              <span>Xem câu đã soạn</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {formErrors.length > 0 && (
            <div role="alert" className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] p-3 text-sm text-[var(--color-error)]">
              <ul className="list-disc space-y-1 pl-4">
                {formErrors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}

          <form onSubmit={(e) => void handleCreateQuestion(e)} className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="text-sm font-semibold">
                Dạng câu
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as QuestionType)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2 text-sm"
                >
                  <option value="short_answer">Trả lời ngắn</option>
                  <option value="multiple_choice">Trắc nghiệm 4 chọn</option>
                  <option value="true_false">Đúng / Sai (4 ý)</option>
                  <option value="essay">Tự luận (3 ý rubric)</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                Chương
                <select
                  value={formChapter}
                  onChange={(e) => setFormChapter(e.target.value as ChapterId)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2 text-sm"
                >
                  {FULL_CURRICULUM.map((c) => <option key={c.id} value={c.id}>{c.shortLabel}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Chủ đề
                <select
                  value={formTopicId}
                  onChange={(e) => setFormTopicId(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2 text-sm"
                >
                  {chapterLessons.map((l) => <option key={l.id} value={l.topicId}>{l.title}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Mức độ
                <select
                  value={formDifficulty}
                  onChange={(e) => setFormDifficulty(e.target.value as Difficulty)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2 text-sm"
                >
                  <option value="biet">Biết</option>
                  <option value="hieu">Hiểu</option>
                  <option value="van_dung">Vận dụng</option>
                </select>
              </label>
            </div>

            <label className="block text-sm font-semibold">
              Đề bài (hỗ trợ LaTeX `$...$`, cấm HTML thô)
              <textarea
                required
                rows={3}
                value={formPrompt}
                onChange={(e) => setFormPrompt(e.target.value)}
                placeholder="VD: Một vật dao động với quỹ đạo dài $L = 12\,\text{cm}$. Tính biên độ $A$ (cm)."
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-base"
              />
            </label>
            {formPrompt.trim() && (
              <div className="rounded-xl border border-dashed border-[var(--accent-ch1)] bg-[var(--bg-page)] p-2.5 text-sm">
                <div className="mb-1 text-xs font-bold text-[var(--accent-ch1)]">Xem trước KaTeX:</div>
                <RichText text={formPrompt} />
              </div>
            )}

            {formType === 'short_answer' ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="text-sm font-semibold">
                  Đáp số
                  <input
                    required
                    type="text"
                    inputMode="decimal"
                    value={formSaAnswer}
                    onChange={(e) => setFormSaAnswer(e.target.value)}
                    placeholder="VD: 6 hoặc 0,5"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base"
                  />
                </label>
                <label className="text-sm font-semibold">
                  Đơn vị
                  <input
                    required
                    type="text"
                    value={formSaUnit}
                    onChange={(e) => setFormSaUnit(e.target.value)}
                    placeholder="cm, m, s, Hz..."
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base"
                  />
                </label>
                <label className="text-sm font-semibold">
                  Số thập phân làm tròn
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={formSaDecimals}
                    onChange={(e) => setFormSaDecimals(Number(e.target.value))}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base"
                  />
                </label>
              </div>
            ) : formType === 'true_false' ? (
              <div className="space-y-2.5">
                {tfItems.map((st, idx) => (
                  <div key={st.key} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--accent-ch1)]">Mệnh đề {st.key})</span>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Đáp án mệnh đề ${st.key}`}
                          value={st.answer ? 'true' : 'false'}
                          onChange={(e) =>
                            setTfItems((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, answer: e.target.value === 'true' } : x)),
                            )
                          }
                          className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2 text-sm font-semibold"
                        >
                          <option value="true">Đúng</option>
                          <option value="false">Sai</option>
                        </select>
                        <select
                          aria-label={`Mức độ mệnh đề ${st.key}`}
                          value={st.level}
                          onChange={(e) =>
                            setTfItems((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, level: e.target.value as Difficulty } : x)),
                            )
                          }
                          className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2 text-sm"
                        >
                          <option value="biet">Biết</option>
                          <option value="hieu">Hiểu</option>
                          <option value="van_dung">Vận dụng</option>
                        </select>
                      </div>
                    </div>
                    <input
                      required
                      placeholder={`Nội dung mệnh đề ${st.key})`}
                      value={st.text}
                      onChange={(e) =>
                        setTfItems((prev) => prev.map((x, i) => (i === idx ? { ...x, text: e.target.value } : x)))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm"
                    />
                    <input
                      required
                      placeholder={`Giải thích ngắn mệnh đề ${st.key})`}
                      value={st.explanation}
                      onChange={(e) =>
                        setTfItems((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, explanation: e.target.value } : x)),
                        )
                      }
                      className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm"
                    />
                  </div>
                ))}
              </div>
            ) : formType === 'essay' ? (
              <div className="space-y-2.5">
                <input
                  required
                  placeholder="Tóm tắt đáp án chuẩn (VD: 1a: T=0,5s | 1b: f=2Hz | 1c: v_max=20 cm/s)"
                  value={essayAnswerSummary}
                  onChange={(e) => setEssayAnswerSummary(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm"
                />
                {rubricItems.map((r, idx) => (
                  <div key={r.label} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--accent-ch2)]">Ý chấm {r.label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.25"
                          min="0.25"
                          aria-label={`Điểm ý ${r.label}`}
                          value={r.points}
                          onChange={(e) =>
                            setRubricItems((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, points: Number(e.target.value) } : x)),
                            )
                          }
                          className="min-h-[38px] w-20 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2 text-sm"
                        />
                        <select
                          aria-label={`Mức độ ý ${r.label}`}
                          value={r.level}
                          onChange={(e) =>
                            setRubricItems((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, level: e.target.value as Difficulty } : x)),
                            )
                          }
                          className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2 text-sm"
                        >
                          <option value="biet">Biết</option>
                          <option value="hieu">Hiểu</option>
                          <option value="van_dung">Vận dụng</option>
                        </select>
                      </div>
                    </div>
                    <input
                      required
                      placeholder={`Tiêu chí chấm điểm ý ${r.label}`}
                      value={r.criterion}
                      onChange={(e) =>
                        setRubricItems((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, criterion: e.target.value } : x)),
                        )
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input required placeholder="Phương án A" value={optA} onChange={(e) => setOptA(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base" />
                  <input required placeholder="Phương án B" value={optB} onChange={(e) => setOptB(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base" />
                  <input required placeholder="Phương án C" value={optC} onChange={(e) => setOptC(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base" />
                  <input required placeholder="Phương án D" value={optD} onChange={(e) => setOptD(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base" />
                </div>
                <label className="block text-sm font-semibold">
                  Đáp án đúng:
                  <select
                    value={formMcCorrect}
                    onChange={(e) => setFormMcCorrect(e.target.value as 'A' | 'B' | 'C' | 'D')}
                    className="ml-2 min-h-[40px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input required placeholder="Gợi ý 1" value={hint1} onChange={(e) => setHint1(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm" />
              <input required placeholder="Gợi ý 2" value={hint2} onChange={(e) => setHint2(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm" />
              <input required placeholder="Gợi ý 3" value={hint3} onChange={(e) => setHint3(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm" />
            </div>

            <div className="space-y-2">
              <input required placeholder="Bước 1: Công thức & ký hiệu" value={solFormula} onChange={(e) => setSolFormula(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm" />
              <input placeholder="Bước 3: Thay số & bấm máy (tùy chọn)" value={solCalc} onChange={(e) => setSolCalc(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm" />
              <input required placeholder="Bước 4: Chốt đáp án & bẫy hay sai" value={solFinal} onChange={(e) => setSolFinal(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-sm" />
            </div>

            <Button type="submit" fullWidth>
              Lưu câu hỏi mới
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}

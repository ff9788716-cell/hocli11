import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Lightbulb,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EssayEditor } from '@/components/EssayEditor';
import { FigureSvg } from '@/components/FigureSvg';
import { NumberInput } from '@/components/NumberInput';
import { RichText } from '@/components/RichText';
import type { ChapterId, Difficulty, ErrorReason, Question, QuestionType } from '@/content/schemas';
import { PRACTICE_QUESTIONS } from '@/content/question-bank';
import { useHotkeys } from '@/hooks/useHotkeys';
import { useProgress } from '@/hooks/useProgress';
import {
  db,
  getSetting,
  getTfScoringMode,
  recordQuestionAttempt,
  saveNote,
  toggleBookmark,
  updateAttemptErrorReason,
} from '@/lib/db';
import {
  checkEssayAgainstAnswer,
  normalizePhysicsNotation,
  type EssayCheckSummary,
} from '@/lib/essay-checker';
import { gradeQuestion, type GradeQuestionResult } from '@/lib/grading';
import { formatNumberVN } from '@/lib/number-parse';
import {
  generatePracticeCluster,
  generateSimilarQuestion,
  resolveParametricQuestionById,
} from '@/lib/parametric-engine';
import {
  applyReviewOverrides,
  filterByReleaseMode,
  getOnlyReviewedMode,
  loadReviewOverrides,
  type ReviewOverridesMap,
} from '@/lib/review-store';
import { formatBugReportForZalo, type BugReasonCode } from '@/lib/report-bug';

const CLUSTER_SIZE = 5;

const ERROR_TAGS: { id: ErrorReason; label: string }[] = [
  { id: 'doi-don-vi', label: 'Đổi đơn vị' },
  { id: 'chon-cong-thuc', label: 'Chọn công thức' },
  { id: 'bien-doi', label: 'Biến đổi' },
  { id: 'bam-may', label: 'Bấm máy' },
  { id: 'doc-de', label: 'Đọc đề' },
];

const CHAPTER_LABELS: Record<string, string> = {
  all: 'Tất cả',
  ch0: 'Chặng 0 Bù gốc',
  ch1: 'Ch.1 Dao động',
  ch2: 'Ch.2 Sóng',
  ch3: 'Ch.3 Điện trường',
  ch4: 'Ch.4 Dòng điện',
};

const TYPE_LABELS: Record<string, string> = {
  all: 'Tất cả dạng',
  multiple_choice: 'Trắc nghiệm 4 chọn',
  true_false: 'Đúng / Sai (4 ý)',
  short_answer: 'Trả lời ngắn',
  essay: 'Tự luận',
};

export function PracticePage() {
  const [searchParams] = useSearchParams();
  const { attempts, dueIds, bookmarkedIds, notesMap, reload } = useProgress();

  const [sourceFilter, setSourceFilter] = useState<'all' | 'builtin' | 'custom'>(
    (searchParams.get('source') as 'custom') || 'all',
  );
  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [reviewOverrides, setReviewOverrides] = useState<ReviewOverridesMap>({});
  const [onlyReviewedMode, setOnlyReviewedMode] = useState(false);
  const [chapterFilter, setChapterFilter] = useState<'all' | ChapterId>(
    (searchParams.get('chapter') as ChapterId) || 'all',
  );
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unseen' | 'wrong' | 'due' | 'bookmarked'>(
    (searchParams.get('status') as 'due') || 'all',
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [clusterPage, setClusterPage] = useState(0);
  const [indexInCluster, setIndexInCluster] = useState(0);

  // Per-question interaction state
  const [answersMap, setAnswersMap] = useState<Record<string, unknown>>({});
  const [essayDrafts, setEssayDrafts] = useState<Record<string, Record<string, string>>>({});
  const [essayCheckMap, setEssayCheckMap] = useState<Record<string, EssayCheckSummary>>({});
  const [resultsMap, setResultsMap] = useState<Record<string, GradeQuestionResult>>({});
  const [attemptIdsMap, setAttemptIdsMap] = useState<Record<string, number>>({});
  const [selectedErrorMap, setSelectedErrorMap] = useState<Record<string, ErrorReason>>({});
  const [hintsShownMap, setHintsShownMap] = useState<Record<string, number>>({});
  const [noteOpenId, setNoteOpenId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [bugOpen, setBugOpen] = useState(false);
  const [bugReason, setBugReason] = useState<BugReasonCode>('loi-dap-an');
  const [bugNote, setBugNote] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  const wrongIds = useMemo(() => {
    const s = new Set<string>();
    for (const a of attempts) if (!a.isCorrect) s.add(a.questionId);
    return s;
  }, [attempts]);

  const seenIds = useMemo(() => new Set(attempts.map((a) => a.questionId)), [attempts]);

  useEffect(() => {
    void Promise.all([
      db.customQuestions.toArray(),
      loadReviewOverrides(db),
      getOnlyReviewedMode(db),
    ]).then(([custom, ov, onlyRev]) => {
      setCustomQuestions(custom);
      setReviewOverrides(ov);
      setOnlyReviewedMode(onlyRev);
    });
  }, []);

  const poolQuestions = useMemo(() => {
    const baseRaw =
      sourceFilter === 'builtin'
        ? [...generatedQuestions, ...PRACTICE_QUESTIONS]
        : sourceFilter === 'custom'
          ? customQuestions
          : [...generatedQuestions, ...PRACTICE_QUESTIONS, ...customQuestions];
    const seen = new Set<string>();
    const rawPool: Question[] = [];
    for (const q of baseRaw) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        rawPool.push(q);
      }
    }
    // Reconstruct any bookmarked/wrong/due dynamic parametric question IDs after reload
    if (sourceFilter !== 'custom') {
      const savedIds = new Set<string>([...wrongIds, ...dueIds, ...bookmarkedIds]);
      for (const sid of savedIds) {
        if (!seen.has(sid) && sid.startsWith('gen-')) {
          const restored = resolveParametricQuestionById(sid);
          if (restored) {
            seen.add(sid);
            rawPool.push(restored);
          }
        }
      }
    }
    return filterByReleaseMode(applyReviewOverrides(rawPool, reviewOverrides), onlyReviewedMode);
  }, [sourceFilter, generatedQuestions, customQuestions, reviewOverrides, onlyReviewedMode, wrongIds, dueIds, bookmarkedIds]);

  const filtered = useMemo(() => {
    return poolQuestions.filter((q) => {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (statusFilter === 'unseen' && seenIds.has(q.id)) return false;
      if (statusFilter === 'wrong' && !wrongIds.has(q.id)) return false;
      if (statusFilter === 'due' && !dueIds.includes(q.id)) return false;
      if (statusFilter === 'bookmarked' && !bookmarkedIds.has(q.id)) return false;
      return true;
    });
  }, [poolQuestions, chapterFilter, difficultyFilter, typeFilter, statusFilter, seenIds, wrongIds, dueIds, bookmarkedIds]);

  const totalClusters = Math.max(1, Math.ceil(filtered.length / CLUSTER_SIZE));
  const safeCluster = Math.min(clusterPage, totalClusters - 1);
  const cluster = filtered.slice(safeCluster * CLUSTER_SIZE, (safeCluster + 1) * CLUSTER_SIZE);
  const currentQ: Question | undefined = cluster[indexInCluster] ?? cluster[0];

  useEffect(() => {
    setIndexInCluster(0);
    setClusterPage(0);
  }, [sourceFilter, chapterFilter, difficultyFilter, typeFilter, statusFilter]);

  useEffect(() => {
    if (currentQ && noteOpenId === currentQ.id) {
      setNoteDraft(notesMap[currentQ.id] ?? '');
    }
  }, [currentQ, noteOpenId, notesMap]);

  const handleCheck = useCallback(async () => {
    if (!currentQ) return;
    const tfScoring = await getTfScoringMode(db);
    const examDate = await getSetting(db, 'examDate');
    let ans = answersMap[currentQ.id];

    if (currentQ.type === 'essay') {
      const partDrafts = essayDrafts[currentQ.id] ?? {};
      const check = checkEssayAgainstAnswer(currentQ, partDrafts);
      setEssayCheckMap((prev) => ({ ...prev, [currentQ.id]: check }));
      const existing =
        ans && typeof ans === 'object' && !Array.isArray(ans)
          ? (ans as Record<string, boolean>)
          : {};
      if (Object.keys(existing).length === 0) {
        ans = check.suggestedRubric;
        setAnswersMap((prev) => ({ ...prev, [currentQ.id]: check.suggestedRubric }));
      }
    }

    const graded = gradeQuestion(currentQ, ans, { tfScoring });

    setResultsMap((prev) => ({ ...prev, [currentQ.id]: graded }));

    const hintsUsed = hintsShownMap[currentQ.id] ?? 0;
    const savedAttempt = await recordQuestionAttempt(db, {
      questionId: currentQ.id,
      questionVersion: currentQ.version,
      topicId: currentQ.topicId,
      chapter: currentQ.chapter,
      answer:
        currentQ.type === 'multiple_choice'
          ? (String(ans ?? '') as 'A' | 'B' | 'C' | 'D')
          : currentQ.type === 'true_false'
            ? ((Array.isArray(ans) ? ans : [null, null, null, null]) as [boolean | null, boolean | null, boolean | null, boolean | null])
            : currentQ.type === 'short_answer'
              ? String(ans ?? '')
              : ((ans && typeof ans === 'object' ? ans : {}) as Record<string, boolean>),
      isCorrect: graded.isCorrect,
      scoreEarned: graded.earned,
      usedFullHintOrReveal: hintsUsed >= 3,
      answeredAt: Date.now(),
      examDateIso: examDate,
    });
    if (savedAttempt.id) {
      setAttemptIdsMap((prev) => ({ ...prev, [currentQ.id]: savedAttempt.id! }));
    }
    await reload();
  }, [currentQ, answersMap, essayDrafts, hintsShownMap, reload]);

  const handlePrev = useCallback(() => {
    setIndexInCluster((i) => Math.max(0, i - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIndexInCluster((i) => Math.min(cluster.length - 1, i + 1));
  }, [cluster.length]);

  // Safe hotkeys (automatically disabled inside input / textarea / select / contenteditable)
  useHotkeys({
    enabled: Boolean(currentQ),
    onChoice: (key) => {
      if (currentQ?.type === 'multiple_choice' && !resultsMap[currentQ.id]) {
        setAnswersMap((prev) => ({ ...prev, [currentQ.id]: key }));
      }
    },
    onEnter: () => {
      if (currentQ && !resultsMap[currentQ.id]) {
        void handleCheck();
      }
    },
    onPrev: handlePrev,
    onNext: handleNext,
  });

  const handleSelectErrorReason = async (qId: string, reason: ErrorReason) => {
    setSelectedErrorMap((prev) => ({ ...prev, [qId]: reason }));
    const attemptId = attemptIdsMap[qId];
    if (attemptId) {
      await updateAttemptErrorReason(db, attemptId, reason);
      await reload();
      showToast('Đã lưu nguyên nhân sai để thống kê điểm yếu!');
    }
  };

  const handleToggleBookmark = async (qId: string) => {
    const added = await toggleBookmark(db, qId);
    await reload();
    showToast(added ? 'Đã đánh dấu sao câu này' : 'Đã bỏ đánh dấu sao');
  };

  const handleSaveNote = async (qId: string) => {
    await saveNote(db, qId, noteDraft);
    await reload();
    showToast('Đã lưu ghi chú cá nhân!');
  };

  const handleGenerateCluster = () => {
    const exclude = new Set<string>([
      ...poolQuestions.map((q) => q.id),
      ...seenIds,
    ]);
    const fresh = generatePracticeCluster(
      { chapter: chapterFilter, type: typeFilter, difficulty: difficultyFilter },
      CLUSTER_SIZE,
      exclude,
      Date.now(),
    );
    setGeneratedQuestions((prev) => [...fresh, ...prev]);
    setStatusFilter('all');
    setSourceFilter((prev) => (prev === 'custom' ? 'all' : prev));
    setClusterPage(0);
    setIndexInCluster(0);
    showToast(`Đã tạo cụm ${fresh.length} câu hỏi mới hoàn toàn!`);
  };

  const handleGenerateSimilar = (ref: Question) => {
    const exclude = new Set<string>([
      ...poolQuestions.map((q) => q.id),
      ...seenIds,
    ]);
    const nextQ = generateSimilarQuestion(ref, exclude, Date.now());
    setGeneratedQuestions((prev) => [nextQ, ...prev]);
    setStatusFilter('all');
    setSourceFilter((prev) => (prev === 'custom' ? 'all' : prev));
    setClusterPage(0);
    setIndexInCluster(0);
    showToast('Đã tạo câu hỏi mới tương tự (đổi số liệu)!');
  };

  const handleCopyBug = async () => {
    if (!currentQ) return;
    const text = formatBugReportForZalo({
      questionId: currentQ.id,
      questionVersion: currentQ.version,
      viewportWidth: window.innerWidth,
      reason: bugReason,
      userAnswer: String(answersMap[currentQ.id] ?? ''),
      note: bugNote,
    });
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setBugOpen(false);
    setBugNote('');
    showToast('Đã sao chép mẫu báo lỗi để gửi Zalo!');
  };

  const graded = currentQ ? resultsMap[currentQ.id] : undefined;
  const hintsShown = currentQ ? hintsShownMap[currentQ.id] ?? 0 : 0;

  const STATUS_CHIP_LABELS: Record<string, string> = {
    unseen: 'Chưa làm',
    wrong: 'Đã sai',
    due: `Đến hạn ôn (${dueIds.length})`,
    bookmarked: `Đã đánh dấu (${bookmarkedIds.size})`,
  };
  const DIFFICULTY_LABELS: Record<string, string> = {
    biet: 'Biết',
    hieu: 'Hiểu',
    van_dung: 'Vận dụng',
  };
  const SOURCE_LABELS: Record<string, string> = {
    builtin: 'Ngân hàng gốc',
    custom: 'Đề cương',
  };
  const activeChips = [
    sourceFilter !== 'all' ? SOURCE_LABELS[sourceFilter] : null,
    difficultyFilter !== 'all' ? DIFFICULTY_LABELS[difficultyFilter] : null,
    typeFilter !== 'all' ? TYPE_LABELS[typeFilter] : null,
    statusFilter !== 'all' ? STATUS_CHIP_LABELS[statusFilter] : null,
  ].filter((x): x is string => Boolean(x));
  const activeAdvancedCount = activeChips.length;

  const resetAllFilters = () => {
    setSourceFilter('all');
    setChapterFilter('all');
    setDifficultyFilter('all');
    setTypeFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Luyện tập</h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Cụm {CLUSTER_SIZE} câu đủ 4 dạng · Gợi ý 3 nấc · Lời giải 4 bước
          </p>
        </div>
        {!onlyReviewedMode && (
          <Button variant="secondary" onClick={handleGenerateCluster}>
            <Sparkles className="h-4 w-4 text-[var(--accent-ch1)]" aria-hidden="true" />
            <span>Sinh 5 câu mới</span>
          </Button>
        )}
      </div>

      {/* Streamlined collapsible filter bar */}
      <Card className="space-y-3 p-3.5 sm:p-4">
        <div className="flex items-center gap-2">
          <select
            aria-label="Chọn chương luyện tập"
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value as 'all' | ChapterId)}
            className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base font-medium text-[var(--text-primary)]"
          >
            {Object.entries(CHAPTER_LABELS).map(([k, lbl]) => (
              <option key={k} value={k}>{lbl}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition-colors ${
              filtersOpen || activeAdvancedCount > 0
                ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Bộ lọc</span>
            {activeAdvancedCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent-ch1)] px-1 text-xs font-bold text-[var(--accent-ch1-ink)]">
                {activeAdvancedCount}
              </span>
            )}
          </button>
        </div>

        {activeAdvancedCount > 0 && !filtersOpen && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeChips.map((lbl) => (
              <span
                key={lbl}
                className="rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ch1)]"
              >
                {lbl}
              </span>
            ))}
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-[44px] px-2 text-xs font-semibold text-[var(--text-secondary)] underline hover:text-[var(--text-primary)]"
            >
              Đặt lại
            </button>
          </div>
        )}

        {filtersOpen && (
          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Dạng bài
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as 'all' | QuestionType)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-medium text-[var(--text-primary)]"
                >
                  {Object.entries(TYPE_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>{lbl}</option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Mức độ
                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-medium text-[var(--text-primary)]"
                >
                  <option value="all">Tất cả</option>
                  <option value="biet">Biết</option>
                  <option value="hieu">Hiểu</option>
                  <option value="van_dung">Vận dụng</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Trạng thái
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-medium text-[var(--text-primary)]"
                >
                  <option value="all">Tất cả ({poolQuestions.length})</option>
                  <option value="unseen">Chưa làm</option>
                  <option value="wrong">Đã sai</option>
                  <option value="due">Đến hạn ôn ({dueIds.length})</option>
                  <option value="bookmarked">Đã đánh dấu ({bookmarkedIds.size})</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Nguồn
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as 'all' | 'builtin' | 'custom')}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-sm font-medium text-[var(--text-primary)]"
                >
                  <option value="all">Tất cả ({PRACTICE_QUESTIONS.length + customQuestions.length})</option>
                  <option value="builtin">Ngân hàng gốc ({PRACTICE_QUESTIONS.length})</option>
                  <option value="custom">Đề cương ({customQuestions.length})</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[44px] px-2 text-sm font-semibold text-[var(--text-secondary)] underline hover:text-[var(--text-primary)]"
              >
                Đặt lại bộ lọc
              </button>
              <Link
                to="/de-cuong"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 text-sm font-semibold text-[var(--accent-ch1)] hover:opacity-90"
              >
                + Dán ảnh / Đề cương
              </Link>
            </div>
          </div>
        )}
      </Card>

      {toast && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-4 py-2.5 text-base font-semibold text-[var(--color-success)]"
        >
          {toast}
        </div>
      )}

      {/* Empty state */}
      {!currentQ ? (
        <Card className="space-y-3 text-center">
          <p className="text-lg font-bold text-[var(--text-primary)]">
            {onlyReviewedMode
              ? 'Chưa có câu hỏi đã duyệt khớp bộ lọc'
              : 'Không có câu hỏi khớp bộ lọc'}
          </p>
          <p className="text-base text-[var(--text-secondary)]">
            {onlyReviewedMode
              ? 'Đang bật chế độ phát hành (chỉ hiện câu đã duyệt). Em có thể duyệt câu tại Quản trị hoặc tắt chế độ này trong Cài đặt.'
              : 'Em hãy đổi lại bộ lọc hoặc chọn "Tất cả" để làm ngay một cụm 5 câu.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {onlyReviewedMode ? (
              <>
                <Link
                  to="/quan-tri"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
                >
                  Mở Quản trị duyệt
                </Link>
                <Link
                  to="/toi"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)]"
                >
                  Tắt lọc trong Cài đặt
                </Link>
              </>
            ) : (
              <>
                <Button onClick={handleGenerateCluster}>
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                  <span>Sinh cụm 5 câu mới</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setChapterFilter('all');
                    setDifficultyFilter('all');
                    setTypeFilter('all');
                    setStatusFilter('all');
                  }}
                >
                  Đặt lại bộ lọc
                </Button>
              </>
            )}
          </div>
        </Card>
      ) : (
        <>
          {/* Cluster indicator */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[var(--text-secondary)]">
            <span>
              Cụm {safeCluster + 1}/{totalClusters} · Câu {indexInCluster + 1}/{cluster.length} ({filtered.length} câu)
            </span>
            <div className="flex gap-1.5">
              {cluster.map((cq, i) => {
                const r = resultsMap[cq.id];
                const isActive = i === indexInCluster;
                return (
                  <button
                    key={cq.id}
                    type="button"
                    onClick={() => setIndexInCluster(i)}
                    className={`min-h-[44px] min-w-[44px] rounded-xl border text-sm font-bold transition-colors ${
                      isActive
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : r?.isCorrect
                          ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                          : r
                            ? 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <Card className="space-y-4">
            {/* Header badges & action tools */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
                  {currentQ.chapter.toUpperCase()}
                </span>
                <span className="rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {currentQ.topic}
                </span>
                {currentQ.source === 'parametric' && (
                  <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
                    Tự sinh
                  </span>
                )}
                {!currentQ.reviewed && (
                  <span className="rounded-lg bg-[var(--color-warn-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--color-warn)]">
                    Chưa duyệt
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleToggleBookmark(currentQ.id)}
                  aria-pressed={bookmarkedIds.has(currentQ.id)}
                  aria-label="Đánh dấu sao câu hỏi"
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
                    bookmarkedIds.has(currentQ.id)
                      ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Bookmark className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (noteOpenId === currentQ.id) {
                      setNoteOpenId(null);
                    } else {
                      setNoteDraft(notesMap[currentQ.id] ?? '');
                      setNoteOpenId(currentQ.id);
                    }
                  }}
                  aria-label="Ghi chú cá nhân"
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
                    notesMap[currentQ.id]
                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <StickyNote className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setBugOpen((v) => !v)}
                  aria-label="Báo lỗi câu hỏi"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors"
                >
                  <Flag className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Sticky Note box */}
            {noteOpenId === currentQ.id && (
              <div className="space-y-2 rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-3">
                <label htmlFor={`note-${currentQ.id}`} className="block text-sm font-bold text-[var(--text-primary)]">
                  Ghi chú cá nhân (gõ chữ không kích hoạt phím tắt A/B/C/D)
                </label>
                <textarea
                  id={`note-${currentQ.id}`}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  rows={2}
                  placeholder="Nhắc nhở bản thân (VD: nhớ đổi cm → m trước khi bình phương)..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-2.5 text-base text-[var(--text-primary)]"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setNoteOpenId(null)}>Đóng</Button>
                  <Button onClick={() => void handleSaveNote(currentQ.id)}>Lưu ghi chú</Button>
                </div>
              </div>
            )}

            {/* Bug report panel */}
            {bugOpen && (
              <div className="space-y-2 rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3">
                <div className="text-base font-bold text-[var(--text-primary)]">
                  Báo lỗi câu {currentQ.id}
                </div>
                <select
                  value={bugReason}
                  onChange={(e) => setBugReason(e.target.value as BugReasonCode)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base"
                >
                  <option value="loi-dap-an">Đáp án / lời giải có vẻ sai</option>
                  <option value="loi-de">Đề bài thiếu hoặc mơ hồ</option>
                  <option value="loi-latex">Lỗi hiển thị công thức</option>
                  <option value="loi-hinh">Lỗi hình / đồ thị</option>
                  <option value="khac">Khác</option>
                </select>
                <textarea
                  value={bugNote}
                  onChange={(e) => setBugNote(e.target.value)}
                  rows={2}
                  placeholder="Mô tả ngắn chỗ cần sửa..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-2.5 text-base"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setBugOpen(false)}>Hủy</Button>
                  <Button onClick={() => void handleCopyBug()}>Sao chép gửi Zalo</Button>
                </div>
              </div>
            )}

            {/* Prompt & Figure */}
            <div className="text-base leading-relaxed text-[var(--text-primary)]">
              <RichText text={currentQ.prompt} />
            </div>
            {currentQ.figure && <FigureSvg figure={currentQ.figure} />}

            {/* Input area by question type */}
            {currentQ.type === 'multiple_choice' && currentQ.options && (
              <div className="space-y-2.5">
                {currentQ.options.map((opt) => {
                  const selected = answersMap[currentQ.id] === opt.key;
                  const isCorrectOpt = opt.key === currentQ.correctAnswer;
                  let cls = 'border-[var(--border)] bg-[var(--bg-page)]';
                  if (graded) {
                    if (isCorrectOpt) cls = 'border-[var(--color-success)] bg-[var(--color-success-soft)]';
                    else if (selected) cls = 'border-[var(--color-error)] bg-[var(--color-error-soft)]';
                  } else if (selected) {
                    cls = 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)]';
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={Boolean(graded)}
                      onClick={() => setAnswersMap((prev) => ({ ...prev, [currentQ.id]: opt.key }))}
                      className={`flex min-h-[52px] w-full flex-col items-start rounded-xl border p-3 text-left transition-colors ${cls}`}
                    >
                      <span className="flex w-full items-start gap-2.5 text-base font-medium text-[var(--text-primary)]">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-sm font-bold">
                          {opt.key}
                        </span>
                        <span className="flex-1"><RichText text={opt.text} /></span>
                        {graded && isCorrectOpt && <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-success)]" aria-label="Đúng" />}
                        {graded && selected && !isCorrectOpt && <XCircle className="h-5 w-5 shrink-0 text-[var(--color-error)]" aria-label="Sai" />}
                      </span>
                      {graded && (
                        <span className="mt-1.5 pl-9 text-sm text-[var(--text-secondary)]">
                          <RichText text={opt.explanation} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'true_false' && currentQ.statements && (
              <div className="space-y-2.5">
                {currentQ.statements.map((st, idx) => {
                  const arr = (Array.isArray(answersMap[currentQ.id])
                    ? answersMap[currentQ.id]
                    : [null, null, null, null]) as (boolean | null)[];
                  const val = arr[idx];
                  const ok = graded?.statementResults?.[idx];
                  const setChoice = (b: boolean) => {
                    const next = [...arr];
                    next[idx] = b;
                    setAnswersMap((prev) => ({ ...prev, [currentQ.id]: next }));
                  };
                  return (
                    <div
                      key={st.key}
                      className={`space-y-2 rounded-xl border p-3 ${
                        graded
                          ? ok
                            ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]'
                            : 'border-[var(--color-error)] bg-[var(--color-error-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg-page)]'
                      }`}
                    >
                      <div className="text-base text-[var(--text-primary)]">
                        <strong>{st.key})</strong> <RichText text={st.text} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={Boolean(graded)}
                          onClick={() => setChoice(true)}
                          aria-pressed={val === true}
                          className={`min-h-[44px] min-w-[84px] rounded-xl border px-3 text-base font-semibold ${
                            val === true
                              ? 'border-[var(--color-success)] bg-[var(--color-success)] text-white dark:text-[#020617]'
                              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                          }`}
                        >
                          Đúng
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(graded)}
                          onClick={() => setChoice(false)}
                          aria-pressed={val === false}
                          className={`min-h-[44px] min-w-[84px] rounded-xl border px-3 text-base font-semibold ${
                            val === false
                              ? 'border-[var(--color-error)] bg-[var(--color-error)] text-white dark:text-[#020617]'
                              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                          }`}
                        >
                          Sai
                        </button>
                        {graded && (
                          <span className="text-sm font-bold">
                            {ok ? '✓ Đúng' : `✕ Đáp án: ${st.answer ? 'Đúng' : 'Sai'}`}
                          </span>
                        )}
                      </div>
                      {graded && (
                        <p className="text-sm text-[var(--text-secondary)]">
                          <RichText text={st.explanation} />
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'short_answer' && (
              <NumberInput
                id={`sa-${currentQ.id}`}
                label="Nhập đáp số của em"
                value={String(answersMap[currentQ.id] ?? '')}
                onChange={(v) => setAnswersMap((prev) => ({ ...prev, [currentQ.id]: v }))}
                unit={currentQ.unit}
                helperText={
                  currentQ.rounding
                    ? `Chấp nhận cả dấu phẩy và dấu chấm (làm tròn ${currentQ.rounding.decimals} chữ số thập phân).`
                    : 'Chấp nhận cả dấu phẩy và dấu chấm.'
                }
              />
            )}

            {currentQ.type === 'essay' && currentQ.rubric && (
              <div className="space-y-3">
                <EssayEditor
                  questionId={currentQ.id}
                  rubric={currentQ.rubric}
                  partDrafts={essayDrafts[currentQ.id] ?? {}}
                  checkSummary={graded ? essayCheckMap[currentQ.id] ?? null : null}
                  onChangePart={(label, nextVal) =>
                    setEssayDrafts((prev) => ({
                      ...prev,
                      [currentQ.id]: { ...(prev[currentQ.id] ?? {}), [label]: nextVal },
                    }))
                  }
                  onNormalizeAll={() => {
                    const cur = essayDrafts[currentQ.id] ?? {};
                    const next: Record<string, string> = {};
                    for (const [k, v] of Object.entries(cur)) {
                      next[k] = normalizePhysicsNotation(v);
                    }
                    setEssayDrafts((prev) => ({ ...prev, [currentQ.id]: next }));
                    showToast('Đã chuẩn hóa ký hiệu Vật lí (λ, π, ω, μ, Ω, ²...)!');
                  }}
                />

                {graded && (
                  <div className="space-y-2 rounded-xl border border-dashed border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-3">
                    <div className="text-sm font-bold text-[var(--accent-ch1)]">
                      Tự chấm từng ý (hệ thống đã gợi ý theo số &amp; đơn vị, em có thể chỉnh lại):
                    </div>
                    {currentQ.rubric.map((r) => {
                      const checkedMap = (answersMap[currentQ.id] as Record<string, boolean>) ?? {};
                      return (
                        <label key={r.label} className="flex min-h-[44px] items-start gap-2.5 text-base text-[var(--text-primary)]">
                          <input
                            type="checkbox"
                            className="mt-1 h-5 w-5 accent-[var(--accent-ch1)]"
                            checked={Boolean(checkedMap[r.label])}
                            onChange={(e) => {
                              const nextMap = { ...checkedMap, [r.label]: e.target.checked };
                              setAnswersMap((prev) => ({ ...prev, [currentQ.id]: nextMap }));
                              setResultsMap((prev) => ({
                                ...prev,
                                [currentQ.id]: gradeQuestion(currentQ, nextMap),
                              }));
                            }}
                          />
                          <span>
                            <strong>{r.label} (+{formatNumberVN(r.points, 2)}đ):</strong>{' '}
                            <RichText text={r.criterion} />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3-tier hints */}
            <div className="space-y-2">
              {hintsShown < 3 && (
                <Button
                  variant="secondary"
                  onClick={() =>
                    setHintsShownMap((prev) => ({
                      ...prev,
                      [currentQ.id]: Math.min(3, (prev[currentQ.id] ?? 0) + 1),
                    }))
                  }
                >
                  <Lightbulb className="h-5 w-5 text-[var(--color-warn)]" aria-hidden="true" />
                  <span>Gợi ý nấc {hintsShown + 1}/3</span>
                </Button>
              )}
              {hintsShown > 0 && (
                <div className="space-y-1.5 rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3">
                  {currentQ.hints.slice(0, hintsShown).map((h, i) => (
                    <p key={i} className="text-base text-[var(--text-primary)]">
                      <strong>Gợi ý {i + 1}:</strong> <RichText text={h} />
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Submit / Result */}
            {!graded ? (
              <Button fullWidth onClick={() => void handleCheck()}>
                Kiểm tra đáp án
              </Button>
            ) : (
              <div className="space-y-3">
                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-base font-bold ${
                    graded.isCorrect
                      ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                      : 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                  }`}
                >
                  {graded.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {graded.isCorrect
                      ? `Chính xác! (+${formatNumberVN(graded.earned, 2)}/${formatNumberVN(graded.maxPoints, 2)}đ)`
                      : `Chưa trọn điểm (+${formatNumberVN(graded.earned, 2)}/${formatNumberVN(graded.maxPoints, 2)}đ)`}
                    {currentQ.type === 'true_false' &&
                      ` · ${graded.correctCount}/4 ý đúng (chấm bậc thang)`}
                  </span>
                </div>

                {/* 1-tap error reason tag when wrong */}
                {!graded.isCorrect && (
                  <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      Em bị vướng ở khâu nào? (bấm 1 chạm để app nhắc đúng điểm yếu)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ERROR_TAGS.map((tag) => {
                        const active = selectedErrorMap[currentQ.id] === tag.id;
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => void handleSelectErrorReason(currentQ.id, tag.id)}
                            aria-pressed={active}
                            className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold ${
                              active
                                ? 'border-[var(--color-error)] bg-[var(--color-error)] text-white dark:text-[#020617]'
                                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                            }`}
                          >
                            {tag.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Flexible 4-step solution (steps 2 & 3 optional for theory questions) */}
                <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3.5">
                  <div className="text-sm font-bold uppercase tracking-wide text-[var(--accent-ch1)]">
                    Lời giải chi tiết
                  </div>
                  <p className="text-base">
                    <strong>Bước 1 · Công thức &amp; ký hiệu:</strong>{' '}
                    <RichText text={currentQ.solution.formulaAndUnits} />
                  </p>
                  {currentQ.solution.summaryAndConversion && (
                    <p className="rounded-lg bg-[var(--color-warn-soft)] p-2 text-base">
                      <strong>Bước 2 · Tóm tắt &amp; đổi đơn vị:</strong>{' '}
                      <RichText text={currentQ.solution.summaryAndConversion} />
                    </p>
                  )}
                  {currentQ.solution.calculation && (
                    <p className="text-base">
                      <strong>Bước 3 · Thay số &amp; bấm máy:</strong>{' '}
                      <RichText text={currentQ.solution.calculation} />
                    </p>
                  )}
                  <p className="rounded-lg border-l-4 border-[var(--color-error)] bg-[var(--color-error-soft)] p-2 text-base">
                    <strong>Bước 4 · Chốt đáp án &amp; bẫy hay sai:</strong>{' '}
                    <RichText text={currentQ.solution.finalAnswerAndTrap} />
                  </p>
                </div>

                {!onlyReviewedMode && currentQ.type !== 'essay' && (
                  <Button variant="secondary" fullWidth onClick={() => handleGenerateSimilar(currentQ)}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Tạo câu mới tương tự (đổi số)</span>
                  </Button>
                )}
              </div>
            )}

            {/* Navigation footer */}
            <div className="flex items-center justify-between gap-2 pt-2">
              <Button variant="secondary" disabled={indexInCluster === 0} onClick={handlePrev}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                <span>Câu trước</span>
              </Button>
              {indexInCluster < cluster.length - 1 ? (
                <Button onClick={handleNext}>
                  <span>Câu tiếp</span>
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              ) : safeCluster < totalClusters - 1 ? (
                <Button
                  onClick={() => {
                    setClusterPage((p) => p + 1);
                    setIndexInCluster(0);
                  }}
                >
                  <span>Sang cụm tiếp</span>
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              ) : !onlyReviewedMode ? (
                <Button onClick={handleGenerateCluster}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Sinh 5 câu mới</span>
                </Button>
              ) : (
                <span className="text-sm font-semibold text-[var(--color-success)]">Đã hết cụm!</span>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

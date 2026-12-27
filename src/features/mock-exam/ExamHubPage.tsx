import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, History, Play, Shuffle, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import {
  ALL_BUILTIN_QUESTIONS,
  ALL_EXAM_CONFIGS,
  EXTRA_EXAM_CONFIGS,
  MOCK_EXAM_CONFIGS,
} from '@/content/question-bank';
import type { ChapterId, ExamResult, ExamSession, MockExamConfig } from '@/content/schemas';
import { db, getTfScoringMode } from '@/lib/db';
import {
  buildCustomRandomExam,
  buildExamFromConfig,
  buildFreshRandomExam,
  type CustomExamPreset,
} from '@/lib/exam-generator';
import { formatNumberVN } from '@/lib/number-parse';

function formatCountdown(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const SCOPE_OPTIONS: { id: string; label: string; chapters: ChapterId[] }[] = [
  { id: 'ch1', label: 'Ch.1 Dao động', chapters: ['ch1'] },
  { id: 'ch2', label: 'Ch.2 Sóng', chapters: ['ch2'] },
  { id: 'hk1', label: 'Tổng hợp HK1', chapters: ['ch1', 'ch2'] },
  { id: 'ch3', label: 'Ch.3 Điện trường', chapters: ['ch3'] },
  { id: 'ch4', label: 'Ch.4 Dòng điện', chapters: ['ch4'] },
  { id: 'hk2', label: 'Tổng hợp HK2', chapters: ['ch3', 'ch4'] },
  { id: 'all', label: 'Cả năm', chapters: ['ch1', 'ch2', 'ch3', 'ch4'] },
];

const PRESET_OPTIONS: { id: CustomExamPreset; label: string; detail: string }[] = [
  { id: 'standard_45', label: 'Đề 45 phút', detail: '20 câu · 10,0đ (7,0 máy + 3,0 tự luận)' },
  { id: 'thpt_50', label: 'Kiểu TN THPT 50p', detail: '28 câu · 10,0đ (18 MC + 4 Đ/S + 6 TLN)' },
  { id: 'quick_15', label: 'Nhanh 15 phút', detail: '13 câu · 5,0đ (8 MC + 1 Đ/S + 4 TLN)' },
];

const META_MAP: Record<string, { label: string; semester: string; summary: string[] }> = {
  'giua-ki-1-2026': {
    label: '100% Ch.1 Dao động',
    semester: 'HK1 · Chính thức',
    summary: ['12 nhiều lựa chọn (3,0đ)', '2 Đúng/Sai 4 ý (2,0đ)', '4 trả lời ngắn (2,0đ)', '2 tự luận × 3 ý (3,0đ)'],
  },
  'cuoi-ki-1-2026': {
    label: '100% Ch.2 Sóng',
    semester: 'HK1 · Chính thức',
    summary: ['12 nhiều lựa chọn (3,0đ)', '2 Đúng/Sai 4 ý (2,0đ)', '4 trả lời ngắn (2,0đ)', '2 tự luận × 3 ý (3,0đ)'],
  },
  'giua-ki-2-2026': {
    label: '100% Ch.3 Điện trường',
    semester: 'HK2 · Chính thức',
    summary: ['12 nhiều lựa chọn (3,0đ)', '2 Đúng/Sai 4 ý (2,0đ)', '4 trả lời ngắn (2,0đ)', '2 tự luận × 3 ý (3,0đ)'],
  },
  'cuoi-ki-2-2026': {
    label: '100% Ch.4 Dòng điện',
    semester: 'HK2 · Chính thức',
    summary: ['12 nhiều lựa chọn (3,0đ)', '2 Đúng/Sai 4 ý (2,0đ)', '4 trả lời ngắn (2,0đ)', '2 tự luận × 3 ý (3,0đ)'],
  },
  'tong-hop-hk1-2026': {
    label: 'Ch.1 + Ch.2',
    semester: 'HK1 · Mở rộng',
    summary: ['12 nhiều lựa chọn (3,0đ)', '2 Đúng/Sai 4 ý (2,0đ)', '4 trả lời ngắn (2,0đ)', '2 tự luận × 3 ý (3,0đ)'],
  },
  'tong-hop-hk2-2026': {
    label: 'Ch.3 + Ch.4',
    semester: 'HK2 · Mở rộng',
    summary: ['12 nhiều lựa chọn (3,0đ)', '2 Đúng/Sai 4 ý (2,0đ)', '4 trả lời ngắn (2,0đ)', '2 tự luận × 3 ý (3,0đ)'],
  },
  'thpt-chuan-2026': {
    label: 'Cả năm · 100% Máy chấm',
    semester: 'Kiểu TN THPT',
    summary: ['18 nhiều lựa chọn (4,5đ)', '4 Đúng/Sai 4 ý (4,0đ)', '6 trả lời ngắn × 0,25đ (tối đa 4 ký tự)'],
  },
  'nhanh-15-phut': {
    label: 'Cả năm · Ôn nhanh',
    semester: 'Kiểm tra 15p',
    summary: ['8 nhiều lựa chọn (2,0đ)', '1 Đúng/Sai 4 ý (1,0đ)', '4 trả lời ngắn (2,0đ)'],
  },
};

export function ExamHubPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightConfig = searchParams.get('config');

  const [activeTab, setActiveTab] = useState<'presets' | 'builder' | 'history'>('presets');
  const [unfinished, setUnfinished] = useState<ExamSession[]>([]);
  const [history, setHistory] = useState<ExamResult[]>([]);
  const [sessionTitleMap, setSessionTitleMap] = useState<Record<string, string>>({});
  const [startingKey, setStartingKey] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Custom random exam builder state
  const [scopeId, setScopeId] = useState('hk1');
  const [preset, setPreset] = useState<CustomExamPreset>('standard_45');

  const loadData = async () => {
    const [sessions, results] = await Promise.all([
      db.examSessions.toArray(),
      db.examResults.orderBy('submittedAt').reverse().toArray(),
    ]);
    const tMap: Record<string, string> = {};
    for (const s of sessions) {
      if (s.customTitle) tMap[s.id] = s.customTitle;
    }
    setSessionTitleMap(tMap);
    setUnfinished(
      sessions.filter((s) => !s.submittedAt).sort((a, b) => b.startedAt - a.startedAt),
    );
    setHistory(results);
  };

  useEffect(() => {
    void loadData();
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const persistAndLaunch = async (
    configId: string,
    built: ReturnType<typeof buildExamFromConfig>,
    isFreshRandom: boolean,
  ) => {
    const now = Date.now();
    const sessionId = `${configId}-${now}`;
    const session: ExamSession = {
      id: sessionId,
      configId,
      questionIds: built.questions.map((q) => q.id),
      startedAt: now,
      endTime: now + built.durationMinutes * 60_000,
      answers: {},
      flaggedIds: [],
      customTitle: isFreshRandom ? built.title : undefined,
      generatedQuestions: isFreshRandom
        ? built.questions.filter((q) => q.id.startsWith('gen-'))
        : undefined,
      shortAnswerPoints: built.shortAnswerPoints,
      shortAnswerMaxChars: built.shortAnswerMaxChars,
    };
    await db.examSessions.put(session);
    await getTfScoringMode(db);
    navigate(`/thi/${sessionId}`);
  };

  const handleStartExam = async (config: MockExamConfig, freshRandom = false) => {
    const key = `${config.id}:${freshRandom ? 'fresh' : 'std'}`;
    setStartingKey(key);
    try {
      const built = freshRandom
        ? buildFreshRandomExam(config, ALL_BUILTIN_QUESTIONS, Date.now())
        : {
            ...buildExamFromConfig(config, ALL_BUILTIN_QUESTIONS),
            shortAnswerPoints: config.shortAnswerPoints,
            shortAnswerMaxChars: config.shortAnswerMaxChars,
          };
      await persistAndLaunch(config.id, built, freshRandom);
    } finally {
      setStartingKey(null);
    }
  };

  const handleCreateCustomExam = async () => {
    setStartingKey('custom-builder');
    try {
      const scope = SCOPE_OPTIONS.find((s) => s.id === scopeId) ?? SCOPE_OPTIONS[2];
      const built = buildCustomRandomExam({
        chapters: scope.chapters,
        preset,
        basePool: ALL_BUILTIN_QUESTIONS,
        seed: Date.now(),
      });
      await persistAndLaunch(built.configId, built, true);
    } finally {
      setStartingKey(null);
    }
  };

  const handleDiscardSession = async (id: string) => {
    if (!window.confirm('Em muốn hủy bài thi đang làm dở này?')) return;
    await db.examSessions.delete(id);
    await loadData();
  };

  const resolveTitle = (sessionId: string, configId: string) =>
    sessionTitleMap[sessionId] ??
    ALL_EXAM_CONFIGS.find((c) => c.id === configId)?.title ??
    configId;

  const renderExamCard = (cfg: MockExamConfig, isExtra: boolean) => {
    const meta = META_MAP[cfg.id] ?? {
      label: 'Tổng hợp',
      semester: isExtra ? 'Mở rộng' : 'Chính thức',
      summary: ['Đầy đủ cấu trúc chuẩn GDPT 2018'],
    };
    const isHighlighted = highlightConfig === cfg.id;
    return (
      <Card
        key={cfg.id}
        className="flex flex-col justify-between space-y-4"
        style={
          isHighlighted
            ? { borderColor: 'var(--accent-ch1)', boxShadow: '0 0 0 2px var(--accent-ch1-soft)' }
            : undefined
        }
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {cfg.durationMinutes} phút
            </span>
          </div>

          <h3 className="text-base font-bold text-[var(--text-primary)]">{cfg.title}</h3>
          <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
            {meta.summary.map((line) => (
              <li key={line}>• {line}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            fullWidth
            disabled={startingKey === `${cfg.id}:std`}
            onClick={() => void handleStartExam(cfg, false)}
          >
            <span>{startingKey === `${cfg.id}:std` ? 'Đang tạo đề...' : 'Thi đề chuẩn'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            fullWidth
            disabled={startingKey === `${cfg.id}:fresh`}
            onClick={() => void handleStartExam(cfg, true)}
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>{startingKey === `${cfg.id}:fresh` ? 'Đang đổi số...' : 'Đổi số mới'}</span>
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Thi thử (Ma trận 2026–2027)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Chấm Đúng/Sai bậc thang (0,1 / 0,25 / 0,5 / 1,0) · Thanh trợ giúp tự ẩn khi vào phòng thi.
        </p>
      </div>

      {/* Unfinished Session Resume Banner */}
      {unfinished.length > 0 && (
        <Card className="space-y-3 border-[var(--color-warn)] bg-[var(--color-warn-soft)]">
          <div className="text-sm font-bold text-[var(--color-warn)]">
            Có bài thi đang làm dở — không bị mất khi tải lại trang!
          </div>
          {unfinished.map((s) => {
            const leftMs = s.endTime - nowMs;
            return (
              <div
                key={s.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[var(--text-primary)]">{resolveTitle(s.id, s.configId)}</div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    Còn lại:{' '}
                    <strong className={leftMs < 300_000 ? 'text-[var(--color-error)]' : ''}>
                      {leftMs > 0 ? formatCountdown(leftMs) : 'Đã hết giờ (chờ nộp)'}
                    </strong>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={`/thi/${s.id}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-4 text-sm font-semibold text-[var(--accent-ch1-ink)]"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Tiếp tục</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleDiscardSession(s.id)}
                    aria-label="Hủy bài thi dở"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* Segmented Tabs */}
      <div
        className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
        role="tablist"
        aria-label="Chế độ thi thử"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'presets'}
          onClick={() => setActiveTab('presets')}
          className={`min-h-[44px] whitespace-nowrap rounded-lg px-1 text-xs font-semibold transition-colors sm:px-2 sm:text-sm ${
            activeTab === 'presets'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Đề chuẩn (8)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'builder'}
          onClick={() => setActiveTab('builder')}
          className={`min-h-[44px] whitespace-nowrap rounded-lg px-1 text-xs font-semibold transition-colors sm:px-2 sm:text-sm ${
            activeTab === 'builder'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Tự tạo đề
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`min-h-[44px] whitespace-nowrap rounded-lg px-1 text-xs font-semibold transition-colors sm:px-2 sm:text-sm ${
            activeTab === 'history'
              ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Lịch sử ({history.length})
        </button>
      </div>

      {activeTab === 'presets' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">4 đề kiểm tra chính thức (2026–2027)</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {MOCK_EXAM_CONFIGS.map((cfg) => renderExamCard(cfg, false))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">4 mẫu đề mở rộng &amp; Kiểu TN THPT</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {EXTRA_EXAM_CONFIGS.map((cfg) => renderExamCard(cfg, true))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'builder' && (
        <Card className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Tự tạo đề thi mới (Ngẫu nhiên vô hạn)
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Chọn phạm vi chương và cấu trúc đề → app tự đổi số liệu sinh ra một đề mới toanh.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-[var(--text-secondary)]">1. Chọn phạm vi kiến thức</div>
            <div className="flex flex-wrap gap-2">
              {SCOPE_OPTIONS.map((opt) => {
                const active = scopeId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScopeId(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-[var(--text-secondary)]">2. Chọn cấu trúc đề</div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PRESET_OPTIONS.map((opt) => {
                const active = preset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreset(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[56px] rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="text-sm font-bold">{opt.label}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{opt.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            fullWidth
            disabled={startingKey === 'custom-builder'}
            onClick={() => void handleCreateCustomExam()}
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>{startingKey === 'custom-builder' ? 'Đang tạo đề mới...' : 'Tạo đề mới & vào thi ngay'}</span>
          </Button>
        </Card>
      )}

      {activeTab === 'history' && (
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Lịch sử điểm thi thử</h2>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Chưa có bài thi nào đã nộp. Hãy chọn 1 đề trong tab &quot;Đề chuẩn (8)&quot; hoặc &quot;Tự tạo đề&quot;.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {history.map((r) => (
                <div
                  key={r.sessionId}
                  className="flex flex-col gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-[var(--text-primary)]">{resolveTitle(r.sessionId, r.configId)}</div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      Máy chấm: <strong>{formatNumberVN(r.machineScore, 2)}đ</strong>
                      {r.selfGradedScore > 0 && (
                        <>
                          {' '}· Tự chấm: <strong>{formatNumberVN(r.selfGradedScore, 2)}đ</strong>
                        </>
                      )}{' '}
                      · {new Date(r.submittedAt).toLocaleDateString('vi-VN')}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-xl bg-[var(--accent-ch1-soft)] px-3 py-1.5 text-sm font-bold text-[var(--accent-ch1)]">
                      {formatNumberVN(r.totalScore, 2)}đ
                    </span>
                    <Link
                      to={`/thi/${r.sessionId}`}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                    >
                      Xem lại
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

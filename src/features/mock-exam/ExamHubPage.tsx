import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, History, Play, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ALL_BUILTIN_QUESTIONS, MOCK_EXAM_CONFIGS } from '@/content/question-bank';
import type { ExamResult, ExamSession, MockExamConfig } from '@/content/schemas';
import { db, getTfScoringMode } from '@/lib/db';
import { buildExamFromConfig } from '@/lib/exam-generator';
import { formatNumberVN } from '@/lib/number-parse';

function formatCountdown(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ExamHubPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightConfig = searchParams.get('config');

  const [unfinished, setUnfinished] = useState<ExamSession[]>([]);
  const [history, setHistory] = useState<ExamResult[]>([]);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadData = async () => {
    const [sessions, results] = await Promise.all([
      db.examSessions.toArray(),
      db.examResults.orderBy('submittedAt').reverse().toArray(),
    ]);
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

  const handleStartExam = async (config: MockExamConfig) => {
    setStartingId(config.id);
    try {
      const built = buildExamFromConfig(config, ALL_BUILTIN_QUESTIONS);
      const now = Date.now();
      const sessionId = `${config.id}-${now}`;
      const session: ExamSession = {
        id: sessionId,
        configId: config.id,
        questionIds: built.questions.map((q) => q.id),
        startedAt: now,
        endTime: now + config.durationMinutes * 60_000,
        answers: {},
        flaggedIds: [],
      };
      await db.examSessions.put(session);
      // Save preferred scoring snapshot if user changed global setting
      await getTfScoringMode(db);
      navigate(`/thi/${sessionId}`);
    } finally {
      setStartingId(null);
    }
  };

  const handleDiscardSession = async (id: string) => {
    if (!window.confirm('Em muốn hủy bài thi đang làm dở này?')) return;
    await db.examSessions.delete(id);
    await loadData();
  };

  const configTitle = (id: string) =>
    MOCK_EXAM_CONFIGS.find((c) => c.id === id)?.title ?? id;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Thi thử 45 phút (Ma trận 2026–2027)
        </h1>
        <p className="mt-1 text-base text-[var(--text-secondary)]">
          Đúng <strong>10,0 điểm</strong> · <strong>40% Biết / 30% Hiểu / 30% Vận dụng</strong> ·
          Đúng/Sai chấm <strong>bậc thang (0,1 / 0,25 / 0,5 / 1,0)</strong>. Khi vào phòng thi,
          thanh công cụ trợ giúp và Sổ công thức sẽ tự ẩn.
        </p>
      </div>

      {/* Unfinished Session Resume Banner */}
      {unfinished.length > 0 && (
        <Card className="space-y-3 border-[var(--color-warn)] bg-[var(--color-warn-soft)]">
          <div className="text-base font-bold text-[var(--color-warn)]">
            Có bài thi đang làm dở — không bị mất khi tải lại trang!
          </div>
          {unfinished.map((s) => {
            const leftMs = s.endTime - nowMs;
            return (
              <div
                key={s.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[var(--text-primary)]">{configTitle(s.configId)}</div>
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
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Tiếp tục</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleDiscardSession(s.id)}
                    aria-label="Hủy bài thi dở"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* 4 Official Mock Exam Cards (HK1 & HK2) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {MOCK_EXAM_CONFIGS.map((cfg) => {
          const META_MAP: Record<string, { label: string; semester: string; accent: string; soft: string }> = {
            'giua-ki-1-2026': { label: '100% Ch.1 Dao động', semester: 'HK1', accent: 'var(--accent-ch1)', soft: 'var(--accent-ch1-soft)' },
            'cuoi-ki-1-2026': { label: '100% Ch.2 Sóng', semester: 'HK1', accent: 'var(--accent-ch2)', soft: 'var(--accent-ch2-soft)' },
            'giua-ki-2-2026': { label: '100% Ch.3 Điện trường', semester: 'HK2', accent: 'var(--accent-ch3)', soft: 'var(--accent-ch3-soft)' },
            'cuoi-ki-2-2026': { label: '100% Ch.4 Dòng điện', semester: 'HK2', accent: 'var(--accent-ch4)', soft: 'var(--accent-ch4-soft)' },
          };
          const meta = META_MAP[cfg.id] ?? { label: 'Tổng hợp', semester: 'Năm học', accent: 'var(--accent-ch1)', soft: 'var(--accent-ch1-soft)' };
          const isHighlighted = highlightConfig === cfg.id;
          return (
            <Card
              key={cfg.id}
              className="flex flex-col justify-between space-y-4"
              style={isHighlighted ? { borderColor: meta.accent, boxShadow: `0 0 0 2px ${meta.soft}` } : undefined}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-lg px-2.5 py-0.5 text-sm font-bold"
                      style={{
                        backgroundColor: meta.soft,
                        color: meta.accent,
                      }}
                    >
                      {meta.label}
                    </span>
                    <span className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                      {meta.semester}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-secondary)]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {cfg.durationMinutes} phút
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[var(--text-primary)]">{cfg.title}</h2>
                <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                  <li>• Phần I: 12 câu nhiều lựa chọn (3,0đ)</li>
                  <li>• Phần II: 2 câu Đúng/Sai 4 ý (2,0đ · bậc thang)</li>
                  <li>• Phần III: 4 câu trả lời ngắn (2,0đ)</li>
                  <li>• Phần IV: 2 bài tự luận × 3 ý × 0,5đ (3,0đ tự chấm)</li>
                </ul>
              </div>

              <Button
                fullWidth
                disabled={startingId === cfg.id}
                onClick={() => void handleStartExam(cfg)}
              >
                <span>{startingId === cfg.id ? 'Đang tạo đề...' : 'Bắt đầu thi ngay'}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </Card>
          );
        })}
      </div>

      {/* History */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[var(--accent-ch1)]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Lịch sử điểm thi thử</h2>
        </div>

        {history.length === 0 ? (
          <p className="text-base text-[var(--text-secondary)]">
            Chưa có bài thi nào đã nộp. Hãy chọn 1 đề phía trên để làm thử nhé!
          </p>
        ) : (
          <div className="space-y-2.5">
            {history.map((r) => (
              <div
                key={r.sessionId}
                className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-[var(--text-primary)]">{configTitle(r.configId)}</div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    Máy chấm: <strong>{formatNumberVN(r.machineScore, 2)}/7,0</strong> · Tự chấm:{' '}
                    <strong>{formatNumberVN(r.selfGradedScore, 2)}/3,0</strong> ·{' '}
                    {new Date(r.submittedAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-xl bg-[var(--accent-ch1-soft)] px-3 py-1.5 text-base font-bold text-[var(--accent-ch1)]">
                    {formatNumberVN(r.totalScore, 2)}/10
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
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, Bot, MessageCircle, Send, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Formula } from '@/components/Formula';
import { RichText } from '@/components/RichText';
import type { ChapterId, FormulaItem } from '@/content/schemas';
import {
  AI_TUTOR_DAILY_LIMIT_DEFAULT,
  askAiTutor,
  getLocalAiQuota,
  type LocalAiQuota,
  type TutorChatMessage,
} from '@/lib/ai-tutor';
import { getConsent7d, saveConsent7d, type Consent7dState } from '@/lib/privacy-consent';

const CHAPTER_OPTIONS: { id: ChapterId; label: string; starters: string[] }[] = [
  {
    id: 'ch1',
    label: 'Ch.1: Dao động',
    starters: [
      'Vì sao phải đổi cm sang m và g sang kg khi tính cơ năng?',
      'Phân biệt tốc độ cực đại và vận tốc trong dao động điều hòa?',
      'Chu kì biến thiên động năng khác gì chu kì dao động?',
    ],
  },
  {
    id: 'ch2',
    label: 'Ch.2: Sóng',
    starters: [
      'Phân biệt vân sáng bậc k và vân tối thứ n trong khe Young?',
      'Mẹo đếm số bụng và số nút sóng dừng 2 đầu cố định vs 1 đầu tự do?',
      'Vì sao khoảng cách từ đỉnh 1 đến đỉnh 4 là 3 bước sóng chứ không phải 4?',
    ],
  },
  {
    id: 'ch3',
    label: 'Ch.3: Điện trường',
    starters: [
      'Khi nào công lực điện A = qEd dương, âm hay bằng 0?',
      'Ghép tụ nối tiếp và song song khác nhau thế nào?',
    ],
  },
  {
    id: 'ch4',
    label: 'Ch.4: Dòng điện & Mạch',
    starters: [
      'Phân biệt suất điện động ξ và hiệu điện thế mạch ngoài U?',
      'Cách tính hiệu suất nguồn điện H nhanh nhất?',
    ],
  },
];

export function AiTutorPage() {
  const [consent, setConsent] = useState<Consent7dState | null>(null);
  const [checkTerms, setCheckTerms] = useState(false);
  const [checkGuardian, setCheckGuardian] = useState(false);

  const [chapter, setChapter] = useState<ChapterId>('ch1');
  const [tutorStyle, setTutorStyle] = useState<'standard' | 'friendly'>('standard');
  const [quota, setQuota] = useState<LocalAiQuota>({
    dayKey: '',
    used: 0,
    dailyLimit: AI_TUTOR_DAILY_LIMIT_DEFAULT,
    remaining: AI_TUTOR_DAILY_LIMIT_DEFAULT,
  });
  const [messages, setMessages] = useState<TutorChatMessage[]>([]);
  const [fallbackFormulas, setFallbackFormulas] = useState<FormulaItem[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void getConsent7d().then((c) => {
      setConsent(c);
      setCheckTerms(c.aiTutorConsent);
      setCheckGuardian(c.guardianConfirmed);
    });
    void getLocalAiQuota().then(setQuota);
  }, []);

  const currentChapter = CHAPTER_OPTIONS.find((c) => c.id === chapter) ?? CHAPTER_OPTIONS[0];
  const isEnabled = Boolean(consent?.aiTutorConsent && consent?.guardianConfirmed);

  const handleEnableTutor = async () => {
    if (!checkTerms || !checkGuardian) return;
    const saved = await saveConsent7d({ aiTutorConsent: true, guardianConfirmed: true });
    setConsent(saved);
    setErrorMsg(null);
  };

  const handleDisableTutor = async () => {
    const saved = await saveConsent7d({ aiTutorConsent: false });
    setConsent(saved);
    setCheckTerms(false);
  };

  const handleSend = async (overrideText?: string) => {
    const q = (overrideText ?? input).trim();
    if (!q || loading) return;

    setErrorMsg(null);
    setFallbackFormulas([]);
    const userMsg: TutorChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    const res = await askAiTutor({
      question: q,
      chapter,
      topicTitle: currentChapter.label,
      history: messages,
      style: tutorStyle,
    });

    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      if (res.fallbackFormulas?.length) {
        setFallbackFormulas(res.fallbackFormulas);
      }
      if (res.code === 'PII_BLOCKED' || res.code === 'BAD_INPUT') {
        setMessages(messages);
        setInput(q);
      }
      void getLocalAiQuota().then(setQuota);
      return;
    }

    setQuota(res.quota);
    setMessages([
      ...nextHistory,
      {
        id: `m-${Date.now()}`,
        role: 'model',
        text: res.answer,
        createdAt: new Date().toISOString(),
        model: res.model,
      },
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-ch1)]">
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>TRỢ LÝ AI · CÓ GIỚI HẠN LƯỢT/NGÀY</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">Gia sư AI Vật lí 11</h1>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            Hỏi đáp từng bước bám sát Sổ công thức &amp; bài học KNTT. Nội dung do AI sinh — luôn đối chiếu Sổ công thức và thầy cô.
          </p>
          <div className="mt-2 inline-flex gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setTutorStyle('standard')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${tutorStyle === 'standard' ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs' : 'text-[var(--text-secondary)]'}`}
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Chuẩn SGK</span>
            </button>
            <button
              type="button"
              onClick={() => setTutorStyle('friendly')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${tutorStyle === 'friendly' ? 'bg-[var(--bg-card)] text-[var(--accent-ch1)] shadow-xs' : 'text-[var(--text-secondary)]'}`}
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Gần gũi, dễ nhớ</span>
            </button>
          </div>
        </div>

        {isEnabled && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)]">
            Còn <span className="text-[var(--accent-ch1)]">{quota.remaining}/{quota.dailyLimit}</span> lượt hôm nay
          </div>
        )}
      </div>

      {!isEnabled ? (
        <Card className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-sm text-[var(--text-primary)]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
            <div className="space-y-1">
              <strong className="block text-base">Xác nhận quyền riêng tư (Luật 91/2025/QH15 &amp; NĐ 356/2025/NĐ-CP)</strong>
              <p>
                Gia sư AI chạy qua máy chủ bảo mật (không lộ API key), <strong>không thu thập họ tên, SĐT hay email</strong>, và giới hạn tối đa <strong>{AI_TUTOR_DAILY_LIMIT_DEFAULT} lượt/ngày</strong>.
              </p>
            </div>
          </div>

          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <input
              type="checkbox"
              checked={checkTerms}
              onChange={(e) => setCheckTerms(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-ch1)]"
            />
            <span className="text-sm text-[var(--text-primary)]">
              Em hiểu nội dung câu hỏi Vật lí sẽ được gửi ẩn danh tới máy chủ AI để tạo lời giải, và em <strong>không nhập thông tin cá nhân</strong> (tên, SĐT, trường lớp) vào khung chat.
            </span>
          </label>

          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <input
              type="checkbox"
              checked={checkGuardian}
              onChange={(e) => setCheckGuardian(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-ch1)]"
            />
            <span className="text-sm text-[var(--text-primary)]">
              Tôi xác nhận đồng ý bật tính năng này (và đã có sự đồng ý của phụ huynh/người giám hộ nếu học sinh dưới 16 tuổi).
            </span>
          </label>

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void handleEnableTutor()} disabled={!checkTerms || !checkGuardian}>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>Bật Gia sư AI</span>
            </Button>
            <Link
              to="/cong-thuc"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-base font-semibold text-[var(--text-primary)]"
            >
              Xem Sổ công thức (Offline)
            </Link>
          </div>
        </Card>
      ) : (
        <>
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-[var(--text-secondary)]">Chọn chương để AI bám sát công thức:</span>
              <button
                type="button"
                onClick={() => void handleDisableTutor()}
                className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-[var(--text-secondary)] underline hover:text-[var(--text-primary)]"
              >
                Tắt Gia sư AI
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CHAPTER_OPTIONS.map((opt) => {
                const active = opt.id === chapter;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChapter(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-bold ${
                      active
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                        : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </Card>

          {messages.length === 0 && (
            <Card className="space-y-3">
              <h2 className="text-base font-bold text-[var(--text-primary)]">Câu hỏi gợi ý nhanh ({currentChapter.label})</h2>
              <div className="flex flex-col gap-2">
                {currentChapter.starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void handleSend(s)}
                    className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2.5 text-left text-base text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Card>
          )}

          {messages.length > 0 && (
            <div className="space-y-3" aria-live="polite">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl border p-4 ${
                    msg.role === 'user'
                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)]'
                      : 'border-[var(--border)] bg-[var(--bg-card)]'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                    <span>{msg.role === 'user' ? 'Câu hỏi của em' : 'Gia sư AI · Vật lí 11'}</span>
                    {msg.role === 'model' && (
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold">
                        AI tạo · Kiểm chứng lại
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 text-base leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
                    <RichText text={msg.text} />
                  </div>
                </div>
              ))}
              {loading && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 text-base text-[var(--text-secondary)]">
                  Gia sư AI đang soạn lời giải từng bước...
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {fallbackFormulas.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-base font-bold text-[var(--text-primary)]">Tra cứu nhanh công thức liên quan (Offline)</h2>
              <div className="space-y-3">
                {fallbackFormulas.map((f) => (
                  <div key={f.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 space-y-1.5">
                    <div className="text-base font-bold text-[var(--text-primary)]">{f.title}</div>
                    <Formula latex={f.latex} block />
                    {f.trap && (
                      <p className="text-sm text-[var(--text-secondary)]">
                        <strong>Bẫy hay sai:</strong> <RichText text={f.trap} />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="space-y-3">
            <label htmlFor="ai-tutor-input" className="block text-sm font-bold text-[var(--text-secondary)]">
              Nhập câu hỏi Vật lí 11 (không nhập tên, SĐT hay thông tin cá nhân)
            </label>
            <textarea
              id="ai-tutor-input"
              rows={3}
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Ví dụ: Em hay nhầm cách tính khoảng cách vân sáng bậc 3 và vân tối thứ 2 cùng phía..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-base text-[var(--text-primary)] focus:border-[var(--accent-ch1)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--text-secondary)]">{input.length}/600 ký tự</span>
              <div className="flex flex-wrap gap-2">
                {messages.length > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setMessages([]);
                      setFallbackFormulas([]);
                      setErrorMsg(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Xóa hội thoại</span>
                  </Button>
                )}
                <Button onClick={() => void handleSend()} disabled={loading || input.trim().length < 2}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Gửi câu hỏi</span>
                </Button>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

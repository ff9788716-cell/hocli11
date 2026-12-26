import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, HelpCircle } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { RichText } from '@/components/RichText';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { setSetting, db } from '@/lib/db';

interface DiagItem {
  id: string;
  moduleId: string;
  moduleTitle: string;
  prompt: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correct: 'A' | 'B' | 'C' | 'D';
}

const DIAG_ITEMS: DiagItem[] = [
  { id: 'd1', moduleId: 'c0-b01', moduleTitle: '0.1 Đổi đơn vị', prompt: 'Đổi $45\\,\\text{cm}$ sang $\\text{m}$:', options: [{ key: 'A', text: '$0{,}45\\,\\text{m}$' }, { key: 'B', text: '$4{,}5\\,\\text{m}$' }, { key: 'C', text: '$0{,}045\\,\\text{m}$' }, { key: 'D', text: '$4500\\,\\text{m}$' }], correct: 'A' },
  { id: 'd2', moduleId: 'c0-b01', moduleTitle: '0.1 Đổi đơn vị', prompt: 'Đổi $250\\,\\text{g}$ sang $\\text{kg}$:', options: [{ key: 'A', text: '$2{,}5\\,\\text{kg}$' }, { key: 'B', text: '$0{,}25\\,\\text{kg}$' }, { key: 'C', text: '$0{,}025\\,\\text{kg}$' }, { key: 'D', text: '$25\\,\\text{kg}$' }], correct: 'B' },
  { id: 'd3', moduleId: 'c0-b01', moduleTitle: '0.1 Đổi đơn vị', prompt: 'Đổi $600\\,\\text{nm}$ sang $\\mu\\text{m}$:', options: [{ key: 'A', text: '$6\\,\\mu\\text{m}$' }, { key: 'B', text: '$0{,}06\\,\\mu\\text{m}$' }, { key: 'C', text: '$0{,}6\\,\\mu\\text{m}$' }, { key: 'D', text: '$60\\,\\mu\\text{m}$' }], correct: 'C' },
  { id: 'd4', moduleId: 'c0-b02', moduleTitle: '0.2 Biến đổi công thức', prompt: 'Từ $v = \\lambda \\cdot f$, rút ra $f$:', options: [{ key: 'A', text: '$f = v/\\lambda$' }, { key: 'B', text: '$f = \\lambda/v$' }, { key: 'C', text: '$f = v\\lambda$' }, { key: 'D', text: '$f = v - \\lambda$' }], correct: 'A' },
  { id: 'd5', moduleId: 'c0-b02', moduleTitle: '0.2 Biến đổi công thức', prompt: 'Từ $W = \\frac{1}{2}kA^2$, tăng $A$ gấp đôi thì $W$ tăng mấy lần?', options: [{ key: 'A', text: '2 lần' }, { key: 'B', text: '4 lần' }, { key: 'C', text: 'Không đổi' }, { key: 'D', text: '8 lần' }], correct: 'B' },
  { id: 'd6', moduleId: 'c0-b03', moduleTitle: '0.3 Lượng giác cơ bản', prompt: 'Góc $\\pi\\,\\text{rad}$ tương ứng bao nhiêu độ?', options: [{ key: 'A', text: '$90^\\circ$' }, { key: 'B', text: '$180^\\circ$' }, { key: 'C', text: '$360^\\circ$' }, { key: 'D', text: '$60^\\circ$' }], correct: 'B' },
  { id: 'd7', moduleId: 'c0-b03', moduleTitle: '0.3 Lượng giác cơ bản', prompt: 'Giá trị $\\cos(0)$ bằng:', options: [{ key: 'A', text: '$0$' }, { key: 'B', text: '$-1$' }, { key: 'C', text: '$1$' }, { key: 'D', text: '$0{,}5$' }], correct: 'C' },
  { id: 'd8', moduleId: 'c0-b04', moduleTitle: '0.4 Đọc đồ thị', prompt: 'Trên đồ thị $x-t$, khoảng cách giữa 2 đỉnh liên tiếp theo trục $t$ là:', options: [{ key: 'A', text: 'Biên độ $A$' }, { key: 'B', text: 'Chu kì $T$' }, { key: 'C', text: 'Tần số $f$' }, { key: 'D', text: 'Bước sóng $\\lambda$' }], correct: 'B' },
  { id: 'd9', moduleId: 'c0-b04', moduleTitle: '0.4 Đọc đồ thị', prompt: 'Điểm cao nhất trên trục $u$ của đồ thị $u-x$ cho biết:', options: [{ key: 'A', text: 'Biên độ $A$' }, { key: 'B', text: 'Bước sóng $\\lambda$' }, { key: 'C', text: 'Tốc độ $v$' }, { key: 'D', text: 'Tần số $f$' }], correct: 'A' },
  { id: 'd10', moduleId: 'c0-b05', moduleTitle: '0.5 Vectơ', prompt: 'Hai vectơ vuông góc có độ lớn $3$ và $4$ hợp lại có độ lớn:', options: [{ key: 'A', text: '$7$' }, { key: 'B', text: '$1$' }, { key: 'C', text: '$5$' }, { key: 'D', text: '$12$' }], correct: 'C' },
  { id: 'd11', moduleId: 'c0-b06', moduleTitle: '0.6 Cơ học lớp 10', prompt: 'Công thức động năng của vật khối lượng $m$, vận tốc $v$ là:', options: [{ key: 'A', text: '$mv$' }, { key: 'B', text: '$\\frac{1}{2}mv^2$' }, { key: 'C', text: '$mgh$' }, { key: 'D', text: '$ma$' }], correct: 'B' },
  { id: 'd12', moduleId: 'c0-b07', moduleTitle: '0.7 Điện cơ bản THCS', prompt: 'Mắc hai điện trở $R_1 = 4\\,\\Omega$ và $R_2 = 6\\,\\Omega$ nối tiếp, điện trở tương đương là:', options: [{ key: 'A', text: '$2{,}4\\,\\Omega$' }, { key: 'B', text: '$10\\,\\Omega$' }, { key: 'C', text: '$2\\,\\Omega$' }, { key: 'D', text: '$24\\,\\Omega$' }], correct: 'B' },
  { id: 'd13', moduleId: 'c0-b02', moduleTitle: '0.2 Biến đổi công thức', prompt: 'Từ $\\omega = \\frac{2\\pi}{T}$, rút ra biểu thức tính chu kì $T$:', options: [{ key: 'A', text: '$T = \\frac{2\\pi}{\\omega}$' }, { key: 'B', text: '$T = 2\\pi\\omega$' }, { key: 'C', text: '$T = \\frac{\\omega}{2\\pi}$' }, { key: 'D', text: '$T = \\frac{\\pi}{\\omega}$' }], correct: 'A' },
  { id: 'd14', moduleId: 'c0-b03', moduleTitle: '0.3 Lượng giác cơ bản', prompt: 'Khi bấm hàm lượng giác $\\cos(\\pi t)$ trên máy tính Casio, cần bật chế độ nào?', options: [{ key: 'A', text: 'DEG (độ)' }, { key: 'B', text: 'RAD (radian)' }, { key: 'C', text: 'GRAD' }, { key: 'D', text: 'STAT' }], correct: 'B' },
  { id: 'd15', moduleId: 'c0-b05', moduleTitle: '0.5 Vectơ', prompt: 'Hai vectơ ngược chiều có độ lớn $9$ và $5$ hợp lại có độ lớn:', options: [{ key: 'A', text: '$14$' }, { key: 'B', text: '$4$' }, { key: 'C', text: '$45$' }, { key: 'D', text: '$7$' }], correct: 'B' },
  { id: 'd16', moduleId: 'c0-b06', moduleTitle: '0.6 Cơ học lớp 10', prompt: 'Vật $m = 2\\,\\text{kg}$ chịu lực $F = 10\\,\\text{N}$ có gia tốc:', options: [{ key: 'A', text: '$5\\,\\text{m/s}^2$' }, { key: 'B', text: '$20\\,\\text{m/s}^2$' }, { key: 'C', text: '$8\\,\\text{m/s}^2$' }, { key: 'D', text: '$0{,}2\\,\\text{m/s}^2$' }], correct: 'A' },
  { id: 'd17', moduleId: 'c0-b07', moduleTitle: '0.7 Điện cơ bản THCS', prompt: 'Mắc hai điện trở $R_1 = R_2 = 8\\,\\Omega$ **song song**, điện trở tương đương là:', options: [{ key: 'A', text: '$16\\,\\Omega$' }, { key: 'B', text: '$4\\,\\Omega$' }, { key: 'C', text: '$8\\,\\Omega$' }, { key: 'D', text: '$2\\,\\Omega$' }], correct: 'B' },
  { id: 'd18', moduleId: 'c0-b07', moduleTitle: '0.7 Điện cơ bản THCS', prompt: 'Ampe kế dùng để đo cường độ dòng điện $I$ luôn được mắc:', options: [{ key: 'A', text: 'nối tiếp với đoạn mạch' }, { key: 'B', text: 'song song với đoạn mạch' }, { key: 'C', text: 'ngoài mạch' }, { key: 'D', text: 'cách ly khỏi nguồn' }], correct: 'A' },
];

export function DiagnosticPage() {
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'dont_know'>>({});
  const [done, setDone] = useState(false);

  const item = DIAG_ITEMS[idx];
  const ch0Modules = FULL_CURRICULUM.find((c) => c.id === 'ch0')?.lessons ?? [];

  const finishDiagnostic = async (finalResponses: typeof responses) => {
    const weakSet = new Set<string>();
    const moduleStats: Record<string, { ok: number; total: number }> = {};

    for (const q of DIAG_ITEMS) {
      if (!moduleStats[q.moduleId]) moduleStats[q.moduleId] = { ok: 0, total: 0 };
      moduleStats[q.moduleId].total += 1;
      const ans = finalResponses[q.id];
      if (ans === q.correct) moduleStats[q.moduleId].ok += 1;
      else weakSet.add(q.moduleId);
    }

    const payload = {
      completedAt: Date.now(),
      recommendedModules: Array.from(weakSet),
      moduleStats,
    };
    await setSetting(db, 'diagnosticResult', JSON.stringify(payload));
    setDone(true);
  };

  const handleAnswer = (val: 'A' | 'B' | 'C' | 'D' | 'dont_know') => {
    const next = { ...responses, [item.id]: val };
    setResponses(next);
    if (idx < DIAG_ITEMS.length - 1) {
      setIdx((i) => i + 1);
    } else {
      void finishDiagnostic(next);
    }
  };

  const handleSkipAll = async () => {
    await setSetting(
      db,
      'diagnosticResult',
      JSON.stringify({ skipped: true, completedAt: Date.now(), recommendedModules: [] }),
    );
    navigate('/hoc');
  };

  if (done) {
    const weakModules = ch0Modules.filter((m) =>
      DIAG_ITEMS.some((q) => q.moduleId === m.id && responses[q.id] !== q.correct),
    );
    const totalCorrect = DIAG_ITEMS.filter((q) => responses[q.id] === q.correct).length;

    return (
      <div className="space-y-4">
        <Card className="space-y-3 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--color-success)]" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Kết quả chẩn đoán gốc ({totalCorrect}/{DIAG_ITEMS.length} đúng)
          </h1>
          <p className="text-base text-[var(--text-secondary)]">
            {weakModules.length === 0
              ? 'Nền tảng Toán & Lý của em rất vững! Em có thể vào thẳng Chương 1 & 2.'
              : `App gợi ý em nên ôn nhanh ${weakModules.length} mô-đun Chặng 0 trước khi học sâu.`}
          </p>
        </Card>

        {weakModules.length > 0 && (
          <Card className="space-y-2.5">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Mô-đun Chặng 0 nên bù trước</h2>
            {weakModules.map((m) => (
              <Link
                key={m.id}
                to={`/hoc/ch0/${m.id}`}
                className="flex min-h-[52px] items-center justify-between rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] px-4 py-2.5 text-[var(--text-primary)]"
              >
                <span>
                  <strong className="block">{m.label}: {m.title}</strong>
                  <span className="text-sm text-[var(--text-secondary)]">{m.subtitle}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
              </Link>
            ))}
          </Card>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            to="/hoc"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-bold text-[var(--accent-ch1-ink)]"
          >
            Vào lộ trình cả năm
          </Link>
          <Link
            to="/luyen"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 text-base font-bold text-[var(--text-primary)]"
          >
            Luyện cụm 5 câu ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Trang chủ</span>
        </Link>
        <button
          type="button"
          onClick={() => void handleSkipAll()}
          className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-[var(--text-secondary)] underline"
        >
          Bỏ qua để làm sau
        </button>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-warn-soft)] px-2.5 py-1 text-sm font-bold text-[var(--color-warn)]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            {item.moduleTitle}
          </span>
          <span className="text-sm font-bold text-[var(--text-secondary)]">
            Câu {idx + 1}/{DIAG_ITEMS.length}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent-ch1)] transition-all"
            style={{ width: `${((idx + 1) / DIAG_ITEMS.length) * 100}%` }}
          />
        </div>

        <div className="text-lg font-medium text-[var(--text-primary)]">
          <RichText text={item.prompt} />
        </div>

        <div className="space-y-2">
          {item.options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleAnswer(opt.key)}
              className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-left text-base font-medium text-[var(--text-primary)] hover:border-[var(--accent-ch1)] hover:bg-[var(--accent-ch1-soft)]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-sm font-bold">
                {opt.key}
              </span>
              <span>
                <RichText text={opt.text} />
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
          <Button
            variant="secondary"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
          >
            Câu trước
          </Button>
          <Button variant="secondary" onClick={() => handleAnswer('dont_know')}>
            <HelpCircle className="h-5 w-5 text-[var(--color-warn)]" aria-hidden="true" />
            <span>Em chưa biết</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

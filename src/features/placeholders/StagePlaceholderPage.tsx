import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { Card } from '@/components/Card';
import { Formula } from '@/components/Formula';
import { NumberInput } from '@/components/NumberInput';
import { MOCK_DASHBOARD } from '@/lib/mock-dashboard';

type PlaceholderKind =
  | 'diagnostic'
  | 'learn'
  | 'lesson'
  | 'practice'
  | 'exam'
  | 'exam-session'
  | 'formulas'
  | 'flashcard'
  | 'custom-import';

const META: Record<PlaceholderKind, { title: string; stage: string; desc: string }> = {
  diagnostic: {
    title: 'Chẩn đoán đầu vào (18 câu)',
    stage: 'Giai đoạn 2–3',
    desc: 'Kiểm tra nhanh 6 mô-đun Toán–Lý nền, luôn có nút "Em chưa biết" và "Bỏ qua". Thanh điều hướng dưới đáy đã tự ẩn.',
  },
  learn: {
    title: 'Bản đồ lộ trình học',
    stage: 'Giai đoạn 3',
    desc: 'Toàn bộ Chặng 0, Chương 1 (Dao động) và Chương 2 (Sóng) đều mở tự do để em nhảy thẳng tới phần sắp thi.',
  },
  lesson: {
    title: 'Bài học 7 bước',
    stage: 'Giai đoạn 2–3',
    desc: 'Sẽ gồm: khởi động, hiện tượng/mô phỏng, thẻ lý thuyết, giải phẫu công thức, ví dụ mẫu từng dòng, điền 1 bước và luyện cụm 5 câu.',
  },
  practice: {
    title: 'Luyện tập cụm 5 câu',
    stage: 'Giai đoạn 2',
    desc: 'Hỗ trợ đủ 4 dạng bài chuẩn GDPT 2018, gợi ý 3 nấc, lời giải 4 bước linh hoạt, tag lỗi 1 chạm, Bookmark và Sticky Note.',
  },
  exam: {
    title: 'Thi thử 45 phút (2026–2027)',
    stage: 'Giai đoạn 5',
    desc: 'Hai đề chuẩn chính thức: Giữa kì I (100% Dao động) và Cuối kì I (100% Sóng). Chấm Đúng/Sai bậc thang (0,1 / 0,25 / 0,5 / 1,0).',
  },
  'exam-session': {
    title: 'Phòng thi thử (đã ẩn trợ giúp)',
    stage: 'Giai đoạn 5',
    desc: 'Đang kiểm chứng quy tắc phòng thi: Bottom Nav, nút Sổ tay công thức và mọi công cụ trợ giúp đều đã ẩn hoàn toàn.',
  },
  formulas: {
    title: 'Sổ tay công thức & Đổi đơn vị',
    stage: 'Giai đoạn 3',
    desc: 'Dùng chung dữ liệu formulas.ts với Flashcard 3D. Bọc cuộn ngang để công thức KaTeX dài không tràn khung 360px.',
  },
  flashcard: {
    title: 'Flashcard công thức 3D',
    stage: 'Giai đoạn 3',
    desc: 'Lật thẻ 3D mượt mà với 3 mức tự đánh giá: Chưa nhớ / Tạm nhớ / Đã thuộc.',
  },
  'custom-import': {
    title: 'Đề cương của tôi (Nhập JSON)',
    stage: 'Giai đoạn 5',
    desc: 'Kèm nút sao chép prompt chuẩn hóa, kiểm tra Zod, dò lỗi LaTeX thiếu \\\\, chống trùng id và màn xem trước.',
  },
};

export function StagePlaceholderPage({ kind }: { kind: PlaceholderKind }) {
  const params = useParams();
  const info = META[kind];
  const [sampleNum, setSampleNum] = useState('0,5');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link
          to={kind === 'exam-session' ? '/thi' : '/'}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-base font-semibold text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Quay lại</span>
        </Link>
        <span className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-sm font-semibold text-[var(--text-secondary)]">
          Khung {info.stage}
        </span>
      </div>

      <Card className="space-y-3">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{info.title}</h1>
        <p className="text-base text-[var(--text-secondary)]">{info.desc}</p>
        {(params.chapterId || params.lessonId || params.sessionId) && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Đang xem route:{' '}
              <strong>
                {params.sessionId
                  ? `/thi/${params.sessionId}`
                  : `/hoc/${params.chapterId}/${params.lessonId}`}
              </strong>
            </span>
          </div>
        )}
      </Card>

      {/* Interactive component previews for Stage 1 verification */}
      {kind === 'practice' && (
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Kiểm tra nhanh ô nhập số cho điện thoại (iPhone)
          </h2>
          <NumberInput
            id="preview-short-answer"
            label="Đáp số mẫu (hỗ trợ nút ±, dấu phẩy và ×10ⁿ)"
            value={sampleNum}
            onChange={setSampleNum}
            unit="m"
            helperText={`Giá trị hiện đang nhập: "${sampleNum || '(trống)'}"`}
          />
        </Card>
      )}

      {kind === 'formulas' && (
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Kiểm tra cuộn ngang KaTeX trên màn hình 360px
          </h2>
          {MOCK_DASHBOARD.quickFormulas.map((f) => (
            <div key={f.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
              <div className="text-base font-semibold">{f.label}</div>
              <Formula latex={f.latex} block />
            </div>
          ))}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
            <div className="text-base font-semibold">Công thức dài thử cuộn ngang</div>
            <Formula
              block
              latex={'W = W_{\\text{đ}} + W_t = \\frac{1}{2}mv^2 + \\frac{1}{2}m\\omega^2 x^2 = \\frac{1}{2}m\\omega^2 A^2 = \\frac{1}{2}kA^2'}
            />
          </div>
        </Card>
      )}

      {kind === 'exam' && (
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Kiểm tra chế độ phòng thi</h2>
          <Link
            to="/thi/demo"
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
          >
            Vào thử phòng thi (ẩn Bottom Nav &amp; Sổ CT)
          </Link>
        </Card>
      )}

      {kind === 'learn' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {MOCK_DASHBOARD.chapters.map((ch) => (
            <Link
              key={ch.id}
              to={ch.nextLessonPath}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 hover:bg-[var(--bg-subtle)]"
            >
              <span
                className="inline-block rounded-lg px-2.5 py-0.5 text-sm font-bold"
                style={{ backgroundColor: ch.softBgVar, color: ch.accentVar }}
              >
                {ch.shortLabel}
              </span>
              <h2 className="mt-2 text-lg font-bold">{ch.title}</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{ch.subtitle}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

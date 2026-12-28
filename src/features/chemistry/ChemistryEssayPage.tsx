import { useState } from 'react';
import { ChevronDown, Eye, EyeOff } from 'lucide-react';
import { Card } from '@/components/Card';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import {
  HOA11_CHAINS,
  HOA11_EQUATION_GROUPS,
  HOA11_ESSAY_SOLUTIONS,
} from '@/subjects/hoa11/data/chemistry';

export function ChemistryEssayPage() {
  const [selectedStep, setSelectedStep] = useState<Record<string, number | null>>({});
  const [hideProducts, setHideProducts] = useState(false);
  const [revealedEq, setRevealedEq] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({
    'cau-3': true,
    'cau-4': true,
    'cau-5': true,
  });

  const toggleProduct = (key: string) => {
    setRevealedEq((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Phần B · Tự luận &amp; Phương trình phản ứng
        </h1>
        <p className="text-[15px] text-[var(--text-secondary)]">
          2 chuỗi phản ứng tương tác, 24 phương trình HNO<sub>3</sub> / H<sub>2</sub>SO<sub>4</sub> (có chế độ che sản phẩm) và lời giải chi tiết Câu 3–5.
        </p>
      </div>

      <Card className="space-y-5">
        <div className="space-y-1">
          <span className="inline-block rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
            Câu 1
          </span>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Hoàn thành sơ đồ chuỗi phản ứng (bấm từng mũi tên để xem phương trình)
          </h2>
        </div>

        <div className="space-y-4">
          {HOA11_CHAINS.map((chain) => {
            const activeIdx = selectedStep[chain.id] ?? null;
            return (
              <div
                key={chain.id}
                className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-ch1)]">
                  {chain.title}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
                  {chain.nodes.map((node, i) => (
                    <span key={node} className="inline-flex items-center gap-1.5">
                      <span className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[var(--text-primary)]">
                        <ChemText text={node} />
                      </span>
                      {i < chain.eqs.length && (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedStep((prev) => ({ ...prev, [chain.id]: i }))
                          }
                          aria-pressed={activeIdx === i}
                          className={`min-h-[44px] min-w-[44px] rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                            activeIdx === i
                              ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                              : 'border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
                          }`}
                        >
                          ({i + 1})→
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-sm leading-relaxed text-[var(--text-primary)]">
                  {activeIdx === null ? (
                    <span className="text-[var(--text-secondary)]">
                      Chọn một mũi tên từ (1) đến ({chain.eqs.length}) để xem phương trình cân bằng và điều kiện.
                    </span>
                  ) : (
                    <>
                      <strong>Phương trình: </strong>
                      <ChemText text={chain.eqs[activeIdx]} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-block rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
              Câu 2 · Câu 6 · Câu 7
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Tổng hợp phương trình <ChemText text="HNO<sub>3</sub> & H<sub>2</sub>SO<sub>4</sub>" />
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setHideProducts((v) => !v);
              setRevealedEq({});
            }}
            aria-pressed={hideProducts}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              hideProducts
                ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            {hideProducts ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{hideProducts ? 'Đang che sản phẩm' : 'Che sản phẩm để tự luyện viết'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {HOA11_EQUATION_GROUPS.map((group) => (
            <div
              key={group.id}
              className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4"
            >
              <h3 className="text-sm font-semibold text-[var(--accent-ch1)]">
                <ChemText text={group.title} />
              </h3>
              <div className="space-y-1.5 text-sm">
                {group.eqs.map(([reactants, products], idx) => {
                  const key = `${group.id}-${idx}`;
                  const visible = !hideProducts || revealedEq[key];
                  return (
                    <div
                      key={key}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2"
                    >
                      <span className="leading-snug text-[var(--text-primary)]">
                        <strong className="font-semibold">
                          <ChemText text={reactants} />
                        </strong>{' '}
                        {visible ? (
                          <span className="font-semibold text-[var(--color-success)]">
                            <ChemText text={products} />
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--text-secondary)]">[Đã ẩn]</span>
                        )}
                      </span>
                      {hideProducts && (
                        <button
                          type="button"
                          onClick={() => toggleProduct(key)}
                          className="min-h-[44px] rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
                        >
                          {revealedEq[key] ? 'Ẩn SP' : 'Xem SP'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-4">
        {HOA11_ESSAY_SOLUTIONS.map((sol) => {
          const open = !!openSolutions[sol.id];
          return (
            <Card key={sol.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-[var(--color-success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-success)]">
                  <ChemText text={sol.badge} />
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSolutions((prev) => ({ ...prev, [sol.id]: !prev[sol.id] }))
                  }
                  aria-expanded={open}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <span>{open ? 'Ẩn lời giải' : 'Xem lời giải'}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
              <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                <ChemText text={sol.prompt} />
              </p>
              {open && (
                <div className="space-y-2 rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-soft)] p-4 text-sm leading-relaxed text-[var(--text-primary)]">
                  {sol.steps.map((step, i) => (
                    <p key={i}>
                      <ChemText text={step} />
                    </p>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

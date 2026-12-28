import { useState } from 'react';
import { ChevronDown, Eye, EyeOff, Lightbulb } from 'lucide-react';
import { Card } from '@/components/Card';
import { ChemEssayPad } from '@/subjects/hoa11/components/ChemEssayPad';
import { ChemText } from '@/subjects/hoa11/components/ChemText';
import {
  HOA11_CHAINS,
  HOA11_EQUATION_GROUPS,
  HOA11_ESSAY_SOLUTIONS,
} from '@/subjects/hoa11/data/chemistry';
import { getChemChainHint, getChemEssayHint } from '@/subjects/hoa11/data/hints';
import { useChemDrafts } from '@/subjects/hoa11/store';

const QUICK_EQ_TOKENS = ['→', '↑', '↓', '₂', '₃', '₄', 'H₂O', 'CO₂', 'NO₂', 'SO₂', 'NO', 'BaSO₄', '(NO₃)₂', 'SO₄'];

export function ChemistryEssayPage() {
  const { drafts, setDraft } = useChemDrafts();
  const [selectedStep, setSelectedStep] = useState<Record<string, number | null>>({});
  const [chainHintOpen, setChainHintOpen] = useState<Record<string, boolean>>({});
  const [chainAnswerOpen, setChainAnswerOpen] = useState<Record<string, boolean>>({});
  const [hideProducts, setHideProducts] = useState(false);
  const [revealedEq, setRevealedEq] = useState<Record<string, boolean>>({});
  const [activeEqDraft, setActiveEqDraft] = useState<string | null>(null);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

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
          Tự gõ bài làm và phương trình bằng bảng ký hiệu Hóa học (tự động lưu nháp trên máy), có nút <strong>Gợi ý</strong> trước khi xem lời giải mẫu.
        </p>
      </div>

      {/* Câu 1: Chuỗi phản ứng */}
      <Card className="space-y-5">
        <div className="space-y-1">
          <span className="inline-block rounded-md bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ch1)]">
            Câu 1
          </span>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Hoàn thành sơ đồ chuỗi phản ứng (bấm từng mũi tên để tự viết phương trình)
          </h2>
        </div>

        <div className="space-y-4">
          {HOA11_CHAINS.map((chain) => {
            const activeIdx = selectedStep[chain.id] ?? 0;
            const stepKey = `${chain.id}-${activeIdx}`;
            const showHint = !!chainHintOpen[stepKey];
            const showAnswer = !!chainAnswerOpen[stepKey];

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

                <ChemEssayPad
                  id={`draft-${stepKey}`}
                  label={`Tự viết phương trình bước (${activeIdx + 1})`}
                  placeholder={`Ví dụ: ${chain.nodes[activeIdx].replace(/<[^>]+>/g, '')} + ... → ...`}
                  rows={2}
                  value={drafts[stepKey] ?? ''}
                  onChange={(val) => setDraft(stepKey, val)}
                  defaultOpenToolbar={false}
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setChainHintOpen((prev) => ({ ...prev, [stepKey]: !prev[stepKey] }))
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 text-xs font-semibold text-[var(--color-warn)]"
                  >
                    <Lightbulb className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{showHint ? 'Ẩn gợi ý' : 'Gợi ý bước này'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setChainAnswerOpen((prev) => ({ ...prev, [stepKey]: !prev[stepKey] }))
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {showAnswer ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>{showAnswer ? 'Ẩn đáp án' : 'Đối chiếu đáp án'}</span>
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] p-3 text-xs leading-relaxed text-[var(--color-warn)]">
                    <strong>Gợi ý ({activeIdx + 1}): </strong>
                    {getChemChainHint(chain.id, activeIdx)}
                  </div>
                )}

                {showAnswer && (
                  <div className="rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-soft)] p-3 text-sm leading-relaxed text-[var(--color-success)]">
                    <strong>Đáp án cân bằng: </strong>
                    <ChemText text={chain.eqs[activeIdx]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Câu 2, 6, 7: Phương trình HNO3 & H2SO4 */}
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
              setActiveEqDraft(null);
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
            <span>{hideProducts ? 'Đang che sản phẩm' : 'Che sản phẩm để tự viết'}</span>
          </button>
        </div>

        {hideProducts && (
          <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2">
            <span className="mr-1 self-center text-[11px] font-semibold text-[var(--text-secondary)]">
              Chèn nhanh:
            </span>
            {QUICK_EQ_TOKENS.map((tok) => (
              <button
                key={tok}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  if (!activeEqDraft) return;
                  setDraft(activeEqDraft, `${drafts[activeEqDraft] ?? ''}${tok}`);
                }}
                className="min-h-[32px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-ch1)]"
              >
                {tok}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {HOA11_EQUATION_GROUPS.map((group) => (
            <div
              key={group.id}
              className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4"
            >
              <h3 className="text-sm font-semibold text-[var(--accent-ch1)]">
                <ChemText text={group.title} />
              </h3>
              <div className="space-y-2 text-sm">
                {group.eqs.map(([reactants, products], idx) => {
                  const key = `${group.id}-${idx}`;
                  const draftKey = `eq-${key}`;
                  const visible = !hideProducts || revealedEq[key];
                  return (
                    <div
                      key={key}
                      className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="leading-snug text-[var(--text-primary)]">
                          <strong className="font-semibold">
                            <ChemText text={reactants} />
                          </strong>{' '}
                          {visible ? (
                            <span className="font-semibold text-[var(--color-success)]">
                              <ChemText text={products} />
                            </span>
                          ) : (
                            <span className="text-xs text-[var(--text-secondary)]">...</span>
                          )}
                        </span>
                        {hideProducts && (
                          <button
                            type="button"
                            onClick={() => toggleProduct(key)}
                            className="min-h-[36px] rounded-lg border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-2.5 text-xs font-semibold text-[var(--color-warn)]"
                          >
                            {revealedEq[key] ? 'Ẩn SP' : 'Xem SP'}
                          </button>
                        )}
                      </div>
                      {hideProducts && (
                        <input
                          type="text"
                          value={drafts[draftKey] ?? ''}
                          onFocus={() => setActiveEqDraft(draftKey)}
                          onChange={(e) => setDraft(draftKey, e.target.value)}
                          placeholder="Tự gõ sản phẩm cân bằng..."
                          aria-label={`Sản phẩm của ${reactants.replace(/<[^>]+>/g, '')}`}
                          className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg-page)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Câu 3, 4, 5: Tự luận bài toán có ô ghi bài, ký hiệu, gợi ý & đối chiếu lời giải */}
      <div className="space-y-4">
        {HOA11_ESSAY_SOLUTIONS.map((sol) => {
          const hintOpen = !!openHints[sol.id];
          const open = !!openSolutions[sol.id];
          return (
            <Card key={sol.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-[var(--color-success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-success)]">
                  <ChemText text={sol.badge} />
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenHints((prev) => ({ ...prev, [sol.id]: !prev[sol.id] }))
                    }
                    aria-expanded={hintOpen}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] px-3 text-xs font-semibold text-[var(--color-warn)]"
                  >
                    <Lightbulb className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{hintOpen ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
                  </button>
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
              </div>

              <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                <ChemText text={sol.prompt} />
              </p>

              {hintOpen && (
                <div className="rounded-xl border border-[var(--color-warn-border)] bg-[var(--color-warn-soft)] p-3 text-xs leading-relaxed text-[var(--color-warn)]">
                  <strong>Gợi ý bước đầu: </strong>
                  {getChemEssayHint(sol.id)}
                </div>
              )}

              <ChemEssayPad
                id={`essay-${sol.id}`}
                label="Bài làm tự luận của bạn (tự lưu nháp)"
                placeholder="Tự trình bày từng bước giải, phương trình và đơn vị tại đây trước khi mở lời giải..."
                rows={4}
                value={drafts[sol.id] ?? ''}
                onChange={(val) => setDraft(sol.id, val)}
              />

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

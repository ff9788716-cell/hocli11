import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Layers, Search } from 'lucide-react';
import { Card } from '@/components/Card';
import { Casio580Calculator } from '@/components/Casio580Calculator';
import { Formula } from '@/components/Formula';
import { UnitConverterMini } from '@/components/UnitConverterMini';
import { TOPIC_LABELS } from '@/content/curriculum';
import { FORMULAS, normalizeViText } from '@/content/formulas';
import type { ChapterId } from '@/content/schemas';
import { UNIT_CATEGORIES } from '@/lib/unit-converter';

const CHAPTER_FILTERS: { id: 'all' | ChapterId; label: string }[] = [
  { id: 'all', label: `Tất cả (${FORMULAS.length})` },
  { id: 'ch1', label: 'Ch.1 Dao động' },
  { id: 'ch2', label: 'Ch.2 Sóng' },
  { id: 'ch3', label: 'Ch.3 Điện trường' },
  { id: 'ch4', label: 'Ch.4 Dòng điện' },
];

export function FormulasPage() {
  const [tab, setTab] = useState<'formulas' | 'converter' | 'casio'>('formulas');
  const [chapter, setChapter] = useState<'all' | ChapterId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeViText(query.trim());
    return FORMULAS.filter((f) => {
      if (chapter !== 'all' && f.chapter !== chapter) return false;
      if (!q) return true;
      const haystack = normalizeViText(
        `${f.title} ${TOPIC_LABELS[f.topicId] ?? ''} ${f.topicId} ${f.condition ?? ''} ${f.trap ?? ''} ${f.symbols.map((s) => s.meaning).join(' ')}`,
      );
      return haystack.includes(q);
    });
  }, [chapter, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Sổ công thức · Đổi đơn vị · Casio 580
          </h1>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            Đủ <strong>{FORMULAS.length} công thức</strong> sắp xếp đúng thứ tự SGK,{' '}
            <strong>{UNIT_CATEGORIES.length} nhóm đổi đơn vị tự chọn</strong> và máy tính Casio fx-580VN X.
          </p>
        </div>
        <Link
          to="/flashcard"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-ch1)] px-4 text-base font-semibold text-[var(--accent-ch1-ink)]"
        >
          <Layers className="h-5 w-5" aria-hidden="true" />
          <span>Học Flashcard 3D</span>
        </Link>
      </div>

      {/* 3 Mode tabs */}
      <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Chọn công cụ">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'formulas'}
          onClick={() => setTab('formulas')}
          className={`min-h-[48px] rounded-xl border px-1.5 text-sm font-bold ${
            tab === 'formulas'
              ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          Công thức ({FORMULAS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'converter'}
          onClick={() => setTab('converter')}
          className={`min-h-[48px] rounded-xl border px-1.5 text-sm font-bold ${
            tab === 'converter'
              ? 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]'
              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          Đổi đơn vị ({UNIT_CATEGORIES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'casio'}
          onClick={() => setTab('casio')}
          className={`min-h-[48px] rounded-xl border px-1.5 text-sm font-bold ${
            tab === 'casio'
              ? 'border-[var(--color-warn)] bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
              : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          Casio 580
        </button>
      </div>

      {tab === 'converter' ? (
        <Card>
          <UnitConverterMini />
        </Card>
      ) : tab === 'casio' ? (
        <Card className="p-2.5 sm:p-4">
          <Casio580Calculator />
        </Card>
      ) : (
        <>
          <Card className="space-y-3 p-3.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <label htmlFor="formula-search" className="sr-only">Tìm công thức</label>
              <input
                id="formula-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh (VD: Young, lực kéo về, chu kì, Coulomb, sóng dừng...)"
                className="min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-10 pr-3 text-base text-[var(--text-primary)]"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo chương">
              {CHAPTER_FILTERS.map((cf) => {
                const active = chapter === cf.id;
                return (
                  <button
                    key={cf.id}
                    type="button"
                    onClick={() => setChapter(cf.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold ${
                      active
                        ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                    }`}
                  >
                    {cf.label}
                  </button>
                );
              })}
            </div>
          </Card>

          {filtered.length === 0 ? (
            <Card className="text-center">
              <p className="text-lg font-bold">Không tìm thấy công thức phù hợp</p>
              <p className="mt-1 text-base text-[var(--text-secondary)]">
                Thử từ khóa khác hoặc chọn &quot;Tất cả ({FORMULAS.length})&quot;.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card key={item.id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--accent-ch1)]">
                        {item.chapter.toUpperCase()} · {TOPIC_LABELS[item.topicId] ?? item.topicId}
                      </div>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">{item.title}</h2>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
                    <Formula latex={item.latex} block />
                    {item.derived && item.derived.length > 0 && (
                      <div className="mt-2.5 space-y-1.5 border-t border-[var(--border)] pt-2.5">
                        <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                          Công thức biến đổi / rút nhanh:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {item.derived.map((d, idx) => (
                            <span
                              key={idx}
                              className="max-w-full overflow-x-auto rounded-lg border border-[var(--border)]/60 bg-[var(--bg-subtle)] px-2.5 py-1 text-sm"
                            >
                              <Formula latex={d} />
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Symbol table */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                          <th className="py-1.5 pr-2 font-semibold">Ký hiệu</th>
                          <th className="py-1.5 pr-2 font-semibold">Ý nghĩa</th>
                          <th className="py-1.5 font-semibold">Đơn vị SI</th>
                        </tr>
                      </thead>
                      <tbody>
                        {item.symbols.map((s, idx) => (
                          <tr key={idx} className="border-b border-[var(--border)]/60">
                            <td className="py-1.5 pr-2 font-semibold"><Formula latex={s.symbol} /></td>
                            <td className="py-1.5 pr-2 text-[var(--text-primary)]">{s.meaning}</td>
                            <td className="py-1.5 text-[var(--text-secondary)]">{s.unitSI}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {item.condition && (
                    <p className="text-sm text-[var(--text-secondary)]">
                      <strong>Điều kiện / Ghi nhớ:</strong> {item.condition}
                    </p>
                  )}

                  {item.trap && (
                    <div className="flex items-start gap-2 rounded-xl border border-[var(--color-warn)] bg-[var(--color-warn-soft)] p-2.5 text-sm text-[var(--text-primary)]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warn)]" aria-hidden="true" />
                      <span><strong>Bẫy hay sai:</strong> {item.trap}</span>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

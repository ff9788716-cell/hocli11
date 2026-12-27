import { useMemo, useState } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { NumberInput } from './NumberInput';
import { normalizeViText } from '@/content/formulas';
import { UNIT_PAIRS, convertUnitValue, type UnitGroup } from '@/lib/unit-converter';

interface UnitConverterMiniProps {
  defaultPairId?: string;
}

const GROUPS: { id: UnitGroup; label: string; activeClass: string }[] = [
  {
    id: 'co-do-dai',
    label: 'Cơ & Độ dài',
    activeClass: 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]',
  },
  {
    id: 'song-nang-luong',
    label: 'Sóng & NL',
    activeClass: 'border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] text-[var(--accent-ch2)]',
  },
  {
    id: 'dien-hoc',
    label: 'Điện học',
    activeClass: 'border-[var(--accent-ch3)] bg-[var(--accent-ch3-soft)] text-[var(--accent-ch3)]',
  },
];

export function UnitConverterMini({ defaultPairId = 'cm-m' }: UnitConverterMiniProps) {
  const [group, setGroup] = useState<UnitGroup>('co-do-dai');
  const [pairId, setPairId] = useState(defaultPairId);
  const [reversed, setReversed] = useState(false);
  const [rawValue, setRawValue] = useState('40');
  const [filterQuery, setFilterQuery] = useState('');

  const pairs = useMemo(() => {
    const q = normalizeViText(filterQuery.trim());
    if (q) {
      return UNIT_PAIRS.filter((p) =>
        normalizeViText(`${p.from} ${p.to} ${p.hint} ${p.id}`).includes(q),
      );
    }
    return UNIT_PAIRS.filter((p) => p.group === group);
  }, [group, filterQuery]);

  const activePair = UNIT_PAIRS.find((p) => p.id === pairId) ?? pairs[0] ?? UNIT_PAIRS[0];
  const result = convertUnitValue(rawValue, activePair.id, reversed);

  const switchGroup = (next: UnitGroup) => {
    setGroup(next);
    setFilterQuery('');
    const first = UNIT_PAIRS.find((p) => p.group === next);
    if (first) {
      setPairId(first.id);
      setReversed(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Quick search across all 40 pairs */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          placeholder={`Tìm nhanh trong ${UNIT_PAIRS.length} cặp (VD: km/h, rad, eV, Ω, μF...)`}
          aria-label="Tìm cặp đơn vị"
          className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
        />
      </div>

      {/* 3 Group toggle tabs */}
      {!filterQuery.trim() && (
        <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Nhóm đơn vị">
          {GROUPS.map((g) => {
            const active = group === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchGroup(g.id)}
                className={`min-h-[44px] rounded-xl border px-1.5 text-sm font-bold ${
                  active
                    ? g.activeClass
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Pair selector grid */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3" role="group" aria-label="Chọn cặp đơn vị">
        {pairs.length === 0 ? (
          <p className="col-span-full py-2 text-center text-sm text-[var(--text-secondary)]">
            Không tìm thấy cặp đơn vị khớp "{filterQuery}".
          </p>
        ) : (
          pairs.map((p) => {
            const active = p.id === activePair.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPairId(p.id);
                  setReversed(false);
                }}
                aria-pressed={active}
                className={`min-h-[44px] rounded-xl border px-2 text-sm font-semibold ${
                  active
                    ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {p.from} ↔ {p.to}
              </button>
            );
          })
        )}
      </div>

      {/* Input + reverse */}
      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[var(--text-secondary)]">
            Đang đổi: <strong className="text-[var(--text-primary)]">{result.fromUnit} → {result.toUnit}</strong>
          </span>
          <button
            type="button"
            onClick={() => setReversed((r) => !r)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Đảo chiều</span>
          </button>
        </div>

        <NumberInput
          id="unit-converter-input"
          label="Nhập số cần đổi"
          value={rawValue}
          onChange={setRawValue}
          unit={result.fromUnit}
          placeholder="VD: 40 hoặc 0,5"
        />

        <div
          aria-live="polite"
          className="rounded-xl border border-[var(--accent-ch2)] bg-[var(--accent-ch2-soft)] p-3"
        >
          <div className="text-sm font-medium text-[var(--text-secondary)]">{result.formulaLine}</div>
          <div className="mt-0.5 break-all text-2xl font-bold text-[var(--accent-ch2)]">
            {result.outputLine}
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{activePair.hint}</p>
        </div>
      </div>
    </div>
  );
}

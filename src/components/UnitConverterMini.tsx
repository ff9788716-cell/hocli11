import { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, Search } from 'lucide-react';
import { NumberInput } from './NumberInput';
import { normalizeViText } from '@/content/formulas';
import {
  UNIT_CATEGORIES,
  convertFlexibleUnit,
  convertToAllInCategory,
} from '@/lib/unit-converter';

interface QuickPreset {
  label: string;
  catId: string;
  from: string;
  to: string;
  sample: string;
}

const QUICK_PRESETS: QuickPreset[] = [
  { label: 'cm → m', catId: 'length', from: 'cm', to: 'm', sample: '40' },
  { label: 'nm → μm', catId: 'length', from: 'nm', to: 'um', sample: '600' },
  { label: 'km/h → m/s', catId: 'speed', from: 'kmh', to: 'ms', sample: '36' },
  { label: 'độ → rad', catId: 'angle', from: 'deg', to: 'rad', sample: '180' },
  { label: 'μF → F', catId: 'capacitance', from: 'uf', to: 'f', sample: '47' },
  { label: 'kWh → J', catId: 'energy', from: 'kwh', to: 'j', sample: '1' },
];

export function UnitConverterMini() {
  const [categoryId, setCategoryId] = useState('length');
  const [fromUnitId, setFromUnitId] = useState('cm');
  const [toUnitId, setToUnitId] = useState('m');
  const [rawValue, setRawValue] = useState('40');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const activeCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0],
    [categoryId],
  );

  const searchMatches = useMemo(() => {
    const q = normalizeViText(searchQuery.trim());
    if (!q) return [];
    const hits: {
      catId: string;
      catName: string;
      unitId: string;
      symbol: string;
      label: string;
      score: number;
    }[] = [];
    for (const cat of UNIT_CATEGORIES) {
      const catNameNorm = normalizeViText(cat.name);
      const catHintNorm = normalizeViText(cat.hint);
      const catNameHit = catNameNorm.includes(q);
      const catHintHit = catHintNorm.includes(q);
      for (const u of cat.units) {
        const symNorm = normalizeViText(u.symbol);
        const idNorm = normalizeViText(u.id);
        const labelNorm = normalizeViText(u.label);
        let score = 0;
        if (symNorm === q || idNorm === q) score = 100;
        else if (symNorm.includes(q) || idNorm.includes(q)) score = 80;
        else if (labelNorm.includes(q)) score = 60;
        else if (catNameHit) score = 20;
        else if (catHintHit) score = 10;
        if (score > 0) {
          hits.push({ catId: cat.id, catName: cat.name, unitId: u.id, symbol: u.symbol, label: u.label, score });
        }
      }
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 8);
  }, [searchQuery]);

  const result = convertFlexibleUnit(rawValue, activeCategory.id, fromUnitId, toUnitId);
  const allOthers = useMemo(
    () => convertToAllInCategory(rawValue, activeCategory.id, fromUnitId),
    [rawValue, activeCategory.id, fromUnitId],
  );

  const selectCategory = (nextCatId: string, preferredFrom?: string, preferredTo?: string) => {
    const cat = UNIT_CATEGORIES.find((c) => c.id === nextCatId);
    if (!cat) return;
    setCategoryId(cat.id);
    const nextFrom = preferredFrom ?? cat.defaultFrom;
    const nextTo =
      preferredTo ??
      (cat.defaultTo !== nextFrom
        ? cat.defaultTo
        : (cat.units.find((u) => u.id !== nextFrom)?.id ?? nextFrom));
    setFromUnitId(nextFrom);
    setToUnitId(nextTo);
  };

  const handleSwap = () => {
    setFromUnitId(toUnitId);
    setToUnitId(fromUnitId);
  };

  const handleCopy = async () => {
    if (!result.ok) return;
    try {
      await navigator.clipboard.writeText(result.outputLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-3">
      {/* Quick 1-tap presets */}
      <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Lối tắt đổi đơn vị hay gặp">
        {QUICK_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              selectCategory(p.catId, p.from, p.to);
              setRawValue(p.sample);
              setSearchQuery('');
            }}
            className="min-h-[44px] shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ch1)]"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Quick search across 17 categories & 90+ units */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm nhanh đơn vị hoặc đại lượng (VD: km/h, eV, °F, Å, Ω, lít...)"
          aria-label="Tìm nhanh đơn vị"
          className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
        />
      </div>

      {searchMatches.length > 0 && (
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-2">
          {searchMatches.map((m) => (
            <button
              key={`${m.catId}-${m.unitId}`}
              type="button"
              onClick={() => {
                selectCategory(m.catId, m.unitId);
                setSearchQuery('');
              }}
              className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-xs font-bold text-[var(--text-primary)]"
            >
              {m.symbol} · <span className="font-normal text-[var(--text-secondary)]">{m.catName}</span>
            </button>
          ))}
        </div>
      )}

      {/* Category dropdown (17 categories) */}
      <label className="block text-sm font-bold text-[var(--text-secondary)]">
        1. Chọn đại lượng ({UNIT_CATEGORIES.length} nhóm · tự chọn mọi đơn vị)
        <select
          aria-label="Chọn đại lượng cần đổi đơn vị"
          value={activeCategory.id}
          onChange={(e) => selectCategory(e.target.value)}
          className="mt-1 min-h-[46px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] px-3 text-base font-semibold text-[var(--text-primary)]"
        >
          {UNIT_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name} ({cat.units.length} đơn vị)
            </option>
          ))}
        </select>
      </label>

      {/* Free-pick From <-> To unit selectors */}
      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="min-w-0 text-xs font-bold text-[var(--text-secondary)]">
            Từ đơn vị
            <select
              aria-label="Từ đơn vị"
              value={fromUnitId}
              onChange={(e) => setFromUnitId(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-sm font-semibold text-[var(--text-primary)]"
            >
              {activeCategory.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Đảo chiều đơn vị"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] px-3 text-sm font-bold text-[var(--accent-ch1)]"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span className="sm:hidden">Đảo chiều</span>
          </button>

          <label className="min-w-0 text-xs font-bold text-[var(--text-secondary)]">
            Sang đơn vị
            <select
              aria-label="Sang đơn vị"
              value={toUnitId}
              onChange={(e) => setToUnitId(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-2.5 text-sm font-semibold text-[var(--text-primary)]"
            >
              {activeCategory.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <NumberInput
          id="unit-converter-input"
          label="Nhập giá trị cần đổi"
          value={rawValue}
          onChange={setRawValue}
          unit={result.fromUnit}
          placeholder="VD: 40 hoặc 0,5"
        />

        {/* Primary Result */}
        <div
          aria-live="polite"
          className="rounded-xl border border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">{result.formulaLine}</span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copied ? 'Đã chép' : 'Chép'}</span>
            </button>
          </div>
          <div
            data-testid="unit-result"
            className="mt-0.5 break-all text-2xl font-bold text-[var(--accent-ch1)]"
          >
            {result.outputLine}
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{activeCategory.hint}</p>
        </div>

        {/* Convert to all other units in same category simultaneously */}
        {allOthers.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              Quy đổi cùng lúc sang các đơn vị khác (chạm để chọn):
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {allOthers.map((row) => (
                <button
                  key={row.unitId}
                  type="button"
                  onClick={() => setToUnitId(row.unitId)}
                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                    row.unitId === toUnitId
                      ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] font-bold text-[var(--accent-ch1)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span className="truncate font-semibold">{row.symbol}</span>
                  <span className="truncate font-mono font-bold">{row.formatted}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

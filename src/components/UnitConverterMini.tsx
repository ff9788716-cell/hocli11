import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { NumberInput } from './NumberInput';
import { UNIT_PAIRS, convertUnitValue, type UnitGroup } from '@/lib/unit-converter';

interface UnitConverterMiniProps {
  defaultPairId?: string;
}

export function UnitConverterMini({ defaultPairId = 'cm-m' }: UnitConverterMiniProps) {
  const [group, setGroup] = useState<UnitGroup>('co-song');
  const [pairId, setPairId] = useState(defaultPairId);
  const [reversed, setReversed] = useState(false);
  const [rawValue, setRawValue] = useState('40');

  const pairs = UNIT_PAIRS.filter((p) => p.group === group);
  const activePair = UNIT_PAIRS.find((p) => p.id === pairId) ?? pairs[0];
  const result = convertUnitValue(rawValue, activePair.id, reversed);

  const switchGroup = (next: UnitGroup) => {
    setGroup(next);
    const first = UNIT_PAIRS.find((p) => p.group === next);
    if (first) {
      setPairId(first.id);
      setReversed(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Group toggle */}
      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Nhóm đơn vị">
        <button
          type="button"
          role="tab"
          aria-selected={group === 'co-song'}
          onClick={() => switchGroup('co-song')}
          className={`min-h-[44px] rounded-xl border px-3 text-base font-semibold ${
            group === 'co-song'
              ? 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
              : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
          }`}
        >
          Cơ &amp; Sóng (HK1)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={group === 'dien-hk2'}
          onClick={() => switchGroup('dien-hk2')}
          className={`min-h-[44px] rounded-xl border px-3 text-base font-semibold ${
            group === 'dien-hk2'
              ? 'border-[var(--accent-ch3)] bg-[var(--accent-ch3-soft)] text-[var(--accent-ch3)]'
              : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
          }`}
        >
          Điện học (HK2)
        </button>
      </div>

      {/* Pair selector grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Chọn cặp đơn vị">
        {pairs.map((p) => {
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
        })}
      </div>

      {/* Input + reverse */}
      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3">
        <div className="flex items-center justify-between gap-2">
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

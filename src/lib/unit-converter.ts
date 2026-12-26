import { formatNumberVN, parseNumberInput } from './number-parse';

export type UnitGroup = 'co-song' | 'dien-hk2';

export interface UnitPairSpec {
  id: string;
  group: UnitGroup;
  from: string;
  to: string;
  factor: number; // output = input * factor
  opLabel: string;
  reverseOpLabel: string;
  hint: string;
}

export const UNIT_PAIRS: UnitPairSpec[] = [
  // Cơ & Sóng (Chặng 0, Ch.1, Ch.2)
  { id: 'cm-m', group: 'co-song', from: 'cm', to: 'm', factor: 1e-2, opLabel: '÷ 100', reverseOpLabel: '× 100', hint: 'Dùng cho biên độ A, bước sóng λ, khoảng cách d' },
  { id: 'mm-m', group: 'co-song', from: 'mm', to: 'm', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Dùng cho khoảng cách hai khe a, biên độ nhỏ' },
  { id: 'um-m', group: 'co-song', from: 'μm', to: 'm', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Dùng cho bước sóng ánh sáng khe Young' },
  { id: 'nm-m', group: 'co-song', from: 'nm', to: 'm', factor: 1e-9, opLabel: '× 10⁻⁹', reverseOpLabel: '× 10⁹', hint: 'Dùng cho ánh sáng khả kiến, tia tử ngoại' },
  { id: 'nm-um', group: 'co-song', from: 'nm', to: 'μm', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Mẹo nhanh khe Young: λ(μm), a(mm), D(m) → i(mm)' },
  { id: 'g-kg', group: 'co-song', from: 'g', to: 'kg', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Bắt buộc khi tính động năng, thế năng, cơ năng (J)' },
  { id: 'phut-s', group: 'co-song', from: 'phút', to: 's', factor: 60, opLabel: '× 60', reverseOpLabel: '÷ 60', hint: 'Bắt buộc khi tính chu kì T = Δt/N' },
  { id: 'ms-s', group: 'co-song', from: 'ms', to: 's', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Dùng khi đọc dao động kí sóng âm' },
  { id: 'khz-hz', group: 'co-song', from: 'kHz', to: 'Hz', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Dùng cho sóng âm, sóng phát thanh AM' },
  { id: 'mhz-hz', group: 'co-song', from: 'MHz', to: 'Hz', factor: 1e6, opLabel: '× 10⁶', reverseOpLabel: '÷ 10⁶', hint: 'Dùng cho sóng vô tuyến FM, sóng điện từ' },

  // Điện (HK2: Ch.3, Ch.4)
  { id: 'uc-c', group: 'dien-hk2', from: 'μC', to: 'C', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Dùng cho định luật Coulomb, tụ điện' },
  { id: 'nc-c', group: 'dien-hk2', from: 'nC', to: 'C', factor: 1e-9, opLabel: '× 10⁻⁹', reverseOpLabel: '× 10⁹', hint: 'Điện tích điểm rất nhỏ' },
  { id: 'nf-f', group: 'dien-hk2', from: 'nF', to: 'F', factor: 1e-9, opLabel: '× 10⁻⁹', reverseOpLabel: '× 10⁹', hint: 'Điện dung tụ điện (nanô Fara)' },
  { id: 'uf-f', group: 'dien-hk2', from: 'μF', to: 'F', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Điện dung tụ điện (micrô Fara)' },
  { id: 'pf-f', group: 'dien-hk2', from: 'pF', to: 'F', factor: 1e-12, opLabel: '× 10⁻¹²', reverseOpLabel: '× 10¹²', hint: 'Điện dung tụ nhỏ (picô Fara)' },
  { id: 'mm2-m2', group: 'dien-hk2', from: 'mm²', to: 'm²', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Đổi tiết diện dây dẫn khi tính R = ρl/S' },
  { id: 'mj-j', group: 'dien-hk2', from: 'mJ', to: 'J', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Đổi năng lượng tụ điện (milijun ↔ Jun)' },
  { id: 'ma-a', group: 'dien-hk2', from: 'mA', to: 'A', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Cường độ dòng điện nhỏ' },
  { id: 'kwh-j', group: 'dien-hk2', from: 'kWh', to: 'J', factor: 3.6e6, opLabel: '× 3,6·10⁶', reverseOpLabel: '÷ 3,6·10⁶', hint: '1 số điện = 1000 W × 3600 s = 3,6·10⁶ J' },
];

export interface UnitConversionResult {
  ok: boolean;
  value: number;
  formulaLine: string;
  outputLine: string;
  fromUnit: string;
  toUnit: string;
}

function formatCleanValue(val: number): string {
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e7 || (abs > 0 && abs < 1e-4)) {
    const expStr = val.toExponential(3).replace(/\.?0+e/, 'e');
    const [mantissa, exp] = expStr.split('e');
    return `${mantissa.replace('.', ',')} × 10^${Number(exp)}`;
  }
  return formatNumberVN(val, 9);
}

export function convertUnitValue(
  rawInput: string,
  pairId: string,
  reversed = false,
): UnitConversionResult {
  const spec = UNIT_PAIRS.find((p) => p.id === pairId);
  if (!spec) {
    return { ok: false, value: NaN, formulaLine: 'Không tìm thấy cặp đơn vị', outputLine: '--', fromUnit: '', toUnit: '' };
  }
  const parsed = parseNumberInput(rawInput);
  const fromUnit = reversed ? spec.to : spec.from;
  const toUnit = reversed ? spec.from : spec.to;
  if (!parsed.ok) {
    return {
      ok: false,
      value: NaN,
      formulaLine: parsed.error || 'Nhập số hợp lệ',
      outputLine: '--',
      fromUnit,
      toUnit,
    };
  }
  const rawOut = reversed ? parsed.value / spec.factor : parsed.value * spec.factor;
  const cleanOut = rawOut === 0 ? 0 : Number(rawOut.toPrecision(12));
  const op = reversed ? spec.reverseOpLabel : spec.opLabel;

  return {
    ok: true,
    value: cleanOut,
    fromUnit,
    toUnit,
    formulaLine: `${formatCleanValue(parsed.value)} ${fromUnit} ${op} =`,
    outputLine: `${formatCleanValue(cleanOut)} ${toUnit}`,
  };
}

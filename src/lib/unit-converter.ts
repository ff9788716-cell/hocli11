import { formatNumberVN, parseNumberInput } from './number-parse';

export type UnitGroup = 'co-do-dai' | 'song-nang-luong' | 'dien-hoc';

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
  // ===== Nhóm 1: Cơ, Độ dài, Tốc độ, Thời gian & Góc (14 cặp) =====
  { id: 'km-m', group: 'co-do-dai', from: 'km', to: 'm', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Quãng đường sóng truyền xa, bài tập chuyển động' },
  { id: 'dm-m', group: 'co-do-dai', from: 'dm', to: 'm', factor: 1e-1, opLabel: '÷ 10', reverseOpLabel: '× 10', hint: 'Đổi đềximét sang mét' },
  { id: 'cm-m', group: 'co-do-dai', from: 'cm', to: 'm', factor: 1e-2, opLabel: '÷ 100', reverseOpLabel: '× 100', hint: 'Dùng cho biên độ A, bước sóng λ, khoảng cách d' },
  { id: 'mm-m', group: 'co-do-dai', from: 'mm', to: 'm', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Dùng cho khoảng cách hai khe a, biên độ nhỏ' },
  { id: 'um-m', group: 'co-do-dai', from: 'μm', to: 'm', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Dùng cho bước sóng ánh sáng khe Young' },
  { id: 'nm-m', group: 'co-do-dai', from: 'nm', to: 'm', factor: 1e-9, opLabel: '× 10⁻⁹', reverseOpLabel: '× 10⁹', hint: 'Dùng cho ánh sáng khả kiến, tia tử ngoại' },
  { id: 'nm-um', group: 'co-do-dai', from: 'nm', to: 'μm', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Mẹo nhanh khe Young: λ(μm), a(mm), D(m) → i(mm)' },
  { id: 'cm2-m2', group: 'co-do-dai', from: 'cm²', to: 'm²', factor: 1e-4, opLabel: '× 10⁻⁴', reverseOpLabel: '× 10⁴', hint: 'Diện tích mặt sóng khi tính cường độ sóng I = P/S' },
  { id: 'kmh-ms', group: 'co-do-dai', from: 'km/h', to: 'm/s', factor: 1 / 3.6, opLabel: '÷ 3,6', reverseOpLabel: '× 3,6', hint: 'Mẹo tốc độ chuẩn: chia 3,6 ra m/s' },
  { id: 'cms-ms', group: 'co-do-dai', from: 'cm/s', to: 'm/s', factor: 1e-2, opLabel: '÷ 100', reverseOpLabel: '× 100', hint: 'Đổi tốc độ cực đại v_max hoặc tốc độ sóng' },
  { id: 'gio-s', group: 'co-do-dai', from: 'giờ', to: 's', factor: 3600, opLabel: '× 3600', reverseOpLabel: '÷ 3600', hint: 'Đổi giờ sang giây khi tính điện năng A = Pt' },
  { id: 'phut-s', group: 'co-do-dai', from: 'phút', to: 's', factor: 60, opLabel: '× 60', reverseOpLabel: '÷ 60', hint: 'Bắt buộc khi tính chu kì T = Δt/N' },
  { id: 'ms-s', group: 'co-do-dai', from: 'ms', to: 's', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Dùng khi đọc dao động kí sóng âm' },
  { id: 'us-s', group: 'co-do-dai', from: 'μs', to: 's', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Thời gian rất ngắn (micrôgiây)' },
  { id: 'deg-rad', group: 'co-do-dai', from: 'độ (°)', to: 'rad', factor: Math.PI / 180, opLabel: '× π/180', reverseOpLabel: '× 180/π', hint: 'Đổi góc pha ban đầu φ trước khi bấm cos/sin (chế độ RAD)' },

  // ===== Nhóm 2: Khối lượng, Tần số & Năng lượng (9 cặp) =====
  { id: 'tan-kg', group: 'song-nang-luong', from: 'tấn', to: 'kg', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Đổi tấn sang kilôgam chuẩn SI' },
  { id: 'g-kg', group: 'song-nang-luong', from: 'g', to: 'kg', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Bắt buộc khi tính động năng, thế năng, cơ năng (J)' },
  { id: 'mg-kg', group: 'song-nang-luong', from: 'mg', to: 'kg', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Khối lượng hạt nhỏ (bụi điện tích, giọt dầu)' },
  { id: 'khz-hz', group: 'song-nang-luong', from: 'kHz', to: 'Hz', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Dùng cho sóng âm, sóng phát thanh AM' },
  { id: 'mhz-hz', group: 'song-nang-luong', from: 'MHz', to: 'Hz', factor: 1e6, opLabel: '× 10⁶', reverseOpLabel: '÷ 10⁶', hint: 'Dùng cho sóng vô tuyến FM, sóng điện từ' },
  { id: 'ghz-hz', group: 'song-nang-luong', from: 'GHz', to: 'Hz', factor: 1e9, opLabel: '× 10⁹', reverseOpLabel: '÷ 10⁹', hint: 'Dùng cho Wi-Fi, 5G, vi sóng' },
  { id: 'mj-j', group: 'song-nang-luong', from: 'mJ', to: 'J', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Đổi năng lượng dao động / tụ điện (milijun ↔ Jun)' },
  { id: 'kj-j', group: 'song-nang-luong', from: 'kJ', to: 'J', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Đổi nhiệt lượng tỏa ra trên điện trở (kJ ↔ J)' },
  { id: 'ev-j', group: 'song-nang-luong', from: 'eV', to: 'J', factor: 1.6e-19, opLabel: '× 1,6·10⁻¹⁹', reverseOpLabel: '÷ 1,6·10⁻¹⁹', hint: '1 eV = 1,6·10⁻¹⁹ J (năng lượng electron tăng tốc qua 1 V)' },
  { id: 'kwh-j', group: 'song-nang-luong', from: 'kWh', to: 'J', factor: 3.6e6, opLabel: '× 3,6·10⁶', reverseOpLabel: '÷ 3,6·10⁶', hint: '1 số điện = 1000 W × 3600 s = 3,6·10⁶ J' },

  // ===== Nhóm 3: Điện học HK2 (15 cặp) =====
  { id: 'mc-c', group: 'dien-hoc', from: 'mC', to: 'C', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Mili Culông sang Culông' },
  { id: 'uc-c', group: 'dien-hoc', from: 'μC', to: 'C', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Dùng cho định luật Coulomb, tụ điện' },
  { id: 'nc-c', group: 'dien-hoc', from: 'nC', to: 'C', factor: 1e-9, opLabel: '× 10⁻⁹', reverseOpLabel: '× 10⁹', hint: 'Điện tích điểm rất nhỏ' },
  { id: 'pc-c', group: 'dien-hoc', from: 'pC', to: 'C', factor: 1e-12, opLabel: '× 10⁻¹²', reverseOpLabel: '× 10¹²', hint: 'Picô Culông sang Culông' },
  { id: 'mf-f', group: 'dien-hoc', from: 'mF', to: 'F', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Mili Fara sang Fara' },
  { id: 'uf-f', group: 'dien-hoc', from: 'μF', to: 'F', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Điện dung tụ điện (micrô Fara)' },
  { id: 'nf-f', group: 'dien-hoc', from: 'nF', to: 'F', factor: 1e-9, opLabel: '× 10⁻⁹', reverseOpLabel: '× 10⁹', hint: 'Điện dung tụ điện (nanô Fara)' },
  { id: 'pf-f', group: 'dien-hoc', from: 'pF', to: 'F', factor: 1e-12, opLabel: '× 10⁻¹²', reverseOpLabel: '× 10¹²', hint: 'Điện dung tụ nhỏ (picô Fara)' },
  { id: 'mm2-m2', group: 'dien-hoc', from: 'mm²', to: 'm²', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Đổi tiết diện dây dẫn khi tính R = ρl/S' },
  { id: 'ma-a', group: 'dien-hoc', from: 'mA', to: 'A', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Cường độ dòng điện nhỏ' },
  { id: 'ua-a', group: 'dien-hoc', from: 'μA', to: 'A', factor: 1e-6, opLabel: '× 10⁻⁶', reverseOpLabel: '× 10⁶', hint: 'Dòng điện rất nhỏ (micrô ampe)' },
  { id: 'kv-v', group: 'dien-hoc', from: 'kV', to: 'V', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Hiệu điện thế cao áp (kilô vôn)' },
  { id: 'mv-v', group: 'dien-hoc', from: 'mV', to: 'V', factor: 1e-3, opLabel: '÷ 1000', reverseOpLabel: '× 1000', hint: 'Hiệu điện thế nhỏ (mili vôn)' },
  { id: 'kohm-ohm', group: 'dien-hoc', from: 'kΩ', to: 'Ω', factor: 1e3, opLabel: '× 1000', reverseOpLabel: '÷ 1000', hint: 'Điện trở lớn (kilô ôm)' },
  { id: 'mohm-ohm', group: 'dien-hoc', from: 'MΩ', to: 'Ω', factor: 1e6, opLabel: '× 10⁶', reverseOpLabel: '÷ 10⁶', hint: 'Điện trở cách điện (mêga ôm)' },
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
    const expStr = val.toExponential(4).replace(/\.?0+e/, 'e');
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

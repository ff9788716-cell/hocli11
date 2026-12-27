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
  // ===== Nhóm 1: Cơ, Độ dài, Tốc độ, Thời gian & Góc (15 cặp) =====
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

  // ===== Nhóm 2: Khối lượng, Tần số & Năng lượng (10 cặp) =====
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

// =========================================================================
// FLEXIBLE ANY-TO-ANY UNIT CONVERTER (17 PHYSICAL QUANTITY CATEGORIES)
// =========================================================================

export interface FlexibleUnitDef {
  id: string;
  symbol: string;
  label: string;
  /** Multiplier to SI base unit (for linear units) */
  toBaseFactor?: number;
  /** Custom affine converter to base (e.g. temperature °C -> K) */
  toBase?: (v: number) => number;
  /** Custom affine converter from base (e.g. temperature K -> °C) */
  fromBase?: (v: number) => number;
}

export interface UnitCategorySpec {
  id: string;
  name: string;
  defaultFrom: string;
  defaultTo: string;
  hint: string;
  units: FlexibleUnitDef[];
}

export const UNIT_CATEGORIES: UnitCategorySpec[] = [
  {
    id: 'length',
    name: 'Chiều dài / Bước sóng',
    defaultFrom: 'cm',
    defaultTo: 'm',
    hint: 'Biên độ A, chiều dài dây L, bước sóng λ, khoảng cách khe a, D',
    units: [
      { id: 'km', symbol: 'km', label: 'Kilômét (km)', toBaseFactor: 1e3 },
      { id: 'm', symbol: 'm', label: 'Mét (m — chuẩn SI)', toBaseFactor: 1 },
      { id: 'dm', symbol: 'dm', label: 'Đềximét (dm)', toBaseFactor: 1e-1 },
      { id: 'cm', symbol: 'cm', label: 'Xentimét (cm)', toBaseFactor: 1e-2 },
      { id: 'mm', symbol: 'mm', label: 'Milimét (mm)', toBaseFactor: 1e-3 },
      { id: 'um', symbol: 'μm', label: 'Micrômét (μm)', toBaseFactor: 1e-6 },
      { id: 'nm', symbol: 'nm', label: 'Nanômét (nm)', toBaseFactor: 1e-9 },
      { id: 'angstrom', symbol: 'Å', label: 'Angstrom (Å = 10⁻¹⁰ m)', toBaseFactor: 1e-10 },
      { id: 'pm', symbol: 'pm', label: 'Picômét (pm)', toBaseFactor: 1e-12 },
    ],
  },
  {
    id: 'area',
    name: 'Diện tích / Tiết diện',
    defaultFrom: 'mm2',
    defaultTo: 'm2',
    hint: 'Tiết diện dây dẫn S (R = ρl/S), diện tích mặt sóng (I = P/S)',
    units: [
      { id: 'km2', symbol: 'km²', label: 'Kilômét vuông (km²)', toBaseFactor: 1e6 },
      { id: 'm2', symbol: 'm²', label: 'Mét vuông (m² — chuẩn SI)', toBaseFactor: 1 },
      { id: 'dm2', symbol: 'dm²', label: 'Đềximét vuông (dm²)', toBaseFactor: 1e-2 },
      { id: 'cm2', symbol: 'cm²', label: 'Xentimét vuông (cm²)', toBaseFactor: 1e-4 },
      { id: 'mm2', symbol: 'mm²', label: 'Milimét vuông (mm²)', toBaseFactor: 1e-6 },
    ],
  },
  {
    id: 'volume',
    name: 'Thể tích',
    defaultFrom: 'l',
    defaultTo: 'm3',
    hint: '1 lít = 1 dm³ = 10⁻³ m³; 1 mL = 1 cm³ = 10⁻⁶ m³',
    units: [
      { id: 'm3', symbol: 'm³', label: 'Mét khối (m³ — chuẩn SI)', toBaseFactor: 1 },
      { id: 'l', symbol: 'L (dm³)', label: 'Lít / dm³', toBaseFactor: 1e-3 },
      { id: 'ml', symbol: 'mL (cm³)', label: 'Mililít / cm³', toBaseFactor: 1e-6 },
      { id: 'mm3', symbol: 'mm³', label: 'Milimét khối (mm³)', toBaseFactor: 1e-9 },
    ],
  },
  {
    id: 'time',
    name: 'Thời gian',
    defaultFrom: 'phut',
    defaultTo: 's',
    hint: 'Tính chu kì T = Δt/N, điện năng A = UIt, đọc dao động kí',
    units: [
      { id: 'ngay', symbol: 'ngày', label: 'Ngày (24 giờ)', toBaseFactor: 86400 },
      { id: 'gio', symbol: 'giờ', label: 'Giờ (h)', toBaseFactor: 3600 },
      { id: 'phut', symbol: 'phút', label: 'Phút (min)', toBaseFactor: 60 },
      { id: 's', symbol: 's', label: 'Giây (s — chuẩn SI)', toBaseFactor: 1 },
      { id: 'ms', symbol: 'ms', label: 'Miligiây (ms)', toBaseFactor: 1e-3 },
      { id: 'us', symbol: 'μs', label: 'Micrôgiây (μs)', toBaseFactor: 1e-6 },
      { id: 'ns', symbol: 'ns', label: 'Nanôgiây (ns)', toBaseFactor: 1e-9 },
    ],
  },
  {
    id: 'mass',
    name: 'Khối lượng',
    defaultFrom: 'g',
    defaultTo: 'kg',
    hint: 'Bắt buộc đổi sang kg khi tính động năng, thế năng, cơ năng (J)',
    units: [
      { id: 'tan', symbol: 'tấn', label: 'Tấn (t)', toBaseFactor: 1e3 },
      { id: 'ta', symbol: 'tạ', label: 'Tạ (100 kg)', toBaseFactor: 100 },
      { id: 'yen', symbol: 'yến', label: 'Yến (10 kg)', toBaseFactor: 10 },
      { id: 'kg', symbol: 'kg', label: 'Kilôgam (kg — chuẩn SI)', toBaseFactor: 1 },
      { id: 'g', symbol: 'g', label: 'Gam (g)', toBaseFactor: 1e-3 },
      { id: 'mg', symbol: 'mg', label: 'Miligam (mg)', toBaseFactor: 1e-6 },
      { id: 'ug', symbol: 'μg', label: 'Micrôgam (μg)', toBaseFactor: 1e-9 },
    ],
  },
  {
    id: 'speed',
    name: 'Tốc độ / Vận tốc',
    defaultFrom: 'kmh',
    defaultTo: 'ms',
    hint: 'Tốc độ truyền sóng v, tốc độ cực đại v_max, chuyển động cơ',
    units: [
      { id: 'kms', symbol: 'km/s', label: 'Kilômét / giây (km/s)', toBaseFactor: 1e3 },
      { id: 'ms', symbol: 'm/s', label: 'Mét / giây (m/s — chuẩn SI)', toBaseFactor: 1 },
      { id: 'kmh', symbol: 'km/h', label: 'Kilômét / giờ (km/h)', toBaseFactor: 1 / 3.6 },
      { id: 'cms', symbol: 'cm/s', label: 'Xentimét / giây (cm/s)', toBaseFactor: 1e-2 },
      { id: 'mms', symbol: 'mm/s', label: 'Milimét / giây (mm/s)', toBaseFactor: 1e-3 },
    ],
  },
  {
    id: 'frequency',
    name: 'Tần số',
    defaultFrom: 'mhz',
    defaultTo: 'hz',
    hint: 'Tần số dao động, sóng âm, sóng điện từ (AM/FM/Wi-Fi)',
    units: [
      { id: 'ghz', symbol: 'GHz', label: 'Gigahertz (GHz)', toBaseFactor: 1e9 },
      { id: 'mhz', symbol: 'MHz', label: 'Megahertz (MHz)', toBaseFactor: 1e6 },
      { id: 'khz', symbol: 'kHz', label: 'Kilohertz (kHz)', toBaseFactor: 1e3 },
      { id: 'hz', symbol: 'Hz', label: 'Hertz (Hz — chuẩn SI)', toBaseFactor: 1 },
    ],
  },
  {
    id: 'angle',
    name: 'Góc & Pha dao động',
    defaultFrom: 'deg',
    defaultTo: 'rad',
    hint: '180° = π rad ≈ 3,14159 rad — đổi trước khi bấm cos/sin (chế độ RAD)',
    units: [
      { id: 'deg', symbol: '°', label: 'Độ (°)', toBaseFactor: Math.PI / 180 },
      { id: 'rad', symbol: 'rad', label: 'Radian (rad — chuẩn SI)', toBaseFactor: 1 },
      { id: 'pirad', symbol: 'π rad', label: 'Bội của π rad', toBaseFactor: Math.PI },
    ],
  },
  {
    id: 'energy',
    name: 'Năng lượng & Công',
    defaultFrom: 'kwh',
    defaultTo: 'j',
    hint: 'Cơ năng, năng lượng tụ, điện năng tiêu thụ, năng lượng hạt eV',
    units: [
      { id: 'kwh', symbol: 'kWh', label: 'Kilôoát giờ (kWh — số điện)', toBaseFactor: 3.6e6 },
      { id: 'wh', symbol: 'Wh', label: 'Oát giờ (Wh)', toBaseFactor: 3600 },
      { id: 'mj_big', symbol: 'MJ', label: 'MegaJun (MJ)', toBaseFactor: 1e6 },
      { id: 'kj', symbol: 'kJ', label: 'KilôJun (kJ)', toBaseFactor: 1e3 },
      { id: 'j', symbol: 'J', label: 'Jun (J — chuẩn SI)', toBaseFactor: 1 },
      { id: 'mj', symbol: 'mJ', label: 'MiliJun (mJ)', toBaseFactor: 1e-3 },
      { id: 'kcal', symbol: 'kcal', label: 'Kilôcalo (kcal)', toBaseFactor: 4184 },
      { id: 'cal', symbol: 'cal', label: 'Calo (cal)', toBaseFactor: 4.184 },
      { id: 'mev', symbol: 'MeV', label: 'Mega electron-vôn (MeV)', toBaseFactor: 1.6e-13 },
      { id: 'kev', symbol: 'keV', label: 'Kilô electron-vôn (keV)', toBaseFactor: 1.6e-16 },
      { id: 'ev', symbol: 'eV', label: 'Electron-vôn (eV)', toBaseFactor: 1.6e-19 },
    ],
  },
  {
    id: 'power',
    name: 'Công suất',
    defaultFrom: 'kw',
    defaultTo: 'w',
    hint: 'Công suất mạch điện P = UI, công suất nguồn P_ng = ξI, sóng âm',
    units: [
      { id: 'mw_big', symbol: 'MW', label: 'Megaoát (MW)', toBaseFactor: 1e6 },
      { id: 'kw', symbol: 'kW', label: 'Kilôoát (kW)', toBaseFactor: 1e3 },
      { id: 'hp', symbol: 'HP', label: 'Mã lực (1 HP ≈ 745,7 W)', toBaseFactor: 745.7 },
      { id: 'w', symbol: 'W', label: 'Oát (W — chuẩn SI)', toBaseFactor: 1 },
      { id: 'mw', symbol: 'mW', label: 'Milioát (mW)', toBaseFactor: 1e-3 },
    ],
  },
  {
    id: 'force',
    name: 'Lực',
    defaultFrom: 'mn',
    defaultTo: 'n',
    hint: 'Lực kéo về F = −kx, lực Coulomb F = k|q₁q₂|/r²',
    units: [
      { id: 'kn', symbol: 'kN', label: 'KilôNiutơn (kN)', toBaseFactor: 1e3 },
      { id: 'n', symbol: 'N', label: 'Niutơn (N — chuẩn SI)', toBaseFactor: 1 },
      { id: 'mn', symbol: 'mN', label: 'MiliNiutơn (mN)', toBaseFactor: 1e-3 },
      { id: 'un', symbol: 'μN', label: 'MicrôNiutơn (μN)', toBaseFactor: 1e-6 },
    ],
  },
  {
    id: 'charge',
    name: 'Điện tích',
    defaultFrom: 'uc',
    defaultTo: 'c',
    hint: 'Định luật Coulomb, điện tích tụ điện Q = CU, số electron N_e',
    units: [
      { id: 'c', symbol: 'C', label: 'Culông (C — chuẩn SI)', toBaseFactor: 1 },
      { id: 'mc', symbol: 'mC', label: 'Mili Culông (mC)', toBaseFactor: 1e-3 },
      { id: 'uc', symbol: 'μC', label: 'Micrô Culông (μC)', toBaseFactor: 1e-6 },
      { id: 'nc', symbol: 'nC', label: 'Nanô Culông (nC)', toBaseFactor: 1e-9 },
      { id: 'pc', symbol: 'pC', label: 'Picô Culông (pC)', toBaseFactor: 1e-12 },
      { id: 'e_elem', symbol: '|e|', label: 'Điện tích nguyên tố (1,6·10⁻¹⁹ C)', toBaseFactor: 1.6e-19 },
    ],
  },
  {
    id: 'capacitance',
    name: 'Điện dung tụ điện',
    defaultFrom: 'uf',
    defaultTo: 'f',
    hint: 'Đổi về Fara (F) khi tính năng lượng tụ W = ½CU² (J)',
    units: [
      { id: 'f', symbol: 'F', label: 'Fara (F — chuẩn SI)', toBaseFactor: 1 },
      { id: 'mf', symbol: 'mF', label: 'Mili Fara (mF)', toBaseFactor: 1e-3 },
      { id: 'uf', symbol: 'μF', label: 'Micrô Fara (μF)', toBaseFactor: 1e-6 },
      { id: 'nf', symbol: 'nF', label: 'Nanô Fara (nF)', toBaseFactor: 1e-9 },
      { id: 'pf', symbol: 'pF', label: 'Picô Fara (pF)', toBaseFactor: 1e-12 },
    ],
  },
  {
    id: 'current',
    name: 'Cường độ dòng điện',
    defaultFrom: 'ma',
    defaultTo: 'a',
    hint: 'Định luật Ôm, đo ampe kế, công suất P = UI',
    units: [
      { id: 'ka', symbol: 'kA', label: 'Kilô Ampe (kA)', toBaseFactor: 1e3 },
      { id: 'a', symbol: 'A', label: 'Ampe (A — chuẩn SI)', toBaseFactor: 1 },
      { id: 'ma', symbol: 'mA', label: 'Mili Ampe (mA)', toBaseFactor: 1e-3 },
      { id: 'ua', symbol: 'μA', label: 'Micrô Ampe (μA)', toBaseFactor: 1e-6 },
    ],
  },
  {
    id: 'voltage',
    name: 'Hiệu điện thế / Suất điện động',
    defaultFrom: 'kv',
    defaultTo: 'v',
    hint: 'Điện trường đều U = Ed, suất điện động ξ, hiệu điện thế nguồn',
    units: [
      { id: 'mv_big', symbol: 'MV', label: 'Mega Vôn (MV)', toBaseFactor: 1e6 },
      { id: 'kv', symbol: 'kV', label: 'Kilô Vôn (kV)', toBaseFactor: 1e3 },
      { id: 'v', symbol: 'V', label: 'Vôn (V — chuẩn SI)', toBaseFactor: 1 },
      { id: 'mv', symbol: 'mV', label: 'Mili Vôn (mV)', toBaseFactor: 1e-3 },
      { id: 'uv', symbol: 'μV', label: 'Micrô Vôn (μV)', toBaseFactor: 1e-6 },
    ],
  },
  {
    id: 'resistance',
    name: 'Điện trở',
    defaultFrom: 'kohm',
    defaultTo: 'ohm',
    hint: 'Định luật Ôm, ghép điện trở nối tiếp / song song, điện trở trong r',
    units: [
      { id: 'gohm', symbol: 'GΩ', label: 'Giga Ôm (GΩ)', toBaseFactor: 1e9 },
      { id: 'mohm', symbol: 'MΩ', label: 'Mega Ôm (MΩ)', toBaseFactor: 1e6 },
      { id: 'kohm', symbol: 'kΩ', label: 'Kilô Ôm (kΩ)', toBaseFactor: 1e3 },
      { id: 'ohm', symbol: 'Ω', label: 'Ôm (Ω — chuẩn SI)', toBaseFactor: 1 },
      { id: 'milliohm', symbol: 'mΩ', label: 'Mili Ôm (mΩ)', toBaseFactor: 1e-3 },
    ],
  },
  {
    id: 'temperature',
    name: 'Nhiệt độ',
    defaultFrom: 'c',
    defaultTo: 'k',
    hint: 'K = °C + 273,15 · °F = °C × 1,8 + 32 (dùng trong nhiệt điện trở R(t))',
    units: [
      { id: 'c', symbol: '°C', label: 'Độ C (°C)', toBase: (v) => v + 273.15, fromBase: (k) => k - 273.15 },
      { id: 'k', symbol: 'K', label: 'Kelvin (K — chuẩn SI)', toBase: (v) => v, fromBase: (k) => k },
      { id: 'f', symbol: '°F', label: 'Độ F (°F)', toBase: (v) => ((v - 32) * 5) / 9 + 273.15, fromBase: (k) => ((k - 273.15) * 9) / 5 + 32 },
    ],
  },
];

export interface UnitConversionResult {
  ok: boolean;
  value: number;
  formulaLine: string;
  outputLine: string;
  fromUnit: string;
  toUnit: string;
}

export function formatCleanUnitValue(val: number): string {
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
    formulaLine: `${formatCleanUnitValue(parsed.value)} ${fromUnit} ${op} =`,
    outputLine: `${formatCleanUnitValue(cleanOut)} ${toUnit}`,
  };
}

function unitToBase(unit: FlexibleUnitDef, v: number): number {
  if (unit.toBase) return unit.toBase(v);
  return v * (unit.toBaseFactor ?? 1);
}

function baseToUnit(unit: FlexibleUnitDef, baseVal: number): number {
  if (unit.fromBase) return unit.fromBase(baseVal);
  return baseVal / (unit.toBaseFactor ?? 1);
}

export function convertFlexibleUnit(
  rawInput: string,
  categoryId: string,
  fromUnitId: string,
  toUnitId: string,
): UnitConversionResult {
  const cat = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) {
    return { ok: false, value: NaN, formulaLine: 'Không tìm thấy nhóm đại lượng', outputLine: '--', fromUnit: '', toUnit: '' };
  }
  const fromU = cat.units.find((u) => u.id === fromUnitId) ?? cat.units[0];
  const toU = cat.units.find((u) => u.id === toUnitId) ?? cat.units[1] ?? cat.units[0];
  const parsed = parseNumberInput(rawInput);
  if (!parsed.ok) {
    return {
      ok: false,
      value: NaN,
      formulaLine: parsed.error || 'Nhập số hợp lệ',
      outputLine: '--',
      fromUnit: fromU.symbol,
      toUnit: toU.symbol,
    };
  }

  const baseVal = unitToBase(fromU, parsed.value);
  const rawOut = fromU.id === toU.id ? parsed.value : baseToUnit(toU, baseVal);
  const cleanOut = Math.abs(rawOut) < 1e-15 && fromU.toBase ? 0 : rawOut === 0 ? 0 : Number(rawOut.toPrecision(12));

  let formulaLine = `${formatCleanUnitValue(parsed.value)} ${fromU.symbol} → ${toU.symbol} =`;
  if (fromU.toBaseFactor !== undefined && toU.toBaseFactor !== undefined && fromU.id !== toU.id) {
    const ratio = fromU.toBaseFactor / toU.toBaseFactor;
    const cleanRatio = Number(ratio.toPrecision(8));
    formulaLine = `${formatCleanUnitValue(parsed.value)} ${fromU.symbol} × ${formatCleanUnitValue(cleanRatio)} =`;
  }

  return {
    ok: true,
    value: cleanOut,
    fromUnit: fromU.symbol,
    toUnit: toU.symbol,
    formulaLine,
    outputLine: `${formatCleanUnitValue(cleanOut)} ${toU.symbol}`,
  };
}

export function convertToAllInCategory(
  rawInput: string,
  categoryId: string,
  fromUnitId: string,
): { unitId: string; symbol: string; label: string; formatted: string }[] {
  const cat = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return [];
  const out: { unitId: string; symbol: string; label: string; formatted: string }[] = [];
  for (const u of cat.units) {
    if (u.id === fromUnitId) continue;
    const res = convertFlexibleUnit(rawInput, categoryId, fromUnitId, u.id);
    if (res.ok) {
      out.push({ unitId: u.id, symbol: u.symbol, label: u.label, formatted: res.outputLine });
    }
  }
  return out;
}

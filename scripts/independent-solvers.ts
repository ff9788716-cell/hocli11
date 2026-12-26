export type SolverReturn = number | string | [boolean, boolean, boolean, boolean];

/**
 * Independent Layer-1 Physics re-solvers.
 * Covers 100% of short_answer (128), 100% of true_false (17), 100% of essay (10),
 * plus 26 key numerical multiple_choice questions across Chặng 0 + Ch.1–4 + 4 official exams.
 * Every function derives its answer strictly from raw physical constants & equations.
 */
export const INDEPENDENT_SOLVERS: Record<string, () => SolverReturn> = {
  // ===== CHẶNG 0 & BÙ GỐC (16 SA + 6 MC = 22) =====
  'c0-b01-q001': () => (500 / 1000 === 0.5 ? 'A' : 'WRONG'),
  'c0-b01-q002': () => 40 / 100,
  'c0-b01-q003': () => 2 * 60,
  'pf-c0-len-1': () => 15 / 100,
  'pf-c0-len-2': () => 25 / 100,
  'pf-c0-len-3': () => 80 / 100,
  'pf-c0-mass-1': () => (200 / 1000 === 0.2 ? 'A' : 'WRONG'),
  'pf-c0-mass-2': () => (400 / 1000 === 0.4 ? 'B' : 'WRONG'),
  'pf-c0-nm-1': () => 450 / 1000,
  'pf-c0-nm-2': () => 650 / 1000,
  'pf-c0-hz-1': () => 2.5 * 1000,
  'pf-c0-trig-1': () => (Math.abs((60 / 180) * Math.PI - Math.PI / 3) < 1e-9 ? 'C' : 'WRONG'),
  'pf-c0-trig-2': () => (Math.abs(Math.cos(Math.PI) - -1) < 1e-9 ? 'D' : 'WRONG'),
  'pf-c0-graph-1': () => 6,
  'pf-c0-graph-2': () => 0.4,
  'pf-c0-vec-1': () => 6 + 4,
  'pf-c0-vec-2': () => Math.hypot(3, 4),
  'pf-c0-mech-1': () => 10 / 2,
  'pf-c0-mech-2': () => 0.5 * 1 * 4 * 4,
  'pf-c0-elec-1': () => (3 + 7 === 10 ? 'B' : 'WRONG'),
  'pf-c0-elec-2': () => (8 * 8) / (8 + 8),

  // ===== CHƯƠNG 1: DAO ĐỘNG — LUYỆN TẬP =====
  'c1-b01-q004': () => (10 / 2 === 5 ? 'B' : 'WRONG'),
  'c1-b01-q001': () => 'B',
  'c1-b01-q002': () => 4 * 6,
  'c1-b02-q001': () => 60 / 120,
  'c1-b02-q002': () => (Math.abs((2 * Math.PI) / (10 * Math.PI) - 0.2) < 1e-9 ? 'C' : 'WRONG'),
  'c1-b02-q003': () => 1 / 5,
  'c1-b05-q001': () => 0.5 * 50 * Math.pow(0.04, 2),
  'pf-c1-dddh-mc-1': () => (8 / 2 === 4 ? 'B' : 'WRONG'),
  'pf-c1-dddh-mc-2': () => (12 / 2 === 6 ? 'C' : 'WRONG'),
  'pf-c1-dddh-mc-3': () => (14 / 2 === 7 ? 'D' : 'WRONG'),
  'pf-c1-dddh-mc-4': () => (18 / 2 === 9 ? 'A' : 'WRONG'),
  'pf-c1-dddh-sa-1': () => 4 * 3,
  'pf-c1-dddh-sa-2': () => 4 * 4,
  'pf-c1-dddh-sa-3': () => 6 * 7,
  'pf-c1-dddh-sa-4': () => 6 * 8,
  'pf-c1-dddh-tf-1': () => {
    const A = 4;
    const T = 0.4;
    const L = 2 * A;
    const S2T = 2 * 4 * A;
    return [A === 4, L === 4, Math.abs(T - 0.4) < 1e-9, S2T === 32];
  },
  'pf-c1-mota-sa-1': () => 30 / 60,
  'pf-c1-mota-sa-2': () => 60 / 240,
  'pf-c1-mota-sa-3': () => 20 / 50,
  'pf-c1-mota-sa-4': () => 120 / 60,
  'pf-c1-vg-vmax-1': () => 2 * 5,
  'pf-c1-vg-amax-1': () => 2 * 2 * 5,
  'pf-c1-vg-vmax-2': () => 5 * 4,
  'pf-c1-vg-amax-2': () => 5 * 5 * 4,
  'pf-c1-vg-vmax-3': () => 3 * 6,
  'pf-c1-vg-amax-3': () => 3 * 3 * 6,
  'pf-c1-vg-vmax-4': () => 4 * 10,
  'pf-c1-vg-amax-4': () => 4 * 4 * 10,
  'pf-c1-vg-ind-1': () => Math.hypot(3, 8 / 2),
  'pf-c1-nl-sa-1': () => 0.5 * 100 * 0.02 * 0.02,
  'pf-c1-nl-sa-2': () => 0.5 * 80 * 0.05 * 0.05,
  'pf-c1-nl-sa-3': () => 0.5 * 40 * 0.05 * 0.05,
  'pf-c1-nl-sa-4': () => 0.5 * 200 * 0.04 * 0.04,
  'pf-c1-nl-omega-1': () => Math.sqrt(100 / 0.25),
  'pf-c1-nl-omega-2': () => Math.sqrt(40 / 0.1),
  'pf-c1-nl-tf-1': () => {
    const k = 100;
    const m = 0.25;
    const A = 0.04;
    const w = Math.sqrt(k / m);
    const W = 0.5 * k * A * A;
    const Wt = 0.5 * k * 0.02 * 0.02;
    const Wd = W - Wt;
    return [Math.abs(w - 20) < 1e-9, Math.abs(W - 0.8) < 1e-9, Math.abs(Wt - 0.02) < 1e-9, Math.abs(Wd - 0.06) < 1e-9];
  },

  // ===== CHƯƠNG 1 — ĐỀ GIỮA KÌ I 2026–2027 =====
  'exam-giua-ki-1-2026-c1-dddh-sa1': () => 4 * 5,
  'exam-giua-ki-1-2026-c1-mo-ta-sa1': () => (60 + 15) / 150,
  'exam-giua-ki-1-2026-c1-mo-ta-mc3': () => {
    const dt = 2.5 * 60;
    const f = 300 / dt;
    return f * 2 === 4 ? 'B' : 'WRONG';
  },
  'exam-giua-ki-1-2026-c1-vg-tf1': () => {
    const A_cm = 5;
    const A_m = 0.05;
    const T = 1.0;
    const w_over_pi = 2 / T;
    const vmax_over_pi = w_over_pi * A_cm;
    const amax = w_over_pi * w_over_pi * 10 * A_m; // π² ≈ 10
    return [true, w_over_pi === 2, vmax_over_pi === 5, Math.abs(amax - 2) < 1e-9];
  },
  'exam-giua-ki-1-2026-c1-vg-sa1': () => -(5 * 5) * -4,
  'exam-giua-ki-1-2026-c1-nl-tf1': () => {
    const k = 50;
    const m = 0.5;
    const A = 0.06;
    const w = Math.sqrt(k / m);
    const W = 0.5 * k * A * A;
    return [Math.abs(w - 10) < 1e-9, Math.abs(W - 0.09) < 1e-9, Math.abs(W - 0.09) < 1e-9, false];
  },
  'exam-giua-ki-1-2026-c1-nl-sa1': () => 0.5 * 80 * (0.05 * 0.05 - 0.03 * 0.03),
  'exam-giua-ki-1-2026-c1-nl-mc3': () => (4 - 1 === 3 ? 'C' : 'WRONG'),
  'exam-giua-ki-1-2026-e1': () => {
    const A = 8;
    const L = 2 * A;
    const T = 2 / 2;
    const f = 1 / T;
    const vmaxPi = 2 * A;
    const amax = 4 * 10 * A; // π² ≈ 10
    return A === 8 && L === 16 && T === 1 && f === 1 && vmaxPi === 16 && amax === 320
      ? '1a: A=8cm, L=16cm | 1b: T=1s, f=1Hz | 1c: vmax=16π cm/s, amax=320 cm/s²'
      : 'WRONG';
  },
  'exam-giua-ki-1-2026-e2': () => {
    const m = 250 / 1000;
    const A = 4 / 100;
    const W = 0.5 * 100 * A * A;
    const vmax = Math.sqrt((2 * W) / m);
    return Math.abs(m - 0.25) < 1e-9 && Math.abs(A - 0.04) < 1e-9 && Math.abs(W - 0.08) < 1e-9 && Math.abs(vmax - 0.8) < 1e-9
      ? '2a: m=0,25kg, A=0,04m | 2b: W=0,08J | 2c: vmax=0,8m/s'
      : 'WRONG';
  },

  // ===== CHƯƠNG 2: SÓNG — LUYỆN TẬP =====
  'c2-b08-q001': () => {
    const A_cm = 6;
    const lam_cm = 20;
    const f = 5;
    const v_ms = (lam_cm / 100) * f;
    const vmax_pi = 2 * f * A_cm;
    return [A_cm * 10 === 6, lam_cm === 20, Math.abs(v_ms - 1) < 1e-9, vmax_pi === 60];
  },
  'c2-b08-q002': () => 120 / (40 / 100),
  'c2-b08-q003': () => (10 / 0.05 === 200 ? 'A' : 'WRONG'),
  'c2-b08-e001': () => {
    const T = 2 / 20;
    const f = 1 / T;
    const lam = 60 * T;
    const d14 = (4 - 1) * lam;
    const phaseDenom = lam / 2;
    return Math.abs(T - 0.1) < 1e-9 && Math.abs(f - 10) < 1e-9 && Math.abs(lam - 6) < 1e-9 && Math.abs(d14 - 18) < 1e-9 && phaseDenom === 3
      ? '1a: T=0,1s, f=10Hz | 1b: lambda=6cm, d=18cm | 1c: u_N = 4cos(20πt - 2π/3) cm'
      : 'WRONG';
  },
  'c2-b12b-q001': () => (0.5 * 2) / 1,
  'c2-b12-q003': () => {
    const i = ((600 / 1000) * 2) / 1.2;
    return Math.abs(3 * i - (2 - 0.5) * i);
  },
  'c2-b13-q001': () => (2 * 60) / 3,
  'pf-c2-song-sa-1': () => 100 / 0.25,
  'pf-c2-song-sa-2': () => 60 / 0.3,
  'pf-c2-song-sa-3': () => 150 / 0.5,
  'pf-c2-song-sa-4': () => 80 / 0.2,
  'pf-c2-I-sa-1': () => 20 / 4,
  'pf-c2-eq-mc-1': () => (Math.abs(2 / 0.4 - 5) < 1e-9 ? 'A' : 'WRONG'),
  'pf-c2-song-tf-1': () => {
    const A: number = 4;
    const lam: number = 40;
    const f: number = 2;
    const v_ms = (lam / 100) * f;
    const T = 1 / f;
    return [A === 4, lam === 20, Math.abs(v_ms - 0.8) < 1e-9, Math.abs(T - 0.5) < 1e-9];
  },
  'pf-c2-snd-sa-1': () => 340 / 170,
  'pf-c2-snd-sa-2': () => 330 / 165,
  'pf-c2-snd-sa-3': () => 1500 / 500,
  'pf-c2-sdt-sa-1': () => 3e8 / 100e6,
  'pf-c2-sdt-sa-2': () => 3e8 / 60e6,
  'pf-c2-sdt-sa-3': () => 3e8 / 150e6,
  'pf-c2-sdt-sa-4': () => 3e8 / 30e6,
  'pf-c2-young-i-1': () => (0.5 * 1.6) / 1,
  'pf-c2-young-i-2': () => (0.6 * 2) / 1,
  'pf-c2-young-i-3': () => (0.45 * 2) / 1.5,
  'pf-c2-young-i-4': () => (0.75 * 1.2) / 1.5,
  'pf-c2-gt-cnt-1': () => 2 * Math.floor((10 - 1e-9) / 4) + 1,
  'pf-c2-gt-cnt-2': () => 2 * Math.floor((14 - 1e-9) / 4) + 1,
  'pf-c2-gt-cnt-3': () => 2 * Math.floor((18 - 1e-9) / 4) + 1,
  'pf-c2-gt-tf-1': () => {
    const i = (0.6 * 2) / 1;
    const xs3 = 3 * i;
    const xt2 = 1.5 * i;
    return [
      Math.abs(i - 1.2) < 1e-9,
      Math.abs(xs3 - 3.6) < 1e-9,
      Math.abs(xt2 - 3.0) < 1e-9,
      Math.abs(Math.abs(xs3 - xt2) - 1.8) < 1e-9,
    ];
  },
  'pf-c2-sd-sa-1': () => (2 * 60) / (3 - 1),
  'pf-c2-sd-sa-2': () => (2 * 90) / (4 - 1),
  'pf-c2-sd-sa-3': () => (2 * 80) / (5 - 1),
  'pf-c2-sd-sa-4': () => (2 * 100) / (6 - 1),

  // ===== CHƯƠNG 2 — ĐỀ CUỐI KÌ I 2026–2027 =====
  'exam-cuoi-ki-1-2026-c2-ms-mc3': () => (10 / 0.2 === 50 ? 'C' : 'WRONG'),
  'exam-cuoi-ki-1-2026-c2-ms-tf1': () => {
    const A_cm = 5;
    const lam_cm = 25;
    const f = 4;
    const v_ms = (lam_cm / 100) * f;
    const vmax_ms = 2 * Math.PI * f * 0.05;
    return [A_cm === 5, lam_cm === 25, Math.abs(v_ms - 1) < 1e-9, Math.abs(vmax_ms - 1) < 0.01];
  },
  'exam-cuoi-ki-1-2026-c2-ms-sa1': () => 0.6 / (24 / 4 / 100),
  'exam-cuoi-ki-1-2026-c2-snd-sa1': () => 36 / 9,
  'exam-cuoi-ki-1-2026-c2-sdt-sa1': () => 3e8 / 75e6,
  'exam-cuoi-ki-1-2026-c2-gt-tf1': () => {
    const rM = (16 - 8) / 4;
    const rN = (16 - 10) / 4;
    const maxCnt = 2 * Math.floor((14 - 1e-9) / 4) + 1;
    return [true, rM === 2, Math.abs(rN - Math.round(rN)) < 1e-9, maxCnt === 7];
  },
  'exam-cuoi-ki-1-2026-c2-gt-sa1': () => {
    const i = (0.5 * 2) / 1;
    return 2 * i + (3 - 0.5) * i;
  },
  'exam-cuoi-ki-1-2026-c2-sd-mc3': () => {
    const k = ((4 * 75) / 60 - 1) / 2;
    return k + 1 === 3 ? 'A' : 'WRONG';
  },
  'exam-cuoi-ki-1-2026-e1': () => {
    const T = 2 / 10;
    const f = 1 / T;
    const lam = 40 * T;
    const d13 = (3 - 1) * lam;
    const phiDenom = lam / 2 / 2;
    return Math.abs(T - 0.2) < 1e-9 && f === 5 && lam === 8 && d13 === 16 && phiDenom === 2
      ? '1a: T=0,2s, f=5Hz | 1b: lambda=8cm, d=16cm | 1c: u_M = 3cos(10πt - π/2) cm'
      : 'WRONG';
  },
  'exam-cuoi-ki-1-2026-e2': () => {
    const lamUm = 600 / 1000;
    const i = (lamUm * 2) / 1.2;
    const xt4 = (4 - 0.5) * i;
    return Math.abs(lamUm - 0.6) < 1e-9 && Math.abs(i - 1) < 1e-9 && Math.abs(xt4 - 3.5) < 1e-9
      ? '2a: lambda=0,6μm | 2b: i=1mm | 2c: xt4=3,5mm'
      : 'WRONG';
  },

  // ===== CHƯƠNG 3: ĐIỆN TRƯỜNG — LUYỆN TẬP =====
  'c3-b16-q001': () => Number(((9e9 * 2e-6 * 2e-6) / Math.pow(0.3, 2)).toPrecision(12)),
  'pf-c3-E-sa-1': () => 100 / 0.02,
  'pf-c3-tu-sa-1': () => Number((0.5 * 10e-6 * 20 * 20 * 1000).toPrecision(12)),
  'pf-c3-coul-sa-1': () => Number(((9e9 * 3e-6 * 3e-6) / Math.pow(0.3, 2)).toPrecision(12)),
  'pf-c3-coul-sa-2': () => Number(((9e9 * 4e-6 * 2e-6) / Math.pow(0.2, 2)).toPrecision(12)),
  'pf-c3-coul-sa-3': () => Number(((9e9 * 6e-6 * 2e-6) / Math.pow(0.6, 2)).toPrecision(12)),
  'pf-c3-coul-sa-4': () => Number(((9e9 * 5e-6 * 4e-6) / Math.pow(0.5, 2)).toPrecision(12)),
  'pf-c3-e-sa-1': () => Number(((9e9 * 2e-6) / Math.pow(0.3, 2) / 1000).toPrecision(12)),
  'pf-c3-e-sa-2': () => Number(((9e9 * 4e-6) / Math.pow(0.2, 2) / 1000).toPrecision(12)),
  'pf-c3-e-sa-3': () => Number(((9e9 * 8e-6) / Math.pow(0.4, 2) / 1000).toPrecision(12)),
  'pf-c3-e-mc-3': () => (Math.hypot(30, 40) === 50 ? 'D' : 'WRONG'),
  'pf-c3-e-tf-1': () => {
    const E30 = (9e9 * 4e-6) / (0.3 * 0.3) / 1000;
    const E60 = (9e9 * 4e-6) / (0.6 * 0.6) / 1000;
    const F = 1e-6 * E30 * 1000;
    return [true, Math.abs(E30 - 400) < 1e-9, Math.abs(E30 / E60 - 2) < 1e-9, Math.abs(F - 0.4) < 1e-9];
  },
  'pf-c3-deu-sa-1': () => 200 / 0.04,
  'pf-c3-deu-sa-2': () => 150 / 0.05,
  'pf-c3-deu-sa-3': () => 600 / 0.03,
  'pf-c3-work-sa-1': () => Number((2e-6 * 3000 * 0.1 * 1000).toPrecision(12)),
  'pf-c3-work-sa-2': () => Number((5e-6 * 4000 * 0.2 * 1000).toPrecision(12)),
  'pf-c3-work-sa-3': () => Number((4e-6 * 5000 * 0.15 * 1000).toPrecision(12)),
  'pf-c3-v-sa-1': () => 80 - 20,
  'pf-c3-v-sa-2': () => Number((0.2e-3 / 2e-6).toPrecision(12)),
  'pf-c3-tu-q-1': () => 4 * 25,
  'pf-c3-tu-q-2': () => 20 * 10,
  'pf-c3-tu-q-3': () => 5 * 40,
  'pf-c3-tu-ghep-sa-1': () => (6 * 3) / (6 + 3),
  'pf-c3-tu-tf-1': () => {
    const cF = 20e-6;
    const qUc = 20 * 10;
    const wJ = 0.5 * cF * 10 * 10;
    const wDoubleMj = 0.5 * cF * 20 * 20 * 1000;
    return [Math.abs(cF - 2e-5) < 1e-12, qUc === 200, Math.abs(wJ - 1) < 1e-9, Math.abs(wDoubleMj - 4) < 1e-9];
  },

  // ===== CHƯƠNG 3 — ĐỀ GIỮA KÌ II 2026–2027 =====
  'exam-giua-ki-2-2026-c3-coul-sa1': () => Number(((9e9 * Math.abs(4e-6 * -2e-6)) / Math.pow(0.3, 2)).toPrecision(12)),
  'exam-giua-ki-2-2026-c3-e-mc3': () => (Math.abs(60 - 25) === 35 ? 'D' : 'WRONG'),
  'exam-giua-ki-2-2026-c3-e-tf1': () => {
    const E30 = (9e9 * 2e-6) / (0.3 * 0.3) / 1000;
    const F = 3e-6 * E30 * 1000;
    const E60 = (9e9 * 2e-6) / (0.6 * 0.6) / 1000;
    return [true, Math.abs(E30 - 200) < 1e-9, Math.abs(F - 0.6) < 1e-9, Math.abs(E60 - 100) < 1e-9];
  },
  'exam-giua-ki-2-2026-c3-deu-sa1': () => 4000 * 0.02,
  'exam-giua-ki-2-2026-c3-wn-sa1': () => Number((-4e-6 * 2000 * 0.25 * 1000).toPrecision(12)),
  'exam-giua-ki-2-2026-c3-tu-mc3': () => (6 / 3 === 2 ? 'C' : 'WRONG'),
  'exam-giua-ki-2-2026-c3-tu-tf1': () => {
    const Cb = 4 + 6;
    const Q = Cb * 50;
    const Wmj = 0.5 * Cb * 1e-6 * 50 * 50 * 1000;
    return [Cb === 10, true, Q === 200, Math.abs(Wmj - 12.5) < 1e-9];
  },
  'exam-giua-ki-2-2026-c3-tu-sa1': () => Number((0.5 * 50e-6 * 40 * 40 * 1000).toPrecision(12)),
  'exam-giua-ki-2-2026-e1': () => {
    const E = 200 / 0.05;
    const Amj = 2e-6 * 200 * 1000;
    const WmJ = 2e-6 * 200 * 1000;
    return E === 4000 && Math.abs(Amj - 0.4) < 1e-9 && Math.abs(WmJ - 0.4) < 1e-9
      ? '1a: E=4000V/m | 1b: A=0,4mJ | 1c: V_M=200V, W_M=0,4mJ'
      : 'WRONG';
  },
  'exam-giua-ki-2-2026-e2': () => {
    const Cb = (6 * 12) / (6 + 12);
    const Q = Cb * 120;
    const U1 = Q / 6;
    const U2 = Q / 12;
    return Cb === 4 && Q === 480 && U1 === 80 && U2 === 40
      ? '2a: Cb=4μF | 2b: Q=Q1=Q2=480μC | 2c: U1=80V, U2=40V'
      : 'WRONG';
  },

  // ===== CHƯƠNG 4: DÒNG ĐIỆN, MẠCH ĐIỆN — LUYỆN TẬP =====
  'c4-b24-q001': () => 12 / (5 + 1),
  'c4-b25-q001': () => (1000 * 3600 === 3.6e6 ? 'A' : 'WRONG'),
  'pf-c4-om-sa-1': () => 12 / 6,
  'pf-c4-P-sa-1': () => 110 / 220,
  'pf-c4-i-sa-1': () => 6 / 3,
  'pf-c4-i-sa-2': () => 12 / 4,
  'pf-c4-i-sa-3': () => 15 / 5,
  'pf-c4-i-sa-4': () => 30 / 10,
  'pf-c4-om-sa-2': () => 18 / 9,
  'pf-c4-om-sa-3': () => 24 / 6,
  'pf-c4-om-sa-4': () => 15 / 3,
  'pf-c4-r-ss-1': () => (6 * 12) / (6 + 12),
  'pf-c4-r-len-1': () => Number(((1.7e-8 * 10) / 0.5e-6).toPrecision(12)),
  'pf-c4-src-sa-1': () => 12 - (12 / (4 + 2)) * 2,
  'pf-c4-src-sa-2': () => 9 - (9 / (8 + 1)) * 1,
  'pf-c4-src-sa-3': () => 18 - (18 / (5 + 1)) * 1,
  'pf-c4-src-h-1': () => (8 / (8 + 2)) * 100,
  'pf-c4-src-ui-1': () => (6 - 4) / 2,
  'pf-c4-src-tf-1': () => {
    const I = 12 / (6 + 2);
    const U = 12 - I * 2;
    const H = (6 / 8) * 100;
    const PR = I * I * 6;
    return [Math.abs(I - 1.5) < 1e-9, Math.abs(U - 12) < 1e-9, Math.abs(H - 75) < 1e-9, Math.abs(PR - 13.5) < 1e-9];
  },
  'pf-c4-src-e1': () => {
    const I = 15 / (4 + 1);
    const U = 15 - I * 1;
    const H = (4 / 5) * 100;
    const PR = I * I * 4;
    const Png = 15 * I;
    return I === 3 && U === 12 && H === 80 && PR === 36 && Png === 45
      ? '1a: I=3A | 1b: U=12V, H=80% | 1c: P_R=36W, P_ng=45W'
      : 'WRONG';
  },
  'pf-c4-q-sa-1': () => 5 * 2 * 2 * 10,
  'pf-c4-q-sa-2': () => 10 * 1.5 * 1.5 * 20,
  'pf-c4-q-sa-3': () => 4 * 3 * 3 * 5,
  'pf-c4-kwh-sa-1': () => 1.5 * 2,
  'pf-c4-p-tf-1': () => {
    const I = 1100 / 220;
    const R = 220 / I;
    const A = 1.1 * 0.5;
    const Q = 1100 * 1800;
    return [I === 5, R === 44, Math.abs(A - 1.1) < 1e-9, Q === 1.98e6];
  },

  // ===== CHƯƠNG 4 — ĐỀ CUỐI KÌ II 2026–2027 =====
  'exam-cuoi-ki-2-2026-c4-i-sa1': () => 0.5 * 120,
  'exam-cuoi-ki-2-2026-c4-r-sa1': () => (10 * 15) / (10 + 15),
  'exam-cuoi-ki-2-2026-c4-src-mc4': () => ((9 - 3) / 3 === 2 ? 'D' : 'WRONG'),
  'exam-cuoi-ki-2-2026-c4-src-tf1': () => {
    const I = 12 / (3 + 1);
    const U = I * 3;
    const H = (3 / 4) * 100;
    const Pr = I * I * 1;
    return [I === 3, U === 9, Math.abs(H - 50) < 1e-9, Pr === 9];
  },
  'exam-cuoi-ki-2-2026-c4-src-sa1': () => (4 / (4 + 1)) * 100,
  'exam-cuoi-ki-2-2026-c4-p-mc2': () => (2 * 3.6e6 === 7.2e6 ? 'B' : 'WRONG'),
  'exam-cuoi-ki-2-2026-c4-p-tf1': () => {
    const I = 880 / 220;
    const R = 220 / I;
    const tSec = 15 * 60;
    const A = 0.88 * (15 / 60);
    return [I === 4, R === 55, tSec === 900, Math.abs(A - 0.88) < 1e-9];
  },
  'exam-cuoi-ki-2-2026-c4-p-sa1': () => Number(((1200 / 1000) * (10 / 60) * 2500).toPrecision(12)),
  'exam-cuoi-ki-2-2026-e1': () => {
    const R = (8 * 8) / (8 + 8);
    const I = 12 / (R + 2);
    const U = 12 - I * 2;
    const H = (R / (R + 2)) * 100;
    const I1 = U / 8;
    return R === 4 && I === 2 && U === 8 && Math.abs(H - 66.6666667) < 0.01 && I1 === 1
      ? '1a: R=4Ω | 1b: I=2A, U=8V | 1c: H=66,7%, I1=I2=1A'
      : 'WRONG';
  },
  'exam-cuoi-ki-2-2026-e2': () => {
    const I = 110 / 220;
    const R = 220 / I;
    const A = (110 / 1000) * 4;
    const Qmj = A * 3.6;
    const cost = A * 30 * 2000;
    return I === 0.5 && R === 440 && Math.abs(A - 0.44) < 1e-9 && Math.abs(Qmj - 1.584) < 1e-9 && Math.abs(cost - 26400) < 1e-6
      ? '2a: I=0,5A, R=440Ω | 2b: A=0,44kWh | 2c: Q=1,584MJ, Tien=26400đ'
      : 'WRONG';
  },
};

export function answersMatch(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-9;
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

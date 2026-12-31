/* =========================================================
   Toán 11 · Kết nối tri thức (GDPT 2018) — Vanilla ES6+ SPA
   Prefix lưu trữ độc lập: math11_kntt_
   Đồng bộ theme/font cùng domain: vatli11_theme, vatli11_font_scale
   Zero external 3D libs · Pure HTML5 2D Canvas · Full Offline
   ========================================================= */
(function (global) {
  'use strict';

  var STORAGE_PREFIX = 'math11_kntt_';
  var THEME_KEY = 'vatli11_theme';
  var FONT_SCALE_KEY = 'vatli11_font_scale';
  var LAST_SUBJECT_KEY = 'hoc11.lastSubject';
  var FONT_OPTIONS = [
    { value: 0.875, px: 14 },
    { value: 0.9375, px: 15 },
    { value: 1, px: 16 },
    { value: 1.0625, px: 17 },
    { value: 1.125, px: 18 },
    { value: 1.25, px: 20 },
    { value: 1.375, px: 22 }
  ];

  var TF_POINTS = [0, 0.1, 0.25, 0.5, 1.0];

  /* =========================================================
     Core Math / Grading / Solver Helpers (exported for tests)
     ========================================================= */
  function roundNum(val, digits) {
    var d = typeof digits === 'number' ? digits : 4;
    var f = Math.pow(10, d);
    return Math.round(val * f) / f;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b !== 0) {
      var t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function fmtVi(val, digits) {
    var n = typeof digits === 'number' ? roundNum(val, digits) : roundNum(val, 2);
    if (Object.is(n, -0)) n = 0;
    return String(n).replace('.', ',');
  }

  function fmtExam4(val) {
    var s = String(roundNum(val, 3)).replace('.', ',');
    if (s.length <= 4) return s;
    s = String(roundNum(val, 2)).replace('.', ',');
    if (s.length <= 4) return s;
    s = String(roundNum(val, 1)).replace('.', ',');
    if (s.length <= 4) return s;
    return String(Math.round(val));
  }

  function scoreTrueFalse(statements, userAnswers) {
    var matched = 0;
    for (var i = 0; i < statements.length; i++) {
      var lbl = statements[i].label;
      if (typeof userAnswers[lbl] === 'boolean' && userAnswers[lbl] === statements[i].answer) {
        matched++;
      }
    }
    return { matched: matched, total: statements.length, points: TF_POINTS[Math.min(matched, 4)] || 0 };
  }

  function parseNumericOrFraction(raw) {
    if (typeof raw !== 'string') return { ok: false, isFraction: false, value: NaN };
    var s = raw.trim().replace(/\s+/g, '');
    if (!s) return { ok: false, isFraction: false, value: NaN };
    var frac = s.match(/^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
    if (frac) {
      var num = parseFloat(frac[1].replace(',', '.'));
      var den = parseFloat(frac[2].replace(',', '.'));
      if (isFinite(num) && isFinite(den) && den !== 0) {
        return { ok: true, isFraction: true, value: num / den };
      }
      return { ok: false, isFraction: true, value: NaN };
    }
    var normalized = s.replace(',', '.');
    if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
      return { ok: false, isFraction: false, value: NaN };
    }
    var val = parseFloat(normalized);
    return { ok: isFinite(val), isFraction: false, value: val };
  }

  function checkShortAnswer(rawInput, expected, tolerance, isPracticeMode) {
    var tol = typeof tolerance === 'number' ? tolerance : 0.001;
    var parsed = parseNumericOrFraction(String(rawInput || ''));
    if (!parsed.ok) {
      return { ok: false, invalid: true, message: 'Vui lòng nhập số hợp lệ (VD: 0,5 hoặc -2).' };
    }
    var diff = Math.abs(parsed.value - expected);
    var examFormat = fmtExam4(expected);
    var cleanRaw = String(rawInput).trim();
    if (parsed.isFraction && !isPracticeMode) {
      return { ok: false, invalid: true, message: 'Khi thi thật chỉ nhập số thập phân tối đa 4 ký tự (VD: ' + examFormat + ').' };
    }
    if (diff <= tol) {
      if (parsed.isFraction && isPracticeMode) {
        return {
          ok: true,
          formatReminder: true,
          message: 'Tính đúng! Khi thi thật tô tối đa 4 ký tự: ' + examFormat
        };
      }
      if (cleanRaw.length > 4 && isPracticeMode) {
        return {
          ok: true,
          formatReminder: true,
          message: 'Tính đúng! Phiếu thi chỉ cho 4 ký tự, nên ghi gọn: ' + examFormat
        };
      }
      return { ok: true, formatReminder: false, message: 'Chính xác!' };
    }
    // Mild rounding check in practice mode
    if (isPracticeMode && diff <= Math.max(tol * 10, 0.05) && diff > tol) {
      return {
        ok: true,
        formatReminder: true,
        message: 'Gần đúng do làm tròn — đáp số chuẩn phiếu thi là ' + examFormat + '.'
      };
    }
    return { ok: false, invalid: false, message: 'Chưa chính xác. Xem lại lời giải bên dưới nhé.' };
  }

  function solveArithmeticProgression(u1, d, n) {
    u1 = Number(u1);
    d = Number(d);
    n = Math.floor(Number(n));
    if (!isFinite(u1) || !isFinite(d) || !isFinite(n) || n < 1) {
      return { error: 'Vui lòng nhập n là số nguyên dương (n ≥ 1).' };
    }
    var un = u1 + (n - 1) * d;
    var sn = (n * (u1 + un)) / 2;
    return { u1: u1, d: d, n: n, un: roundNum(un, 6), sn: roundNum(sn, 6) };
  }

  function solveGeometricProgression(u1, q, n) {
    u1 = Number(u1);
    q = Number(q);
    n = Math.floor(Number(n));
    if (!isFinite(u1) || !isFinite(q) || !isFinite(n) || n < 1) {
      return { error: 'Vui lòng nhập n là số nguyên dương (n ≥ 1).' };
    }
    var un = u1 * Math.pow(q, n - 1);
    var sn = q === 1 ? n * u1 : (u1 * (1 - Math.pow(q, n))) / (1 - q);
    var sInf = Math.abs(q) < 1 ? roundNum(u1 / (1 - q), 6) : null;
    return { u1: u1, q: q, n: n, un: roundNum(un, 6), sn: roundNum(sn, 6), sInf: sInf };
  }

  function solveGroupedStats(groups) {
    if (!Array.isArray(groups) || groups.length === 0) {
      return { error: 'Cần ít nhất 1 nhóm số liệu.' };
    }
    var clean = [];
    var n = 0;
    for (var i = 0; i < groups.length; i++) {
      var a = Number(groups[i].a);
      var b = Number(groups[i].b);
      var freq = Number(groups[i].n);
      if (!isFinite(a) || !isFinite(b) || b <= a || !isFinite(freq) || freq < 0) {
        return { error: 'Kiểm tra lại nhóm #' + (i + 1) + ': cần b > a và tần số ≥ 0.' };
      }
      n += freq;
      clean.push({ a: a, b: b, n: freq, x: (a + b) / 2, h: b - a, cf: n });
    }
    if (n <= 0) return { error: 'Tổng tần số (cỡ mẫu n) phải > 0.' };

    var weightedSum = 0;
    for (var j = 0; j < clean.length; j++) {
      weightedSum += clean[j].n * clean[j].x;
    }
    var mean = weightedSum / n;

    function quantile(targetPos) {
      var idx = 0;
      for (var k = 0; k < clean.length; k++) {
        if (clean[k].cf >= targetPos) {
          idx = k;
          break;
        }
      }
      var g = clean[idx];
      var C = idx === 0 ? 0 : clean[idx - 1].cf;
      var val = g.n === 0 ? g.a : g.a + ((targetPos - C) / g.n) * g.h;
      return { index: idx, group: g, C: C, value: roundNum(val, 4) };
    }

    var q1 = quantile(n / 4);
    var median = quantile(n / 2);
    var q3 = quantile((3 * n) / 4);

    var modeIdx = 0;
    for (var m = 1; m < clean.length; m++) {
      if (clean[m].n > clean[modeIdx].n) modeIdx = m;
    }
    var mg = clean[modeIdx];
    var nPrev = modeIdx === 0 ? 0 : clean[modeIdx - 1].n;
    var nNext = modeIdx === clean.length - 1 ? 0 : clean[modeIdx + 1].n;
    var d1 = mg.n - nPrev;
    var d2 = mg.n - nNext;
    var modeVal = d1 + d2 === 0 ? mg.x : mg.a + (d1 / (d1 + d2)) * mg.h;

    return {
      groups: clean,
      n: n,
      mean: roundNum(mean, 4),
      q1: q1,
      median: median,
      q3: q3,
      mode: { index: modeIdx, group: mg, nPrev: nPrev, nNext: nNext, value: roundNum(modeVal, 4) }
    };
  }

  var SPECIAL_TRIG_TEX = {
    0:   { s: '0', c: '1', t: '0', ct: '\\text{KXD}' },
    30:  { s: '\\frac{1}{2}', c: '\\frac{\\sqrt{3}}{2}', t: '\\frac{\\sqrt{3}}{3}', ct: '\\sqrt{3}' },
    45:  { s: '\\frac{\\sqrt{2}}{2}', c: '\\frac{\\sqrt{2}}{2}', t: '1', ct: '1' },
    60:  { s: '\\frac{\\sqrt{3}}{2}', c: '\\frac{1}{2}', t: '\\sqrt{3}', ct: '\\frac{\\sqrt{3}}{3}' },
    90:  { s: '1', c: '0', t: '\\text{KXD}', ct: '0' },
    120: { s: '\\frac{\\sqrt{3}}{2}', c: '-\\frac{1}{2}', t: '-\\sqrt{3}', ct: '-\\frac{\\sqrt{3}}{3}' },
    135: { s: '\\frac{\\sqrt{2}}{2}', c: '-\\frac{\\sqrt{2}}{2}', t: '-1', ct: '-1' },
    150: { s: '\\frac{1}{2}', c: '-\\frac{\\sqrt{3}}{2}', t: '-\\frac{\\sqrt{3}}{3}', ct: '-\\sqrt{3}' },
    180: { s: '0', c: '-1', t: '0', ct: '\\text{KXD}' },
    210: { s: '-\\frac{1}{2}', c: '-\\frac{\\sqrt{3}}{2}', t: '\\frac{\\sqrt{3}}{3}', ct: '\\sqrt{3}' },
    225: { s: '-\\frac{\\sqrt{2}}{2}', c: '-\\frac{\\sqrt{2}}{2}', t: '1', ct: '1' },
    240: { s: '-\\frac{\\sqrt{3}}{2}', c: '-\\frac{1}{2}', t: '\\sqrt{3}', ct: '\\frac{\\sqrt{3}}{3}' },
    270: { s: '-1', c: '0', t: '\\text{KXD}', ct: '0' },
    300: { s: '-\\frac{\\sqrt{3}}{2}', c: '\\frac{1}{2}', t: '-\\sqrt{3}', ct: '-\\frac{\\sqrt{3}}{3}' },
    315: { s: '-\\frac{\\sqrt{2}}{2}', c: '\\frac{\\sqrt{2}}{2}', t: '-1', ct: '-1' },
    330: { s: '-\\frac{1}{2}', c: '\\frac{\\sqrt{3}}{2}', t: '-\\frac{\\sqrt{3}}{3}', ct: '-\\sqrt{3}' }
  };

  function convertAngle(value, unit) {
    var v = Number(value);
    if (!isFinite(v)) return null;
    var deg = unit === 'rad' ? (v * 180) / Math.PI : v;
    var rad = unit === 'rad' ? v : (v * Math.PI) / 180;
    // Exact π fraction if close to a rational multiple with denom <= 12
    var ratio = deg / 180;
    var piText = fmtVi(rad, 4) + ' rad';
    var denoms = [1, 2, 3, 4, 6, 12];
    for (var i = 0; i < denoms.length; i++) {
      var den = denoms[i];
      var num = Math.round(ratio * den);
      if (Math.abs(ratio - num / den) < 1e-6) {
        var g = gcd(num, den);
        var rn = num / g;
        var rd = den / g;
        if (rn === 0) piText = '0';
        else if (rd === 1) piText = rn === 1 ? 'π' : rn === -1 ? '-π' : rn + 'π';
        else piText = (rn === 1 ? '' : rn === -1 ? '-' : rn) + 'π/' + rd;
        break;
      }
    }
    var sinV = Math.sin(rad);
    var cosV = Math.cos(rad);
    var tanV = Math.abs(cosV) < 1e-9 ? null : sinV / cosV;
    var cotV = Math.abs(sinV) < 1e-9 ? null : cosV / sinV;
    var degMod = ((deg % 360) + 360) % 360;
    var exact = null;
    var specialKeys = Object.keys(SPECIAL_TRIG_TEX);
    for (var si = 0; si < specialKeys.length; si++) {
      var sk = Number(specialKeys[si]);
      if (Math.abs(degMod - sk) < 1e-4) { exact = SPECIAL_TRIG_TEX[sk]; break; }
    }
    return {
      deg: roundNum(deg, 3),
      rad: roundNum(rad, 5),
      piText: piText,
      sin: sinV,
      cos: cosV,
      tan: tanV,
      cot: cotV,
      sinTex: exact ? exact.s : fmtVi(sinV, 4),
      cosTex: exact ? exact.c : fmtVi(cosV, 4),
      tanTex: exact ? exact.t : (tanV === null ? '\\text{KXD}' : fmtVi(tanV, 4)),
      cotTex: exact ? exact.ct : (cotV === null ? '\\text{KXD}' : fmtVi(cotV, 4))
    };
  }

  /* =========================================================
     3D Geometry Models — Outward-CCW Face Normals (Verified)
     Right-handed: X right, Y up, Z toward viewer
     ========================================================= */
  function vecSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vecCross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function vecDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function computeFaceNormal(pts) {
    var e1 = vecSub(pts[1], pts[0]);
    var e2 = vecSub(pts[2], pts[0]);
    return vecCross(e1, e2);
  }

  var GEOMETRY_MODELS = {
    tetra: {
      name: 'Tứ diện / Chóp đều S.ABC',
      vertices: {
        S: [0, 1.35, 0],
        A: [-1.17, -0.8, 0.68],
        B: [1.17, -0.8, 0.68],
        C: [0, -0.8, -1.35]
      },
      faces: [
        ['A', 'C', 'B'],
        ['S', 'A', 'B'],
        ['S', 'B', 'C'],
        ['S', 'C', 'A']
      ],
      altitude: ['S', 'O'],
      extraPoints: { O: [0, -0.8, 0], E: [0.585, -0.8, -0.335], F: [0.35, -0.1, -0.2] },
      auxO: [['A', 'O'], ['B', 'O'], ['C', 'O']],
      angleTri: ['S', 'O', 'A'],
      sectionPoly: [
        [-0.585, 0.275, 0.34],
        [0.585, 0.275, 0.34],
        [0, 0.275, -0.675]
      ]
    },
    pyr_sa: {
      name: 'Chóp S.ABCD (SA ⊥ đáy)',
      vertices: {
        S: [-1.1, 1.35, -0.85],
        A: [-1.1, -0.85, -0.85],
        B: [1.1, -0.85, -0.85],
        C: [1.1, -0.85, 0.85],
        D: [-1.1, -0.85, 0.85]
      },
      faces: [
        ['A', 'B', 'C', 'D'],
        ['S', 'A', 'D'],
        ['S', 'D', 'C'],
        ['S', 'C', 'B'],
        ['S', 'B', 'A']
      ],
      altitude: ['S', 'A'],
      extraPoints: { O: [0, -0.85, 0], E: [0, -0.85, 0.85], F: [-0.55, 0.25, 0] },
      auxO: [['A', 'C'], ['B', 'D']],
      angleTri: ['S', 'A', 'C'],
      sectionPoly: [
        [-1.1, 0.25, -0.85],
        [0, 0.25, -0.85],
        [0, 0.25, 0.85],
        [-1.1, 0.25, 0.85]
      ]
    },
    pyr_reg: {
      name: 'Chóp đều S.ABCD (SO ⊥ đáy)',
      vertices: {
        S: [0, 1.35, 0],
        A: [-1.1, -0.85, -0.85],
        B: [1.1, -0.85, -0.85],
        C: [1.1, -0.85, 0.85],
        D: [-1.1, -0.85, 0.85]
      },
      faces: [
        ['A', 'B', 'C', 'D'],
        ['S', 'A', 'D'],
        ['S', 'D', 'C'],
        ['S', 'C', 'B'],
        ['S', 'B', 'A']
      ],
      altitude: ['S', 'O'],
      extraPoints: { O: [0, -0.85, 0], E: [0, -0.85, 0.85], F: [0, -0.5642, 0.7396] },
      auxO: [['A', 'C'], ['B', 'D']],
      angleTri: ['S', 'O', 'C'],
      sectionPoly: [
        [-0.55, 0.25, -0.425],
        [0.55, 0.25, -0.425],
        [0.55, 0.25, 0.425],
        [-0.55, 0.25, 0.425]
      ]
    },
    prism: {
      name: 'Lăng trụ đứng ABC.A\'B\'C\'',
      vertices: {
        A: [-1.15, -0.95, 0.66],
        B: [1.15, -0.95, 0.66],
        C: [0, -0.95, -1.32],
        "A'": [-1.15, 1.05, 0.66],
        "B'": [1.15, 1.05, 0.66],
        "C'": [0, 1.05, -1.32]
      },
      faces: [
        ['A', 'C', 'B'],
        ["A'", "B'", "C'"],
        ['A', 'B', "B'", "A'"],
        ['B', 'C', "C'", "B'"],
        ['C', 'A', "A'", "C'"]
      ],
      altitude: ["A'", 'A'],
      extraPoints: { O: [0, -0.95, 0], E: [0.575, -0.95, -0.33], F: [0, 0.05, 0] },
      auxO: [['A', 'E'], ["A'", 'E']],
      angleTri: ["A'", 'A', 'B'],
      sectionPoly: [
        [-1.15, 0.05, 0.66],
        [1.15, 0.05, 0.66],
        [0, 0.05, -1.32]
      ]
    },
    box: {
      name: 'Hình hộp chữ nhật ABCD.A\'B\'C\'D\'',
      vertices: {
        A: [-1.15, -0.85, -0.78],
        B: [1.15, -0.85, -0.78],
        C: [1.15, -0.85, 0.78],
        D: [-1.15, -0.85, 0.78],
        "A'": [-1.15, 0.85, -0.78],
        "B'": [1.15, 0.85, -0.78],
        "C'": [1.15, 0.85, 0.78],
        "D'": [-1.15, 0.85, 0.78]
      },
      faces: [
        ['A', 'B', 'C', 'D'],
        ["A'", "D'", "C'", "B'"],
        ['D', 'C', "C'", "D'"],
        ['C', 'B', "B'", "C'"],
        ['B', 'A', "A'", "B'"],
        ['A', 'D', "D'", "A'"]
      ],
      altitude: ["A'", 'A'],
      extraPoints: { O: [0, -0.85, 0], E: [1.15, -0.85, 0], F: [0, 0, 0] },
      auxO: [['A', 'C'], ['B', 'D']],
      angleTri: ["A'", 'A', 'C'],
      sectionPoly: [
        [-1.15, 0, -0.78],
        [1.15, 0, -0.78],
        [1.15, 0, 0.78],
        [-1.15, 0, 0.78]
      ]
    }
  };

  /* 5 mô hình "Hướng dẫn kẻ hình từng bước" */
  var CONSTRUCTION_GUIDES = [
    {
      id: 'intersection',
      title: '1. Giao tuyến & giao điểm',
      defaultModel: 'pyr_sa',
      steps: [
        'Bước 1: Xác định hai mặt phẳng cần tìm giao tuyến (VD: $(SAC)$ và $(SBD)$) và nhận điểm chung thứ nhất $S$.',
        'Bước 2: Trong mặt phẳng đáy, nối hai đường chéo $AC$ và $BD$ cắt nhau tại điểm $O$.',
        'Bước 3: Nối $SO$ — đó chính là giao tuyến của $(SAC)$ và $(SBD)$!'
      ]
    },
    {
      id: 'section',
      title: '2. Dựng thiết diện song song',
      defaultModel: 'pyr_reg',
      steps: [
        'Bước 1: Chọn mặt phẳng cắt đi qua trung điểm $M$ trên cạnh bên $SA$ và song song với đáy.',
        'Bước 2: Lần lượt kẻ các đường thẳng song song với các cạnh đáy qua các mặt bên.',
        'Bước 3: Nối khép kín đa giác thiết diện (tô màu xanh nhạt bán trong suốt trên hình).'
      ]
    },
    {
      id: 'angle',
      title: '3. Góc đường xiên & mặt đáy',
      defaultModel: 'pyr_sa',
      steps: [
        'Bước 1: Tìm giao điểm của cạnh bên (VD: $SC$) với đáy tại $C$.',
        'Bước 2: Hạ đường cao $SA \\perp (ABCD)$ tại chân $A$. Nối hình chiếu $AC$.',
        'Bước 3: Tam giác $SAC$ vuông tại $A$; góc cần tìm là $\\widehat{SCA}$ (tô sáng cam nhạt).'
      ]
    },
    {
      id: 'dihedral',
      title: '4. Góc phẳng nhị diện / 2 mặt',
      defaultModel: 'pyr_reg',
      steps: [
        'Bước 1: Xác định giao tuyến $CD$ của mặt bên $(SCD)$ và mặt đáy $(ABCD)$.',
        'Bước 2: Từ chân đường cao $O$, kẻ $OE \\perp CD$ (trung điểm $CD$).',
        'Bước 3: Nối $SE$ ($SE \\perp CD$ theo định lí 3 đường vuông góc). Góc cần tìm là $\\widehat{SEO}$.'
      ]
    },
    {
      id: 'distance',
      title: '5. Khoảng cách 3 nét kẻ',
      defaultModel: 'pyr_reg',
      steps: [
        'Bước 1: Nét 1 ở đáy — từ chân đường cao $O$, kẻ $OE \\perp CD$ (độ dài $k$).',
        'Bước 2: Nét 2 — nối đỉnh $S$ với $E$ ($h = SO$).',
        'Bước 3: Nét 3 — kẻ $OF \\perp SE$. Khi đó $OF = d(O, (SCD))$ và $\\frac{1}{d^2} = \\frac{1}{h^2} + \\frac{1}{k^2}$.'
      ]
    }
  ];

  /* Parametric Generator ("Bài tập tự đổi số") */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function buildFreqTableHtml(groups, unitLabel) {
    var head = '<th>' + (unitLabel || 'Nhóm') + '</th>';
    var row = '<td class="row-head">Tần số</td>';
    for (var i = 0; i < groups.length; i++) {
      head += '<th>$[' + groups[i].a + '; ' + groups[i].b + ')$</th>';
      row += '<td>$' + groups[i].n + '$</td>';
    }
    return '<table class="stats-table"><thead><tr>' + head + '</tr></thead><tbody><tr>' + row + '</tr></tbody></table>';
  }

  function fmtPolyQuad(x0, r) {
    var b = -(x0 + r);
    var c = x0 * r;
    var s = 'x^2';
    if (b !== 0) s += b > 0 ? ' + ' + (b === 1 ? '' : b) + 'x' : ' - ' + (b === -1 ? '' : -b) + 'x';
    if (c !== 0) s += c > 0 ? ' + ' + c : ' - ' + (-c);
    return s;
  }

  function fmtLin(k, v, b) {
    var s = (k === 1 ? '' : k === -1 ? '-' : k) + v;
    if (b !== 0) s += b > 0 ? ' + ' + b : ' - ' + (-b);
    return s;
  }

  function generateParametricQuestion(kind) {
    var types = [
      'csc_un', 'csc_sn', 'csn_un', 'lim_frac', 'log_eq', 'exp_eq',
      'prob_both', 'prob_atleast', 'deriv_at', 'pyr_vol',
      'stats_mean', 'stats_median', 'stats_quantile', 'stats_mode',
      'geo_thales', 'geo_menelaus', 'geo_section_area',
      'lim_csn_inf', 'lim_zero_over_zero', 'lim_inf_sqrt', 'cont_param',
      'exp_log_expr', 'explog_ineq', 'compound_interest',
      'geo_dist_3lines', 'geo_frustum_vol',
      'prob_union', 'prob_exact_one',
      'deriv_frac', 'deriv_accel',
      'trig_deg_rad_val', 'trig_count_roots', 'seq_system',
      'stats_5groups', 'lim_inf_conj', 'log_xy_expr',
      'pyr_rect_suite', 'deriv_tangent_kb', 'deriv_vmax'
    ];
    var pick = kind && types.indexOf(kind) !== -1 ? kind : types[randInt(0, types.length - 1)];
    var id = 'gen_' + pick + '_' + Date.now().toString(36) + randInt(10, 99);

    if (pick === 'trig_deg_rad_val') {
      var trigSet = [
        { deg: 30, radTex: '\\frac{\\pi}{6}', expr: '2\\sin^2\\alpha + 4\\cos^2\\alpha', ans: 3.5, explain: '$\\sin 30^\\circ = \\frac{1}{2}, \\cos 30^\\circ = \\frac{\\sqrt{3}}{2} \\Rightarrow 2\\cdot\\frac{1}{4} + 4\\cdot\\frac{3}{4} = 0{,}5 + 3 = 3{,}5$.' },
        { deg: 45, radTex: '\\frac{\\pi}{4}', expr: '4\\sin^2\\alpha + 2\\cos^2\\alpha', ans: 3, explain: '$\\sin^2 45^\\circ = \\cos^2 45^\\circ = \\frac{1}{2} \\Rightarrow 4\\cdot\\frac{1}{2} + 2\\cdot\\frac{1}{2} = 3$.' },
        { deg: 60, radTex: '\\frac{\\pi}{3}', expr: '4\\cos^2\\alpha + 3\\tan^2\\alpha', ans: 10, explain: '$\\cos 60^\\circ = \\frac{1}{2}, \\tan 60^\\circ = \\sqrt{3} \\Rightarrow 4\\cdot\\frac{1}{4} + 3\\cdot 3 = 10$.' },
        { deg: 120, radTex: '\\frac{2\\pi}{3}', expr: '4\\cos^2\\alpha + 2\\cos\\alpha', ans: 0, explain: '$\\cos 120^\\circ = -\\frac{1}{2} \\Rightarrow 4\\cdot\\frac{1}{4} + 2\\left(-\\frac{1}{2}\\right) = 1 - 1 = 0$.' },
        { deg: 150, radTex: '\\frac{5\\pi}{6}', expr: '6\\sin\\alpha + 4\\cos^2\\alpha', ans: 6, explain: '$\\sin 150^\\circ = \\frac{1}{2}, \\cos^2 150^\\circ = \\frac{3}{4} \\Rightarrow 3 + 3 = 6$.' },
        { deg: 135, radTex: '\\frac{3\\pi}{4}', expr: '2\\sin^2\\alpha - 3\\tan\\alpha', ans: 4, explain: '$\\sin^2 135^\\circ = \\frac{1}{2}, \\tan 135^\\circ = -1 \\Rightarrow 1 - (-3) = 4$.' }
      ];
      var ts = trigSet[randInt(0, trigSet.length - 1)];
      return {
        id: id, chapterId: 'ch1', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Đổi góc $\\alpha = ' + ts.deg + '^\\circ$ sang radian (được $' + ts.radTex + '$) rồi tính giá trị biểu thức $P = ' + ts.expr + '$.',
        answer: ts.ans, tolerance: 0.01,
        hint: 'Xác định đúng dấu $\\sin, \\cos, \\tan$ tại góc $\\alpha = ' + ts.deg + '^\\circ = ' + ts.radTex + '$.',
        trap: 'Nếu góc thuộc góc phần tư II ($90^\\circ < \\alpha < 180^\\circ$) thì $\\cos\\alpha < 0$ và $\\tan\\alpha < 0$!',
        explanation: ts.explain
      };
    }
    if (pick === 'trig_count_roots') {
      var tk = randInt(1, 3);
      var mList = [
        { tex: '\\frac{1}{2}', val: 0.5 },
        { tex: '-\\frac{1}{2}', val: -0.5 },
        { tex: '0', val: 0 },
        { tex: '\\frac{\\sqrt{2}}{2}', val: 0.707 },
        { tex: '-\\frac{3}{5}', val: -0.6 }
      ];
      var tm = mList[randInt(0, mList.length - 1)];
      var rootCnt = tm.val === 0 ? 2 * tk + 1 : 2 * tk;
      var kxTex = tk === 1 ? 'x' : tk + 'x';
      return {
        id: id, chapterId: 'ch1', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Phương trình $\\sin(' + kxTex + ') = ' + tm.tex + '$ có bao nhiêu nghiệm thuộc đoạn $[0; 2\\pi]$?',
        answer: rootCnt, tolerance: 0.01,
        hint: 'Đặt $t = ' + kxTex + ' \\in [0; ' + (2 * tk) + '\\pi]$ rồi đếm số giao điểm của $y = \\sin t$ với $y = ' + tm.tex + '$.',
        trap: tm.val === 0
          ? 'Đoạn **đóng** $[0; ' + (2 * tk) + '\\pi]$ lấy cả hai đầu mút $0$ và $' + (2 * tk) + '\\pi$ nên có $' + rootCnt + '$ nghiệm!'
          : 'Mỗi chu kì $2\\pi$ có $2$ nghiệm nên $' + tk + '$ chu kì có $' + rootCnt + '$ nghiệm.',
        explanation: 'Với $t = ' + kxTex + ' \\in [0; ' + (2 * tk) + '\\pi]$, đường ngang $y = ' + tm.tex + '$ cắt đồ thị $y = \\sin t$ tại đúng $' + rootCnt + '$ điểm phân biệt.'
      };
    }
    if (pick === 'seq_system') {
      if (randInt(0, 1) === 0) {
        var sqU1 = randInt(1, 6);
        var sqD = randInt(2, 5);
        var sqP = randInt(2, 4);
        var sqQ = sqP + randInt(2, 4);
        var sqUp = sqU1 + (sqP - 1) * sqD;
        var sqUq = sqU1 + (sqQ - 1) * sqD;
        var sqN = randInt(6, 10);
        var sqUn = sqU1 + (sqN - 1) * sqD;
        var sqSn = (sqN * (sqU1 + sqUn)) / 2;
        return {
          id: id, chapterId: 'ch2', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
          stem: 'Cho cấp số cộng $(u_n)$ thỏa $u_{' + sqP + '} = ' + sqUp + '$ và $u_{' + sqQ + '} = ' + sqUq + '$. Tính tổng $S_{' + sqN + '}$.',
          answer: sqSn, tolerance: 0.01,
          hint: 'Giải hệ tìm $d = \\frac{u_{' + sqQ + '} - u_{' + sqP + '}}{' + (sqQ - sqP) + '} = ' + sqD + '$ và $u_1 = u_{' + sqP + '} - ' + (sqP - 1) + 'd$.',
          trap: 'Đừng quên tìm đúng $u_1$ trước khi thế vào $S_{' + sqN + '} = \\frac{' + sqN + '(u_1 + u_{' + sqN + '})}{2}$.',
          explanation: 'Ta có $d = ' + sqD + ', u_1 = ' + sqU1 + ', u_{' + sqN + '} = ' + sqUn + ' \\Rightarrow S_{' + sqN + '} = \\frac{' + sqN + '(' + sqU1 + ' + ' + sqUn + ')}{2} = ' + sqSn + '$.'
        };
      }
      var gpU1 = randInt(1, 4);
      var gpQ = randInt(2, 3);
      var gpK = randInt(4, 5);
      var gpU3 = gpU1 * gpQ * gpQ;
      var gpUk = gpU1 * Math.pow(gpQ, gpK - 1);
      return {
        id: id, chapterId: 'ch2', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Cho cấp số nhân $(u_n)$ có các số hạng dương thỏa $u_1 = ' + gpU1 + '$ và $u_3 = ' + gpU3 + '$. Tính $u_{' + gpK + '}$.',
        answer: gpUk, tolerance: 0.01,
        hint: 'Dùng $q^2 = \\frac{u_3}{u_1}$ (chọn $q > 0$ do các số hạng dương).',
        trap: 'Số mũ trong $u_{' + gpK + '} = u_1\\cdot q^{' + (gpK - 1) + '}$ là $' + (gpK - 1) + '$, không phải $' + gpK + '$.',
        explanation: '$q^2 = \\frac{' + gpU3 + '}{' + gpU1 + '} = ' + (gpQ * gpQ) + ' \\Rightarrow q = ' + gpQ + ' \\Rightarrow u_{' + gpK + '} = ' + gpU1 + '\\cdot ' + gpQ + '^{' + (gpK - 1) + '} = ' + gpUk + '$.'
      };
    }
    if (pick === 'stats_5groups') {
      var st5A0 = randInt(0, 3) * 2;
      var st5H = 2;
      var st5Sets = [
        [4, 6, 12, 10, 8],
        [2, 4, 8, 4, 2],
        [2, 6, 8, 2, 2],
        [4, 8, 12, 8, 8],
        [1, 3, 8, 5, 3]
      ];
      var st5F = st5Sets[randInt(0, st5Sets.length - 1)];
      var st5Groups = [];
      for (var si = 0; si < 5; si++) {
        st5Groups.push({ a: st5A0 + si * st5H, b: st5A0 + (si + 1) * st5H, n: st5F[si] });
      }
      var st5Res = solveGroupedStats(st5Groups);
      var st5Modes = ['mean', 'median', 'q1', 'q3', 'mode'];
      var st5Ask = st5Modes[randInt(0, st5Modes.length - 1)];
      var st5Label = st5Ask === 'mean' ? 'số trung bình $\\bar{x}$'
        : st5Ask === 'median' ? 'trung vị $M_e$'
        : st5Ask === 'q1' ? 'tứ phân vị thứ nhất $Q_1$'
        : st5Ask === 'q3' ? 'tứ phân vị thứ ba $Q_3$'
        : 'mốt $M_o$';
      var st5Raw = st5Ask === 'mean' ? st5Res.mean : st5Res[st5Ask].value;
      var st5Ans = roundNum(st5Raw, 2);
      if (String(st5Ans).replace('.', ',').length > 4) st5Ans = roundNum(st5Raw, 1);
      var st5Exp = st5Ask === 'mean'
        ? '$\\bar{x} = \\frac{' + st5Res.groups.map(function (g) { return g.n + '\\cdot ' + g.x; }).join(' + ') + '}{' + st5Res.n + '} = ' + fmtVi(st5Res.mean, 2) + '$.'
        : st5Ask === 'mode'
          ? 'Nhóm mốt $[' + st5Res.mode.group.a + '; ' + st5Res.mode.group.b + ')$: $M_o = ' + st5Res.mode.group.a + ' + \\frac{' + (st5Res.mode.group.n - st5Res.mode.nPrev) + '}{' + ((st5Res.mode.group.n - st5Res.mode.nPrev) + (st5Res.mode.group.n - st5Res.mode.nNext)) + '}\\cdot ' + st5Res.mode.group.h + ' = ' + fmtVi(st5Res.mode.value, 2) + '$.'
          : 'Nhóm chứa: $[' + st5Res[st5Ask].group.a + '; ' + st5Res[st5Ask].group.b + ')$ ($C = ' + st5Res[st5Ask].C + ', n_m = ' + st5Res[st5Ask].group.n + '$) $\\Rightarrow$ giá trị $\\approx ' + fmtVi(st5Ans, 2) + '$.';
      return {
        id: id, chapterId: 'ch3', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Cho mẫu số liệu ghép nhóm gồm $5$ nhóm sau. Tính ' + st5Label + ' (làm tròn tối đa $2$ chữ số thập phân):',
        tableHtml: buildFreqTableHtml(st5Groups),
        answer: st5Ans, tolerance: 0.06,
        hint: 'Cỡ mẫu $n = ' + st5Res.n + '$, độ dài mỗi nhóm $h = ' + st5H + '$.',
        trap: 'Kiểm tra kĩ tần số tích lũy $C$ chỉ cộng các nhóm **đứng trước** nhóm đang xét.',
        explanation: st5Exp
      };
    }
    if (pick === 'lim_inf_conj') {
      var lcPairs = [-10, -8, -6, -4, -2, 2, 4, 6, 8, 10];
      var lcA = lcPairs[randInt(0, lcPairs.length - 1)];
      var lcB = randInt(1, 5);
      var lcAns = -lcA / 2;
      var lcRad = 'x^2' + (lcA > 0 ? ' + ' + lcA + 'x' : ' - ' + (-lcA) + 'x') + ' + ' + lcB;
      var lcTerm = lcA > 0 ? ' + ' + lcA + '/x' : ' - ' + (-lcA) + '/x';
      return {
        id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính giới hạn $\\lim_{x \\to -\\infty} \\left(\\sqrt{' + lcRad + '} + x\\right)$.',
        answer: lcAns, tolerance: 0.01,
        hint: 'Nhân lượng liên hợp $\\sqrt{' + lcRad + '} - x$, chú ý khi $x \\to -\\infty$ thì $\\sqrt{x^2} = -x$.',
        trap: 'Mẫu liên hợp khi rút $x$ là $-x\\sqrt{1 + \\cdots} - x = -2x$, không phải $+2x$!',
        explanation: '$\\lim_{x\\to -\\infty}\\frac{' + lcA + 'x + ' + lcB + '}{-x\\sqrt{1' + lcTerm + ' + ' + lcB + '/x^2} - x} = \\frac{' + lcA + '}{-2} = ' + lcAns + '$.'
      };
    }
    if (pick === 'log_xy_expr') {
      var lxU = randInt(1, 5);
      var lxV = randInt(-2, 4);
      var lxM = randInt(2, 4);
      var lxN = randInt(1, 3);
      var lxBase = randInt(0, 1) === 0 ? 2 : 3;
      var lxAns = lxM * lxU + lxN * lxV;
      return {
        id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Với $x, y > 0$ thỏa $\\log_{' + lxBase + '} x = ' + lxU + '$ và $\\log_{' + lxBase + '} y = ' + lxV + '$. Tính $P = \\log_{' + lxBase + '}(x^{' + lxM + '}\\cdot y^{' + lxN + '})$.',
        answer: lxAns, tolerance: 0.01,
        hint: 'Tách tích thành tổng và đưa số mũ ra ngoài: $' + lxM + '\\log_{' + lxBase + '} x + ' + lxN + '\\log_{' + lxBase + '} y$.',
        trap: 'Không nhân hai giá trị lôgarit với nhau.',
        explanation: '$P = ' + lxM + '\\cdot (' + lxU + ') + ' + lxN + '\\cdot (' + lxV + ') = ' + lxAns + '$.'
      };
    }
    if (pick === 'pyr_rect_suite') {
      var prMode = randInt(0, 3);
      if (prMode === 0) {
        var is60 = randInt(0, 1) === 0;
        var sqSide = randInt(1, 4);
        var hTex = is60 ? sqSide + '\\sqrt{3}' : sqSide;
        return {
          id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a = ' + sqSide + '$, $SA \\perp (ABCD)$ và $SA = ' + hTex + '$. Tính số đo góc phẳng nhị diện $[S, BC, A]$ (độ).',
          answer: is60 ? 60 : 45, tolerance: 0.01,
          hint: 'Góc phẳng nhị diện $[S, BC, A]$ là $\\widehat{SBA}$ vì $AB \\perp BC$ và $SB \\perp BC$.',
          trap: 'Đừng nhầm với góc $\\widehat{SCA}$ (dùng đường chéo $AC$).',
          explanation: '$\\tan\\widehat{SBA} = \\frac{SA}{AB} = ' + (is60 ? '\\sqrt{3}' : '1') + ' \\Rightarrow \\widehat{SBA} = ' + (is60 ? '60' : '45') + '^\\circ$.'
        };
      }
      if (prMode === 1) {
        return {
          id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
          stem: 'Cho hình chóp $S.ABCD$ đáy hình chữ nhật $AB = 3, AD = 4$, $SA \\perp (ABCD)$ và $SA = 5$. Tính góc giữa $SC$ và mặt phẳng $(ABCD)$ (độ).',
          answer: 45, tolerance: 0.01,
          hint: 'Đường chéo đáy $AC = \\sqrt{3^2 + 4^2} = 5$.',
          trap: 'Hình chiếu của $SC$ là $AC = 5$, không phải $AB = 3$.',
          explanation: '$\\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{5}{5} = 1 \\Rightarrow 45^\\circ$.'
        };
      }
      if (prMode === 2) {
        var pSets = [[3, 4, 2.4], [6, 8, 4.8], [9, 12, 7.2]];
        var ps = pSets[randInt(0, pSets.length - 1)];
        return {
          id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng cao', isGenerated: true,
          stem: 'Cho hình chóp $S.ABCD$ đáy hình chữ nhật $AB = ' + ps[0] + ', AD = ' + ps[1] + '$, $SA \\perp (ABCD)$ và $SA = ' + ps[0] + '$. Tính khoảng cách $d(AB, SC)$ (dạng số thập phân).',
          answer: ps[2], tolerance: 0.01,
          hint: 'Vì $AB \\parallel (SCD) \\supset SC$ nên $d(AB, SC) = d(A, (SCD)) = \\frac{SA\\cdot AD}{\\sqrt{SA^2 + AD^2}}$.',
          trap: 'Chuyển khoảng cách 2 đường chéo nhau về bài 3 nét kẻ từ $A$ tới $(SCD)$.',
          explanation: '$d = \\frac{' + ps[0] + '\\cdot ' + ps[1] + '}{\\sqrt{' + ps[0] + '^2 + ' + ps[1] + '^2}} = ' + fmtVi(ps[2], 2) + '$.'
        };
      }
      var ra = randInt(2, 6), rb = randInt(2, 5), rh = randInt(1, 3) * 3;
      var rv = (ra * rb * rh) / 3;
      return {
        id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Cho hình chóp $S.ABCD$ đáy hình chữ nhật $AB = ' + ra + ', AD = ' + rb + '$, $SA \\perp (ABCD)$ và $SA = ' + rh + '$. Tính thể tích $V_{S.ABCD}$.',
        answer: rv, tolerance: 0.01,
        hint: '$V = \\frac{1}{3}AB\\cdot AD\\cdot SA$.',
        trap: 'Nhớ nhân hệ số $\\frac{1}{3}$ cho khối chóp.',
        explanation: '$V = \\frac{1}{3}\\cdot ' + ra + '\\cdot ' + rb + '\\cdot ' + rh + ' = ' + rv + '$.'
      };
    }
    if (pick === 'deriv_tangent_kb') {
      var tkX0 = randInt(0, 2);
      var tkA = randInt(1, 2);
      var tkC = randInt(-3, 2);
      var tkD = randInt(-2, 4);
      var tkY0 = tkA * tkX0 * tkX0 * tkX0 + tkC * tkX0 + tkD;
      var tkK = 3 * tkA * tkX0 * tkX0 + tkC;
      var tkB = tkY0 - tkK * tkX0;
      var tkAns = tkK + tkB;
      var tkFn = (tkA === 1 ? '' : tkA) + 'x^3' + (tkC === 0 ? '' : (tkC > 0 ? ' + ' + (tkC === 1 ? '' : tkC) + 'x' : ' - ' + (tkC === -1 ? '' : -tkC) + 'x')) + (tkD === 0 ? '' : (tkD > 0 ? ' + ' + tkD : ' - ' + (-tkD)));
      return {
        id: id, chapterId: 'ch9', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tiếp tuyến của đồ thị hàm số $y = ' + tkFn + '$ tại điểm có hoành độ $x_0 = ' + tkX0 + '$ có phương trình $y = kx + b$. Tính $k + b$.',
        answer: tkAns, tolerance: 0.01,
        hint: 'Tính $y_0 = f(' + tkX0 + ') = ' + tkY0 + '$ và $k = f\'(' + tkX0 + ') = ' + tkK + '$.',
        trap: 'Nhớ rút gọn $y = k(x - x_0) + y_0$ thành $y = kx + b$ rồi mới cộng $k + b$.',
        explanation: 'Ta có $y_0 = ' + tkY0 + ', k = ' + tkK + ' \\Rightarrow b = y_0 - k x_0 = ' + tkB + ' \\Rightarrow k + b = ' + tkAns + '$.'
      };
    }
    if (pick === 'deriv_vmax') {
      var vmT0 = randInt(1, 4);
      var vmB = randInt(2, 12);
      var vmC = randInt(0, 8);
      var vmP = 3 * vmT0;
      var vmAns = 3 * vmT0 * vmT0 + vmB;
      var vmSTex = '-t^3 + ' + vmP + 't^2 + ' + vmB + 't' + (vmC > 0 ? ' + ' + vmC : '');
      return {
        id: id, chapterId: 'ch9', type: 'short_answer', difficulty: 'Vận dụng cao', isGenerated: true,
        stem: 'Một chất điểm chuyển động theo phương trình $s(t) = ' + vmSTex + '$ ($s$: m, $t$: s). Tính vận tốc lớn nhất của chất điểm (tại thời điểm gia tốc $a(t) = 0$).',
        answer: vmAns, tolerance: 0.01,
        hint: 'Giải $a(t) = s\'\'(t) = -6t + ' + (2 * vmP) + ' = 0 \\Leftrightarrow t = ' + vmT0 + '$ rồi thay vào $v(t) = s\'(t)$.',
        trap: 'Phải thay $t = ' + vmT0 + '$ vào **vận tốc** $v(t)$, không thay vào quãng đường $s(t)$!',
        explanation: '$v(t) = -3t^2 + ' + (2 * vmP) + 't + ' + vmB + '$, $a(t) = 0 \\Leftrightarrow t = ' + vmT0 + ' \\Rightarrow v_{\\max} = v(' + vmT0 + ') = ' + vmAns + '\\text{ m/s}$.'
      };
    }

    if (pick === 'geo_dist_3lines') {
      var hkPool = [
        [3, 4, 2.4], [4, 3, 2.4], [6, 8, 4.8], [8, 6, 4.8],
        [9, 12, 7.2], [12, 9, 7.2], [15, 20, 12], [20, 15, 12]
      ];
      var hk = hkPool[randInt(0, hkPool.length - 1)];
      return {
        id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Cho hình chóp $S.ABC$ có $SA \\perp (ABC)$, $SA = ' + hk[0] + '$ và khoảng cách từ $A$ đến $BC$ bằng $' + hk[1] + '$. Tính khoảng cách $d(A, (SBC))$ (dạng số thập phân).',
        answer: hk[2], tolerance: 0.01,
        hint: 'Áp dụng quy tắc 3 nét kẻ: $\\frac{1}{d^2} = \\frac{1}{h^2} + \\frac{1}{k^2} \\Rightarrow d = \\frac{h\\cdot k}{\\sqrt{h^2 + k^2}}$.',
        trap: 'Nhớ nghịch đảo và khai căn; không lấy $d = h$ hay cộng $h + k$.',
        explanation: '$d = \\frac{' + hk[0] + '\\cdot ' + hk[1] + '}{\\sqrt{' + hk[0] + '^2 + ' + hk[1] + '^2}} = ' + fmtVi(hk[2], 2) + '$.'
      };
    }
    if (pick === 'geo_frustum_vol') {
      var fb = randInt(1, 3);
      var fa = fb + randInt(1, 3);
      var fh = randInt(1, 3) * 3;
      var fS1 = fa * fa;
      var fS2 = fb * fb;
      var fVol = (fh / 3) * (fS1 + fa * fb + fS2);
      return {
        id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính thể tích khối chóp cụt tứ giác đều có cạnh đáy lớn $a = ' + fa + '$, cạnh đáy nhỏ $b = ' + fb + '$ và chiều cao $h = ' + fh + '$.',
        answer: fVol, tolerance: 0.01,
        hint: 'Dùng $V = \\frac{1}{3}h(S + \\sqrt{S\\cdot S\'} + S\')$ với $S = ' + fS1 + ',\\; S\' = ' + fS2 + '$.',
        trap: 'Đừng quên số hạng ở giữa $\\sqrt{S\\cdot S\'} = ' + (fa * fb) + '$.',
        explanation: '$V = \\frac{1}{3}\\cdot ' + fh + '\\cdot (' + fS1 + ' + ' + (fa * fb) + ' + ' + fS2 + ') = ' + fVol + '$.'
      };
    }
    if (pick === 'prob_union') {
      var pA = randInt(3, 7) / 10;
      var pB = randInt(3, 6) / 10;
      var minAB = Math.max(1, Math.round((pA + pB - 0.9) * 10));
      var maxAB = Math.max(minAB, Math.round((Math.min(pA, pB) - 0.1) * 10));
      var pAB = randInt(minAB, maxAB) / 10;
      var pUnion = roundNum(pA + pB - pAB, 2);
      return {
        id: id, chapterId: 'ch8', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Cho hai biến cố $A, B$ có $P(A) = ' + fmtVi(pA, 1) + '$, $P(B) = ' + fmtVi(pB, 1) + '$ và $P(AB) = ' + fmtVi(pAB, 1) + '$. Tính $P(A \\cup B)$.',
        answer: pUnion, tolerance: 0.005,
        hint: 'Áp dụng công thức cộng tổng quát: $P(A \\cup B) = P(A) + P(B) - P(AB)$.',
        trap: 'Không cộng thẳng $P(A) + P(B)$ mà quên trừ phần giao $P(AB)$.',
        explanation: '$P(A \\cup B) = ' + fmtVi(pA, 1) + ' + ' + fmtVi(pB, 1) + ' - ' + fmtVi(pAB, 1) + ' = ' + fmtVi(pUnion, 2) + '$.'
      };
    }
    if (pick === 'prob_exact_one') {
      var e1 = randInt(2, 8) / 10;
      var e2 = randInt(2, 8) / 10;
      var eAns = roundNum(e1 * (1 - e2) + (1 - e1) * e2, 2);
      return {
        id: id, chapterId: 'ch8', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Hai xạ thủ độc lập có xác suất bắn trúng là $' + fmtVi(e1, 1) + '$ và $' + fmtVi(e2, 1) + '$. Tính xác suất có **đúng một** người bắn trúng.',
        answer: eAns, tolerance: 0.005,
        hint: 'Cộng 2 nhánh rời nhau: $p_1(1 - p_2) + (1 - p_1)p_2$.',
        trap: 'Đừng chỉ tính một trường hợp mà quên cộng nhánh thứ hai!',
        explanation: '$P = ' + fmtVi(e1, 1) + '\\cdot ' + fmtVi(1 - e2, 1) + ' + ' + fmtVi(1 - e1, 1) + '\\cdot ' + fmtVi(e2, 1) + ' = ' + fmtVi(eAns, 2) + '$.'
      };
    }
    if (pick === 'deriv_frac') {
      var dfX0 = randInt(0, 3);
      var dfK = randInt(1, 2);
      var dfSign = randInt(0, 1) === 0 ? 1 : -1;
      var dfD = dfSign * dfK - dfX0;
      var dfA = randInt(1, 4);
      var dfB = randInt(-3, 4);
      var dfDet = dfA * dfD - dfB;
      if (dfDet === 0) { dfB -= 1; dfDet = dfA * dfD - dfB; }
      if (dfK === 2) {
        if (dfDet < 0) dfDet = -dfDet;
        if (dfDet > 12) dfDet = 5;
        dfB = dfA * dfD - dfDet;
      }
      var dfDenSq = dfK * dfK;
      var dfAns = roundNum(dfDet / dfDenSq, 2);
      var dfNumTex = fmtLin(dfA, 'x', dfB);
      var dfDenTex = fmtLin(1, 'x', dfD);
      return {
        id: id, chapterId: 'ch9', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Cho hàm số $f(x) = \\frac{' + dfNumTex + '}{' + dfDenTex + '}$. Tính $f\'(' + dfX0 + ')$' + (dfK === 2 ? ' (dạng số thập phân)' : '') + '.',
        answer: dfAns, tolerance: 0.005,
        hint: 'Dùng công thức nhanh $\\left(\\frac{ax + b}{cx + d}\\right)\' = \\frac{ad - bc}{(cx + d)^2}$.',
        trap: 'Cẩn thận dấu trừ ở tử $ad - bc = ' + dfA + '\\cdot (' + dfD + ') - (' + dfB + ') = ' + dfDet + '$.',
        explanation: '$f\'(x) = \\frac{' + dfDet + '}{(' + dfDenTex + ')^2} \\Rightarrow f\'(' + dfX0 + ') = \\frac{' + dfDet + '}{' + dfDenSq + '} = ' + fmtVi(dfAns, 2) + '$.'
      };
    }
    if (pick === 'deriv_accel') {
      var daA = randInt(1, 3);
      var daB = randInt(-4, 5);
      var daC = randInt(1, 6);
      var daT = randInt(1, 4);
      var daS = (daA === 1 ? '' : daA) + 't^3' + (daB === 0 ? '' : (daB > 0 ? ' + ' + (daB === 1 ? '' : daB) + 't^2' : ' - ' + (daB === -1 ? '' : -daB) + 't^2')) + ' + ' + (daC === 1 ? '' : daC) + 't';
      var daV = (3 * daA) + 't^2' + (daB === 0 ? '' : (daB > 0 ? ' + ' + (2 * daB) + 't' : ' - ' + (-2 * daB) + 't')) + ' + ' + daC;
      var daAccTex = fmtLin(6 * daA, 't', 2 * daB);
      var daAns = 6 * daA * daT + 2 * daB;
      return {
        id: id, chapterId: 'ch9', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Một chất điểm chuyển động có phương trình $s(t) = ' + daS + '$ ($s$: mét, $t$: giây). Tính gia tốc tức thời $a(' + daT + ')$ ($\\text{m/s}^2$).',
        answer: daAns, tolerance: 0.01,
        hint: 'Tính $v(t) = s\'(t)$, sau đó tính $a(t) = v\'(t) = s\'\'(t)$ rồi mới thay $t = ' + daT + '$.',
        trap: 'Đừng thay $t = ' + daT + '$ vào vận tốc $v(t)$ khi đề hỏi **gia tốc**!',
        explanation: '$v(t) = ' + daV + ' \\Rightarrow a(t) = ' + daAccTex + ' \\Rightarrow a(' + daT + ') = ' + daAns + '\\text{ m/s}^2$.'
      };
    }

    if (pick === 'lim_csn_inf') {
      var csnPool = [
        { u1: 3, p: 1, d: 2 },
        { u1: 6, p: -1, d: 2 },
        { u1: 4, p: 1, d: 3 },
        { u1: 8, p: -1, d: 3 },
        { u1: 4, p: 1, d: 5 },
        { u1: 3, p: -1, d: 5 },
        { u1: 1, p: 1, d: 2 },
        { u1: 1, p: -1, d: 3 },
        { u1: 2, p: 1, d: 5 }
      ];
      var cs = csnPool[randInt(0, csnPool.length - 1)];
      var qVal = cs.p / cs.d;
      var sAns = roundNum(cs.u1 / (1 - qVal), 2);
      var qTex = cs.p < 0 ? '-\\frac{1}{' + cs.d + '}' : '\\frac{1}{' + cs.d + '}';
      var oneMinusQ = cs.p < 0 ? '\\frac{' + (cs.d + 1) + '}{' + cs.d + '}' : '\\frac{' + (cs.d - 1) + '}{' + cs.d + '}';
      return {
        id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Tính tổng $S$ của cấp số nhân lùi vô hạn có $u_1 = ' + cs.u1 + '$ và công bội $q = ' + qTex + '$ (dạng số thập phân).',
        answer: sAns, tolerance: 0.01,
        hint: 'Áp dụng công thức $S = \\frac{u_1}{1 - q}$ (kiểm tra $|q| < 1$).',
        trap: cs.p < 0 ? 'Chú ý dấu trừ kép: $1 - \\left(-\\frac{1}{' + cs.d + '}\\right) = ' + oneMinusQ + '$.' : 'Đừng quên chia cho $1 - q = ' + oneMinusQ + '$, không phải nhân với $q$.',
        explanation: 'Vì $|q| < 1$, ta có $S = \\frac{' + cs.u1 + '}{1 - \\left(' + qTex + '\\right)} = \\frac{' + cs.u1 + '}{' + oneMinusQ + '} = ' + fmtVi(sAns, 2) + '$.'
      };
    }
    if (pick === 'lim_zero_over_zero') {
      if (randInt(0, 1) === 0) {
        var zx0 = randInt(1, 5);
        var zr = randInt(-3, 4);
        if (zr === zx0) zr = zx0 - 2;
        var zAns = zx0 - zr;
        var zNum = fmtPolyQuad(zx0, zr);
        var zDen = fmtLin(1, 'x', -zx0);
        var zFac = zr === 0 ? 'x' : '(' + fmtLin(1, 'x', -zr) + ')';
        return {
          id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
          stem: 'Tính giới hạn $\\lim_{x \\to ' + zx0 + '} \\frac{' + zNum + '}{' + zDen + '}$.',
          answer: zAns, tolerance: 0.01,
          hint: 'Dạng $\\frac{0}{0}$: phân tích tử số thành nhân tử $(' + zDen + ')' + zFac + '$.',
          trap: 'Không thay trực tiếp $x = ' + zx0 + '$ khi mẫu số còn bằng $0$.',
          explanation: '$\\lim_{x \\to ' + zx0 + '} \\frac{(' + zDen + ')' + zFac + '}{' + zDen + '} = \\lim_{x \\to ' + zx0 + '} ' + (zr === 0 ? 'x' : fmtLin(1, 'x', -zr)) + ' = ' + zAns + '$.'
        };
      }
      var rc = randInt(1, 2);
      var rm = randInt(1, 3);
      var rx0 = randInt(1, 5);
      var rs = rc * rc - rx0;
      var radTex = fmtLin(1, 'x', rs);
      var rDen = fmtLin(1, 'x', -rx0);
      var rAns = roundNum(rm / (2 * rc), 2);
      var mPrefix = rm === 1 ? '' : rm;
      return {
        id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính giới hạn $\\lim_{x \\to ' + rx0 + '} \\frac{' + (rm === 1 ? '\\sqrt{' + radTex + '} - ' + rc : rm + '(\\sqrt{' + radTex + '} - ' + rc + ')') + '}{' + rDen + '}$ (dạng số thập phân).',
        answer: rAns, tolerance: 0.005,
        hint: 'Nhân cả tử và mẫu với lượng liên hợp $\\sqrt{' + radTex + '} + ' + rc + '$.',
        trap: 'Nhớ giữ biểu thức liên hợp ở mẫu số (khi $x \\to ' + rx0 + '$ mẫu liên hợp tiến về $' + (2 * rc) + '$).',
        explanation: '$\\lim_{x \\to ' + rx0 + '} \\frac{' + mPrefix + '(' + rDen + ')}{(' + rDen + ')(\\sqrt{' + radTex + '} + ' + rc + ')} = \\frac{' + rm + '}{' + (2 * rc) + '} = ' + fmtVi(rAns, 2) + '$.'
      };
    }
    if (pick === 'lim_inf_sqrt') {
      var abPairs = [[2, 1], [3, 1], [4, 1], [3, 2], [5, 2], [6, 2], [9, 2]];
      var ab = abPairs[randInt(0, abPairs.length - 1)];
      var sa = ab[0], sb = ab[1];
      var sc = randInt(1, 5);
      var sbShift = randInt(1, 4);
      var sInfAns = roundNum(-sa / sb, 2);
      var sDenTex = fmtLin(sb, 'x', -sbShift);
      return {
        id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính giới hạn $\\lim_{x \\to -\\infty} \\frac{\\sqrt{' + (sa * sa) + 'x^2 + ' + (sc === 1 ? '' : sc) + 'x}}{' + sDenTex + '}$.',
        answer: sInfAns, tolerance: 0.01,
        hint: 'Khi $x \\to -\\infty$, đưa $x^2$ ra khỏi căn bắt buộc dùng $\\sqrt{x^2} = |x| = -x$.',
        trap: 'Bẫy mất điểm hàng đầu: đáp số phải **âm** ($' + fmtVi(sInfAns, 2) + '$), không phải dương!',
        explanation: '$\\lim_{x \\to -\\infty} \\frac{-x\\sqrt{' + (sa * sa) + ' + ' + sc + '/x}}{x(' + sb + ' - ' + sbShift + '/x)} = -\\frac{' + sa + '}{' + sb + '} = ' + fmtVi(sInfAns, 2) + '$.'
      };
    }
    if (pick === 'cont_param') {
      var cpAns = randInt(-4, 6);
      var cpK = randInt(1, 2);
      var cpB = randInt(-3, 5);
      var cpX0 = randInt(1, 4);
      var cpL = cpK * cpAns + cpB;
      var cpR = cpX0 - cpL;
      var cpNum = fmtPolyQuad(cpX0, cpR);
      var cpDen = fmtLin(1, 'x', -cpX0);
      var cpBranch2 = fmtLin(cpK, 'm', cpB);
      return {
        id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tìm tham số $m$ để hàm số $f(x) = \\begin{cases} \\frac{' + cpNum + '}{' + cpDen + '} & \\text{khi } x \\neq ' + cpX0 + ' \\\\ ' + cpBranch2 + ' & \\text{khi } x = ' + cpX0 + ' \\end{cases}$ liên tục tại $x = ' + cpX0 + '$.',
        answer: cpAns, tolerance: 0.01,
        hint: 'Giải $\\lim_{x \\to ' + cpX0 + '} f(x) = f(' + cpX0 + ') = ' + cpBranch2 + '$.',
        trap: 'Phải khử nhân tử $(' + cpDen + ')$ trước khi thay $x = ' + cpX0 + '$.',
        explanation: 'Ta có $\\lim_{x \\to ' + cpX0 + '} f(x) = \\lim_{x \\to ' + cpX0 + '} (' + (cpR === 0 ? 'x' : fmtLin(1, 'x', -cpR)) + ') = ' + cpL + '$. Cho $' + cpBranch2 + ' = ' + cpL + ' \\Leftrightarrow m = ' + cpAns + '$.'
      };
    }
    if (pick === 'exp_log_expr') {
      if (randInt(0, 1) === 0) {
        var expTuples = [
          { n: 2, p: 1, m: 2, q: 1 },
          { n: 2, p: 2, m: 2, q: 1 },
          { n: 2, p: 3, m: 2, q: 1 },
          { n: 2, p: 4, m: 2, q: 1 },
          { n: 3, p: 1, m: 2, q: 1 },
          { n: 4, p: 1, m: 2, q: 2 },
          { n: 2, p: 1, m: 3, q: 3 }
        ];
        var et = expTuples[randInt(0, expTuples.length - 1)];
        var eAns = roundNum((et.p + et.q / et.m) / et.n, 2);
        var innerRoot = et.m === 2
          ? (et.q === 1 ? '\\sqrt{a}' : '\\sqrt{a^{' + et.q + '}}')
          : '\\sqrt[' + et.m + ']{a^{' + et.q + '}}';
        var aPow = et.p === 1 ? 'a' : 'a^{' + et.p + '}';
        var outerRoot = et.n === 2
          ? '\\sqrt{' + aPow + '\\cdot ' + innerRoot + '}'
          : '\\sqrt[' + et.n + ']{' + aPow + '\\cdot ' + innerRoot + '}';
        return {
          id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
          stem: 'Với $a > 0$, viết biểu thức $P = ' + outerRoot + '$ dưới dạng $P = a^\\alpha$. Tính $\\alpha$ (dạng số thập phân).',
          answer: eAns, tolerance: 0.005,
          hint: 'Chuyển từ căn trong ra ngoài: $\\sqrt[n]{a^m} = a^{\\frac{m}{n}}$ ($a > 0$).',
          trap: 'Khi nhân lũy thừa cùng cơ số thì **cộng** số mũ, không nhân số mũ.',
          explanation: 'Ta có $P = \\left(a^{' + et.p + '}\\cdot a^{\\frac{' + et.q + '}{' + et.m + '}}\\right)^{\\frac{1}{' + et.n + '}} = a^{\\frac{' + et.p + ' + ' + fmtVi(et.q / et.m, 2) + '}{' + et.n + '}} = a^{' + fmtVi(eAns, 2) + '} \\Rightarrow \\alpha = ' + fmtVi(eAns, 2) + '$.'
        };
      }
      var bases = [2, 3, 5];
      var b1 = bases[randInt(0, 2)];
      var b2 = bases[(bases.indexOf(b1) + randInt(1, 2)) % 3];
      var k1 = randInt(0, 1) === 0 ? 2 : 4;
      var k2 = 4;
      var m1 = randInt(1, k1 === 2 ? 3 : 5);
      var m2 = randInt(1, 5);
      var lAns = roundNum(m1 / k1 + m2 / k2, 2);
      return {
        id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính giá trị $A = \\log_{' + Math.pow(b1, k1) + '} ' + Math.pow(b1, m1) + ' + \\log_{' + Math.pow(b2, k2) + '} ' + Math.pow(b2, m2) + '$ (dạng số thập phân).',
        answer: lAns, tolerance: 0.005,
        hint: 'Dùng công thức $\\log_{a^k}(b^m) = \\frac{m}{k}\\log_a b$.',
        trap: 'Số mũ của cơ số ($k$) đưa ra ngoài nằm ở **mẫu số**, không phải tử số.',
        explanation: '$A = \\log_{' + b1 + '^{' + k1 + '}}(' + b1 + '^{' + m1 + '}) + \\log_{' + b2 + '^{' + k2 + '}}(' + b2 + '^{' + m2 + '}) = \\frac{' + m1 + '}{' + k1 + '} + \\frac{' + m2 + '}{' + k2 + '} = ' + fmtVi(lAns, 2) + '$.'
      };
    }
    if (pick === 'explog_ineq') {
      if (randInt(0, 1) === 0) {
        var ib = randInt(0, 1) === 0 ? 2 : 3;
        var ip = ib === 3 ? 2 : randInt(2, 3);
        var isShift = randInt(0, 5);
        var upper = isShift + Math.pow(ib, ip);
        var cnt = Math.pow(ib, ip) - 1;
        var argTex = fmtLin(1, 'x', -isShift);
        return {
          id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
          stem: 'Có bao nhiêu nghiệm nguyên $x$ thỏa mãn bất phương trình $\\log_{\\frac{1}{' + ib + '}}(' + argTex + ') > -' + ip + '$?',
          answer: cnt, tolerance: 0.01,
          hint: 'Đặt ĐKXĐ $' + argTex + ' > 0$, sau đó **đảo chiều** BPT vì cơ số $0 < \\frac{1}{' + ib + '} < 1$.',
          trap: 'Bắt buộc kết hợp cả 2 đầu: $' + isShift + ' < x < ' + upper + '$ (khoảng mở, không lấy 2 đầu mút!).',
          explanation: 'Vì $0 < \\frac{1}{' + ib + '} < 1$ nên $0 < ' + argTex + ' < \\left(\\frac{1}{' + ib + '}\\right)^{-' + ip + '} = ' + Math.pow(ib, ip) + ' \\Leftrightarrow ' + isShift + ' < x < ' + upper + '$. Số nghiệm nguyên là $' + cnt + '$.'
        };
      }
      var ebPool = [2, 3, 5];
      var eb2 = ebPool[randInt(0, 2)];
      var ep2 = randInt(2, 5);
      var es2 = randInt(1, 4);
      var eMax = ep2 + es2;
      var arg2 = fmtLin(1, 'x', -es2);
      return {
        id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Tìm nghiệm nguyên lớn nhất của bất phương trình $\\left(\\frac{1}{' + eb2 + '}\\right)^{' + arg2 + '} \\ge \\frac{1}{' + Math.pow(eb2, ep2) + '}$.',
        answer: eMax, tolerance: 0.01,
        hint: 'Đưa vế phải về $\\left(\\frac{1}{' + eb2 + '}\\right)^{' + ep2 + '}$ và nhớ **đảo chiều** dấu $\\ge$ thành $\\le$.',
        trap: 'Quên đảo chiều bất phương trình khi cơ số $\\frac{1}{' + eb2 + '} \\in (0; 1)$!',
        explanation: 'Ta có $' + arg2 + ' \\le ' + ep2 + ' \\Leftrightarrow x \\le ' + eMax + '$. Vậy nghiệm nguyên lớn nhất là $' + eMax + '$.'
      };
    }
    if (pick === 'compound_interest') {
      if (randInt(0, 1) === 0) {
        var ciP = [50, 80, 100, 120, 150, 200][randInt(0, 5)];
        var ciR = [5, 6, 7, 8, 9, 10][randInt(0, 5)];
        var ciN = randInt(2, 5);
        var ciRaw = ciP * Math.pow(1 + ciR / 100, ciN);
        var ciAns = Math.round(ciRaw);
        return {
          id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
          stem: 'Gửi $' + ciP + '$ triệu đồng theo thể thức lãi kép định kỳ lãi suất $' + ciR + '\\%$/năm. Hỏi sau $' + ciN + '$ năm nhận được bao nhiêu triệu đồng (làm tròn đến hàng đơn vị)?',
          answer: ciAns, tolerance: 0.5,
          hint: 'Áp dụng công thức lãi kép $A = P(1 + r)^N$ với $r = ' + fmtVi(ciR / 100, 2) + '$.',
          trap: 'Đừng nhầm lãi kép với lãi đơn $P(1 + Nr) = ' + fmtVi(ciP * (1 + (ciR * ciN) / 100), 1) + '$ triệu.',
          explanation: '$A = ' + ciP + '\\cdot (1 + ' + fmtVi(ciR / 100, 2) + ')^{' + ciN + '} \\approx ' + fmtVi(ciRaw, 2) + ' \\approx ' + ciAns + '$ triệu đồng.'
        };
      }
      var ciP2 = [50, 100, 150, 200][randInt(0, 3)];
      var ciR2 = [6, 7, 8, 9, 10, 12][randInt(0, 5)];
      var mult = randInt(0, 1) === 0 ? 1.5 : 2;
      var target = ciP2 * mult;
      var rate = ciR2 / 100;
      var nMin = Math.ceil(Math.log(mult) / Math.log(1 + rate));
      while (ciP2 * Math.pow(1 + rate, nMin) <= target) nMin++;
      while (nMin > 1 && ciP2 * Math.pow(1 + rate, nMin - 1) > target) nMin--;
      var exactN = Math.log(mult) / Math.log(1 + rate);
      return {
        id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Gửi $' + ciP2 + '$ triệu đồng lãi kép định kỳ $' + ciR2 + '\\%$/năm. Sau ít nhất bao nhiêu năm thì số tiền **vượt mốc** $' + target + '$ triệu đồng?',
        answer: nMin, tolerance: 0.01,
        hint: 'Giải bất phương trình $' + ciP2 + '\\cdot (1 + ' + fmtVi(rate, 2) + ')^N > ' + target + ' \\Leftrightarrow N > \\log_{' + fmtVi(1 + rate, 2) + '}(' + fmtVi(mult, 1) + ')$.',
        trap: 'Bắt buộc làm tròn **lên** số nguyên (năm thứ $' + (nMin - 1) + '$ chưa vượt mốc $' + target + '$ triệu!).',
        explanation: 'Ta có $N > \\log_{' + fmtVi(1 + rate, 2) + '}(' + fmtVi(mult, 1) + ') \\approx ' + fmtVi(exactN, 2) + '$. Vậy cần ít nhất $' + nMin + '$ năm.'
      };
    }

    if (pick === 'stats_mean') {
      var smA0 = randInt(0, 4) * 5;
      var smH = randInt(0, 1) === 0 ? 4 : 10;
      var smPairs = [[2, 6, 2], [4, 12, 4], [3, 4, 3], [1, 8, 1]];
      var smF = smPairs[randInt(0, smPairs.length - 1)];
      var smGroups = [
        { a: smA0, b: smA0 + smH, n: smF[0] },
        { a: smA0 + smH, b: smA0 + 2 * smH, n: smF[1] },
        { a: smA0 + 2 * smH, b: smA0 + 3 * smH, n: smF[2] }
      ];
      var smRes = solveGroupedStats(smGroups);
      return {
        id: id, chapterId: 'ch3', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Tính số trung bình $\\bar{x}$ của mẫu số liệu ghép nhóm sau:',
        tableHtml: buildFreqTableHtml(smGroups),
        answer: smRes.mean, tolerance: 0.01,
        hint: 'Tính giá trị đại diện $x_i = \\frac{a_i + a_{i+1}}{2}$ và cỡ mẫu $n = ' + smRes.n + '$.',
        trap: 'Chia cho cỡ mẫu $n = ' + smRes.n + '$, không phải chia cho số nhóm $3$.',
        explanation: 'Giá trị đại diện là $' + smRes.groups.map(function (g) { return g.x; }).join(', ') + '$. $\\bar{x} = \\frac{' + smRes.groups.map(function (g) { return g.n + '\\cdot ' + g.x; }).join(' + ') + '}{' + smRes.n + '} = ' + fmtVi(smRes.mean, 2) + '$.'
      };
    }
    if (pick === 'stats_median') {
      var mdA0 = randInt(0, 4) * 5;
      var mdH = 10;
      var mdSets = [[4, 10, 6], [2, 10, 8], [6, 10, 4], [3, 10, 7]];
      var mdF = mdSets[randInt(0, mdSets.length - 1)];
      var mdGroups = [
        { a: mdA0, b: mdA0 + mdH, n: mdF[0] },
        { a: mdA0 + mdH, b: mdA0 + 2 * mdH, n: mdF[1] },
        { a: mdA0 + 2 * mdH, b: mdA0 + 3 * mdH, n: mdF[2] }
      ];
      var mdRes = solveGroupedStats(mdGroups);
      var mg = mdRes.median.group;
      return {
        id: id, chapterId: 'ch3', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính trung vị $M_e$ của mẫu số liệu ghép nhóm sau:',
        tableHtml: buildFreqTableHtml(mdGroups),
        answer: mdRes.median.value, tolerance: 0.01,
        hint: 'Cỡ mẫu $n = ' + mdRes.n + ' \\Rightarrow \\frac{n}{2} = ' + (mdRes.n / 2) + '$. Nhóm chứa $M_e$ là $[' + mg.a + '; ' + mg.b + ')$ với $C = ' + mdRes.median.C + '$.',
        trap: 'Chỉ cộng tần số của các nhóm **đứng trước** vào $C = ' + mdRes.median.C + '$, tuyệt đối không cộng $n_m = ' + mg.n + '$.',
        explanation: '$M_e = ' + mg.a + ' + \\frac{' + (mdRes.n / 2) + ' - ' + mdRes.median.C + '}{' + mg.n + '}\\cdot ' + mg.h + ' = ' + fmtVi(mdRes.median.value, 2) + '$.'
      };
    }
    if (pick === 'stats_quantile') {
      var qA0 = randInt(0, 3) * 5;
      var qH = 10;
      var askQ1 = randInt(0, 1) === 0;
      var qF = askQ1 ? [3, 10, 7] : [3, 7, 10];
      var qGroups = [
        { a: qA0, b: qA0 + qH, n: qF[0] },
        { a: qA0 + qH, b: qA0 + 2 * qH, n: qF[1] },
        { a: qA0 + 2 * qH, b: qA0 + 3 * qH, n: qF[2] }
      ];
      var qRes = solveGroupedStats(qGroups);
      var qObj = askQ1 ? qRes.q1 : qRes.q3;
      var qName = askQ1 ? 'Q_1' : 'Q_3';
      var qPos = askQ1 ? qRes.n / 4 : (3 * qRes.n) / 4;
      var qFrac = askQ1 ? '\\frac{n}{4}' : '\\frac{3n}{4}';
      return {
        id: id, chapterId: 'ch3', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính tứ phân vị $' + qName + '$ của mẫu số liệu ghép nhóm sau:',
        tableHtml: buildFreqTableHtml(qGroups),
        answer: qObj.value, tolerance: 0.01,
        hint: 'Cỡ mẫu $n = ' + qRes.n + ' \\Rightarrow ' + qFrac + ' = ' + qPos + '$. Nhóm chứa $' + qName + '$ là $[' + qObj.group.a + '; ' + qObj.group.b + ')$.',
        trap: 'Phân biệt đúng vị trí ' + qFrac + ' = ' + qPos + ' và tần số tích lũy trước đó $C = ' + qObj.C + '$.',
        explanation: '$' + qName + ' = ' + qObj.group.a + ' + \\frac{' + qPos + ' - ' + qObj.C + '}{' + qObj.group.n + '}\\cdot ' + qObj.group.h + ' = ' + fmtVi(qObj.value, 2) + '$.'
      };
    }
    if (pick === 'stats_mode') {
      var isFirstModal = randInt(0, 1) === 0;
      var moA0 = randInt(0, 4) * 5;
      var moH = isFirstModal ? 5 : 10;
      var moPool = isFirstModal
        ? (moA0 === 0 ? [[12, 8, 4], [12, 4, 2], [16, 12, 4], [14, 8, 4]] : [[12, 4, 2], [16, 12, 4], [14, 8, 4]])
        : [[4, 10, 6], [2, 10, 8], [6, 10, 4], [5, 15, 5]];
      var moF = moPool[randInt(0, moPool.length - 1)];
      var moGroups = [
        { a: moA0, b: moA0 + moH, n: moF[0] },
        { a: moA0 + moH, b: moA0 + 2 * moH, n: moF[1] },
        { a: moA0 + 2 * moH, b: moA0 + 3 * moH, n: moF[2] }
      ];
      var moRes = solveGroupedStats(moGroups);
      var mom = moRes.mode;
      var d1 = mom.group.n - mom.nPrev;
      var d2 = mom.group.n - mom.nNext;
      return {
        id: id, chapterId: 'ch3', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Tính mốt $M_o$ của mẫu số liệu ghép nhóm sau' + (isFirstModal ? ' (chú ý quy ước nhóm đầu)' : '') + ':',
        tableHtml: buildFreqTableHtml(moGroups),
        answer: mom.value, tolerance: 0.01,
        hint: isFirstModal
          ? 'Nhóm đầu tiên có tần số lớn nhất $\\Rightarrow$ quy ước $n_0 = 0$.'
          : 'Nhóm mốt là $[' + mom.group.a + '; ' + mom.group.b + ')$ với $n_{m-1} = ' + mom.nPrev + ', n_{m+1} = ' + mom.nNext + '$.',
        trap: 'Tử số là $n_m - n_{m-1} = ' + d1 + '$, mẫu số là $(n_m - n_{m-1}) + (n_m - n_{m+1}) = ' + (d1 + d2) + '$.',
        explanation: '$M_o = ' + mom.group.a + ' + \\frac{' + d1 + '}{' + d1 + ' + ' + d2 + '}\\cdot ' + mom.group.h + ' = ' + fmtVi(mom.value, 2) + '$.'
      };
    }
    if (pick === 'geo_thales') {
      var ab = randInt(2, 5);
      var bc = randInt(2, 6);
      var mul = randInt(2, 3);
      var apbp = ab * mul;
      var bpcp = bc * mul;
      return {
        id: id, chapterId: 'ch4', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Ba mặt phẳng đôi một song song $(P), (Q), (R)$ chắn trên cát tuyến $d_1$ các đoạn $AB = ' + ab + ',\\; BC = ' + bc + '$ và trên cát tuyến $d_2$ đoạn $A\'B\' = ' + apbp + '$. Tính độ dài $B\'C\'$.',
        answer: bpcp, tolerance: 0.01,
        hint: 'Định lí Thalès trong không gian: $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'}$.',
        trap: 'Phải ghép đúng cặp đoạn tương ứng nằm giữa cùng 2 mặt phẳng song song.',
        explanation: '$B\'C\' = BC \\cdot \\frac{A\'B\'}{AB} = ' + bc + ' \\cdot \\frac{' + apbp + '}{' + ab + '} = ' + bpcp + '$.'
      };
    }
    if (pick === 'geo_menelaus') {
      var mpPairs = [[1, 2], [1, 4], [2, 1], [1, 5], [2, 2], [2, 5]];
      var mp = mpPairs[randInt(0, mpPairs.length - 1)];
      var pVal = mp[0], rVal = mp[1];
      var mAns = roundNum(1 / (pVal * rVal), 2);
      return {
        id: id, chapterId: 'ch4', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Trong $\\triangle SAB$, lấy điểm $M \\in SA$ thỏa $\\frac{MS}{MA} = ' + pVal + '$ và điểm $N \\in SB$ thỏa $\\frac{NB}{NS} = ' + rVal + '$. Gọi $I = MN \\cap AB$. Tính tỉ số $\\frac{IA}{IB}$ (dạng số thập phân).',
        answer: mAns, tolerance: 0.005,
        hint: 'Định lí Menelaus: $\\frac{MS}{MA}\\cdot \\frac{IA}{IB}\\cdot \\frac{NB}{NS} = 1$.',
        trap: 'Cẩn thận thứ tự đỉnh trong Menelaus — đừng đảo ngược phân số $\\frac{IA}{IB}$ thành $\\frac{IB}{IA}$!',
        explanation: 'Ta có $' + pVal + ' \\cdot \\frac{IA}{IB} \\cdot ' + rVal + ' = 1 \\Rightarrow \\frac{IA}{IB} = \\frac{1}{' + (pVal * rVal) + '} = ' + fmtVi(mAns, 2) + '$.'
      };
    }
    if (pick === 'geo_section_area') {
      var qDen = randInt(2, 3);
      var pNum = randInt(1, qDen - 1);
      var mScale = randInt(1, 3);
      var sideBase = mScale * qDen;
      var sBase = sideBase * sideBase;
      var sTd = (pNum * mScale) * (pNum * mScale);
      return {
        id: id, chapterId: 'ch4', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $' + sideBase + '$. Mặt phẳng $(\\alpha) \\parallel (ABCD)$ cắt $SA$ tại $M$ sao cho $\\frac{SM}{SA} = \\frac{' + pNum + '}{' + qDen + '}$. Tính diện tích thiết diện.',
        answer: sTd, tolerance: 0.01,
        hint: 'Dùng $S_{\\text{td}} = \\left(\\frac{SM}{SA}\\right)^2 \\cdot S_{\\text{đáy}}$ với $S_{\\text{đáy}} = ' + sBase + '$.',
        trap: 'Bắt buộc **bình phương** tỉ số đồng dạng $\\left(\\frac{' + pNum + '}{' + qDen + '}\\right)^2 = \\frac{' + (pNum * pNum) + '}{' + (qDen * qDen) + '}$!',
        explanation: '$S_{\\text{td}} = \\left(\\frac{' + pNum + '}{' + qDen + '}\\right)^2 \\cdot ' + sBase + ' = ' + sTd + '$.'
      };
    }

    if (pick === 'csc_un') {
      var u1 = randInt(-5, 8);
      var d = randInt(2, 6);
      var n = randInt(6, 12);
      var ans = u1 + (n - 1) * d;
      return {
        id: id, chapterId: 'ch2', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Cho cấp số cộng $(u_n)$ có $u_1 = ' + u1 + '$ và công sai $d = ' + d + '$. Tính $u_{' + n + '}$.',
        answer: ans, tolerance: 0.01,
        hint: 'Dùng $u_n = u_1 + (n - 1)d$.',
        trap: 'Hệ số của $d$ là $(' + n + ' - 1) = ' + (n - 1) + '$, không phải $' + n + '$.',
        explanation: '$u_{' + n + '} = ' + u1 + ' + ' + (n - 1) + ' \\cdot ' + d + ' = ' + ans + '$.'
      };
    }
    if (pick === 'csc_sn') {
      var a1 = randInt(1, 5);
      var dd = randInt(1, 4);
      var nn = randInt(5, 10);
      var un = a1 + (nn - 1) * dd;
      var sn = (nn * (a1 + un)) / 2;
      return {
        id: id, chapterId: 'ch2', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Cho cấp số cộng $(u_n)$ có $u_1 = ' + a1 + '$, $d = ' + dd + '$. Tính tổng $S_{' + nn + '}$.',
        answer: sn, tolerance: 0.01,
        hint: '$S_n = \\frac{n(u_1 + u_n)}{2}$.',
        trap: 'Nhớ chia $2$ khi tính tổng CSC.',
        explanation: '$u_{' + nn + '} = ' + un + ' \\Rightarrow S_{' + nn + '} = \\frac{' + nn + '(' + a1 + ' + ' + un + ')}{2} = ' + sn + '$.'
      };
    }
    if (pick === 'csn_un') {
      var g1 = randInt(1, 4);
      var q = randInt(2, 3);
      var gn = randInt(4, 5);
      var gans = g1 * Math.pow(q, gn - 1);
      return {
        id: id, chapterId: 'ch2', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Cho cấp số nhân $(u_n)$ có $u_1 = ' + g1 + '$ và công bội $q = ' + q + '$. Tính $u_{' + gn + '}$.',
        answer: gans, tolerance: 0.01,
        hint: 'Dùng $u_n = u_1\\cdot q^{n-1}$.',
        trap: 'Số mũ của $q$ là $' + (gn - 1) + '$, không phải $' + gn + '$.',
        explanation: '$u_{' + gn + '} = ' + g1 + '\\cdot ' + q + '^{' + (gn - 1) + '} = ' + gans + '$.'
      };
    }
    if (pick === 'lim_frac') {
      var k = randInt(1, 6);
      var den = randInt(1, 3);
      var num = k * den;
      var c1 = randInt(1, 9);
      var c2 = randInt(1, 9);
      return {
        id: id, chapterId: 'ch5', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Tính giới hạn $\\lim\\frac{' + num + 'n + ' + c1 + '}{' + den + 'n - ' + c2 + '}$.',
        answer: k, tolerance: 0.01,
        hint: 'Chia cả tử và mẫu cho $n$.',
        trap: 'Đừng tính nhầm hằng số tự do.',
        explanation: '$\\lim\\frac{' + num + ' + ' + c1 + '/n}{' + den + ' - ' + c2 + '/n} = \\frac{' + num + '}{' + den + '} = ' + k + '$.'
      };
    }
    if (pick === 'log_eq') {
      var base = randInt(2, 3);
      var pow = randInt(2, 3);
      var rhs = Math.pow(base, pow);
      var bShift = randInt(1, 5);
      var xAns = rhs + bShift;
      return {
        id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Giải phương trình $\\log_{' + base + '}(x - ' + bShift + ') = ' + pow + '$. Nhập nghiệm $x$.',
        answer: xAns, tolerance: 0.01,
        hint: '$x - ' + bShift + ' = ' + base + '^{' + pow + '}$.',
        trap: 'Không nhân $' + base + '\\cdot ' + pow + '$; phải lũy thừa $' + base + '^{' + pow + '} = ' + rhs + '$.',
        explanation: '$x - ' + bShift + ' = ' + rhs + ' \\Rightarrow x = ' + xAns + '$ (thỏa $x > ' + bShift + '$).'
      };
    }
    if (pick === 'exp_eq') {
      var eb = randInt(2, 3);
      var ep = randInt(2, 4);
      var eShift = randInt(1, 4);
      var eVal = Math.pow(eb, ep);
      return {
        id: id, chapterId: 'ch6', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Tìm nghiệm $x$ của phương trình $' + eb + '^{x + ' + eShift + '} = ' + eVal + '$.',
        answer: ep - eShift, tolerance: 0.01,
        hint: 'Đưa $' + eVal + ' = ' + eb + '^{' + ep + '}$.',
        trap: 'Cẩn thận dấu khi chuyển vế $+' + eShift + '$.',
        explanation: '$x + ' + eShift + ' = ' + ep + ' \\Rightarrow x = ' + (ep - eShift) + '$.'
      };
    }
    if (pick === 'prob_both') {
      var p1 = randInt(2, 9) / 10;
      var p2 = randInt(2, 9) / 10;
      var pans = roundNum(p1 * p2, 2);
      return {
        id: id, chapterId: 'ch8', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Hai biến cố độc lập $A, B$ có $P(A) = ' + fmtVi(p1, 1) + '$ và $P(B) = ' + fmtVi(p2, 1) + '$. Tính $P(AB)$.',
        answer: pans, tolerance: 0.005,
        hint: 'Công thức nhân: $P(AB) = P(A)\\cdot P(B)$.',
        trap: 'Đừng cộng hai xác suất lại.',
        explanation: '$P(AB) = ' + fmtVi(p1, 1) + ' \\cdot ' + fmtVi(p2, 1) + ' = ' + fmtVi(pans, 2) + '$.'
      };
    }
    if (pick === 'prob_atleast') {
      var q1 = randInt(3, 8) / 10;
      var q2 = randInt(2, 7) / 10;
      var qans = roundNum(1 - (1 - q1) * (1 - q2), 2);
      return {
        id: id, chapterId: 'ch8', type: 'short_answer', difficulty: 'Vận dụng', isGenerated: true,
        stem: 'Hai xạ thủ độc lập có xác suất bắn trúng là $' + fmtVi(q1, 1) + '$ và $' + fmtVi(q2, 1) + '$. Tính xác suất có ít nhất một người bắn trúng.',
        answer: qans, tolerance: 0.005,
        hint: '$1 - (1 - p_1)(1 - p_2)$.',
        trap: 'Xác suất không thể lớn hơn $1$.',
        explanation: '$P = 1 - ' + fmtVi(1 - q1, 1) + '\\cdot ' + fmtVi(1 - q2, 1) + ' = ' + fmtVi(qans, 2) + '$.'
      };
    }
    if (pick === 'deriv_at') {
      var da = randInt(1, 3);
      var db = randInt(1, 5);
      var x0 = randInt(1, 3);
      var dans = 2 * da * x0 + db;
      return {
        id: id, chapterId: 'ch9', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
        stem: 'Cho $f(x) = ' + (da === 1 ? '' : da) + 'x^2 + ' + db + 'x - 1$. Tính $f\'(' + x0 + ')$.',
        answer: dans, tolerance: 0.01,
        hint: '$f\'(x) = ' + (2 * da) + 'x + ' + db + '$.',
        trap: 'Thay $x = ' + x0 + '$ vào $f\'$, không phải $f$.',
        explanation: '$f\'(' + x0 + ') = ' + (2 * da) + '\\cdot ' + x0 + ' + ' + db + ' = ' + dans + '$.'
      };
    }
    // pyr_vol
    var side = randInt(2, 6);
    var h = randInt(1, 4) * 3;
    var vol = (side * side * h) / 3;
    return {
      id: id, chapterId: 'ch7', type: 'short_answer', difficulty: 'Thông hiểu', isGenerated: true,
      stem: 'Tính thể tích khối chóp tứ giác đều có cạnh đáy $a = ' + side + '$ và đường cao $h = ' + h + '$.',
      answer: vol, tolerance: 0.01,
      hint: '$V = \\frac{1}{3} S_{\\text{đáy}}\\cdot h$.',
      trap: 'Nhớ nhân $\\frac{1}{3}$ cho khối chóp!',
      explanation: '$V = \\frac{1}{3}\\cdot ' + side + '^2 \\cdot ' + h + ' = ' + vol + '$.'
    };
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = copy[i]; copy[i] = copy[j]; copy[j] = t;
    }
    return copy;
  }

  function buildStandardExamFromData(chaptersData, preset) {
    var presetMap = {
      gk1: {
        title: 'Đề ôn tập 45 phút Giữa kì I (Ch.I–III)',
        minutes: 45,
        chapters: ['ch1', 'ch2', 'ch3'],
        mcq: 8, tf: 2, sa: 4
      },
      hk1: {
        title: 'Đề ôn tập 45 phút Cuối kì I (Ch.I–V)',
        minutes: 45,
        chapters: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'],
        mcq: 8, tf: 2, sa: 4
      },
      gk2: {
        title: 'Đề ôn tập 45 phút Giữa kì II (Ch.VI–VII)',
        minutes: 45,
        chapters: ['ch6', 'ch7'],
        mcq: 8, tf: 2, sa: 4
      },
      hk2: {
        title: 'Đề ôn tập 45 phút Cuối kì II (Ch.VI–IX)',
        minutes: 45,
        chapters: ['ch6', 'ch7', 'ch8', 'ch9'],
        mcq: 8, tf: 2, sa: 4
      },
      full90: {
        title: 'Đề thi thử tổng hợp 90 phút (Chuẩn 2025)',
        minutes: 90,
        chapters: null,
        mcq: 12, tf: 4, sa: 6
      }
    };
    var cfg = presetMap[preset] || presetMap.full90;
    var pool = [];
    for (var i = 0; i < (chaptersData || []).length; i++) {
      var ch = chaptersData[i];
      if (cfg.chapters && cfg.chapters.indexOf(ch.id) === -1) continue;
      for (var j = 0; j < ch.questions.length; j++) {
        pool.push(Object.assign({}, ch.questions[j], { chapterId: ch.id, semester: ch.semester }));
      }
    }
    var mcqs = shuffle(pool.filter(function (q) { return q.type === 'mcq'; }));
    var tfs = shuffle(pool.filter(function (q) { return q.type === 'true_false'; }));
    var sas = shuffle(pool.filter(function (q) { return q.type === 'short_answer'; }));
    return {
      title: cfg.title,
      minutes: cfg.minutes,
      questions: mcqs.slice(0, cfg.mcq).concat(tfs.slice(0, cfg.tf)).concat(sas.slice(0, cfg.sa))
    };
  }

  /* Export pure helpers early so Vitest can import/verify without DOM */
  global.MATH11_TEST_HOOKS = {
    STORAGE_PREFIX: STORAGE_PREFIX,
    GEOMETRY_MODELS: GEOMETRY_MODELS,
    CONSTRUCTION_GUIDES: CONSTRUCTION_GUIDES,
    scoreTrueFalse: scoreTrueFalse,
    checkShortAnswer: checkShortAnswer,
    solveArithmeticProgression: solveArithmeticProgression,
    solveGeometricProgression: solveGeometricProgression,
    solveGroupedStats: solveGroupedStats,
    convertAngle: convertAngle,
    computeFaceNormal: computeFaceNormal,
    generateParametricQuestion: generateParametricQuestion,
    buildStandardExamFromData: buildStandardExamFromData,
    renderRichInline: renderRichInline,
    evalTangentFn: evalTangentFn
  };

  if (typeof document === 'undefined') return;

  /* =========================================================
     DOM Utilities & Safe Escaping
     ========================================================= */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function evalTangentFn(fnKey, x) {
    if (fnKey === 'quad') return { y: x * x - 2 * x, k: 2 * x - 2 };
    if (fnKey === 'sin') return { y: Math.sin(x), k: Math.cos(x) };
    if (fnKey === 'exp') { var e = Math.exp(Math.min(x, 4)); return { y: e, k: e }; }
    if (fnKey === 'rat') {
      var denom = x - 1;
      if (Math.abs(denom) < 1e-4) return { y: NaN, k: NaN };
      return { y: (x + 1) / denom, k: -2 / (denom * denom) };
    }
    return { y: x * x * x - 3 * x, k: 3 * x * x - 3 };
  }

  function renderRichInline(text) {
    var src = String(text || '');
    var parts = src.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p) continue;
      if (i % 2 === 1) {
        // Math segment: escape HTML chars only, never alter '*' inside KaTeX
        out += escapeHtml(p);
      } else {
        out += escapeHtml(p).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      }
    }
    return out;
  }

  function renderMath(el) {
    if (!el) return;
    if (typeof global.renderMathInElement === 'function') {
      try {
        global.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false,
          strict: false
        });
      } catch (e) {
        // Ignore transient CDN load errors
      }
    }
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 3200);
  }

  /* Crisp inline SVG icons (Lucide style, stroke-width 1.75) */
  function icon(name, size) {
    var s = size || 18;
    var map = {
      home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
      book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      pen: '<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/>',
      exam: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
      formula: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/>',
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      sprint: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
      image: '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><line x1="16" y1="5" x2="22" y2="5"/><line x1="19" y1="2" x2="19" y2="8"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
      arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/>',
      chevron: '<path d="m6 9 6 6 6-6"/>',
      flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
      trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
      copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
      cube: '<path d="m21 16-9 5-9-5V8l9-5 9 5z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>'
    };
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (map[name] || '') +
      '</svg>'
    );
  }

  /* =========================================================
     Storage Layer (math11_kntt_ prefix) + IndexedDB for Images
     ========================================================= */
  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(STORAGE_PREFIX + key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      showToast('Bộ nhớ trình duyệt gần đầy, hãy xóa bớt ảnh đề cương cũ.');
    }
  }

  var state = {
    tab: 'home',       // home | learn | practice | exam | formulas | profile
    subView: null,     // null | flashcard | sprint | diagnostic | study_guide | lab2d | lab3d
    // Learn
    learnSubTab: 'lessons', // lessons | graph2d | solid3d
    learnChapter: 'all',
    learnQuery: '',
    openLessonId: 'ch1_l1',
    // Practice
    practiceChapter: 'all',
    practiceType: 'all',    // all | mcq | true_false | short_answer | essay | generated
    practiceMode: 'chunk',  // chunk | mistakes | generated
    practiceGenCh: 'adaptive', // adaptive | all | ch1 | ch2 | ch3 | ch4 | ch5 | ch6 | ch7 | ch8 | ch9
    autoExamPreset: 'K',
    practiceChunkIdx: 0,
    practiceList: [],
    practiceAnswers: {},    // qId -> value
    practiceChecked: {},    // qId -> { ok, points, message, formatReminder }
    practiceHints: {},      // qId -> bool
    // Flashcard
    fcChapter: 'all',
    fcFilter: 'all',        // all | forgotten
    fcMode: 'cards',        // cards | dynamic
    fcQueue: [],
    fcIndex: 0,
    fcFlipped: false,
    fcDynamicQ: null,
    fcDynamicAns: '',
    fcDynamicRes: null,
    // Exam
    examSession: null,      // null | { title, minutes, questions, answers, flags, currentIdx, remainingSec, submitted, result }
    examTimerId: null,
    // Formulas
    formulaChapter: 'all',
    formulaQuery: '',
    formulaOnlyStar: false,
    // Sprint
    sprintExam: 'hk1',
    sprintMinutes: 45,
    // Diagnostic
    diagIdx: 0,
    diagAnswers: {},
    diagDone: false,
    // Study Guide
    sgDecks: [],
    sgActiveDeckId: null,
    sgPageIdx: 0,
    sgZoom: 100,
    sgSubTab: 'sheet',      // sheet | note
    sgShowGraded: false,
    sgOnlyWrong: false,
    sgRevealed: {},
    sgKeyOpen: false,
    sgShowKeyText: false,
    sgStaged: [],
    sgDraftTitle: '',
    // Casio Modal
    casioTab: 'calc',       // calc | guide
    casioCalcSub: 'csc',    // csc | stats | angle
    statsRows: [
      { a: 0, b: 10, n: 4 },
      { a: 10, b: 20, n: 10 },
      { a: 20, b: 30, n: 6 }
    ],
    // 2D Lab
    lab2dMode: 'unit',      // unit | explog | tangent
    lab2dAlpha: 45,         // degrees
    lab2dWaveFn: 'sin',     // sin | cos | tan
    lab2dWaveA: 1,
    lab2dWaveW: 1,
    lab2dWaveM: 0.5,
    lab2dBaseA: 2,
    lab2dTangFn: 'cubic',   // cubic | quad | sin | rat | exp
    lab2dTangX0: 1,
    lab2dPanX: 0,
    lab2dPanY: 0,
    lab2dZoom: 1,
    // 3D Lab
    lab3dModel: 'pyr_sa',
    lab3dGuide: 'angle',
    lab3dStep: 3,
    lab3dYaw: -0.58,
    lab3dPitch: 0.42,
    lab3dShowAlt: true,
    lab3dShowSec: false,
    lab3dShowAngle: true,
    // Persisted progress
    examDate: readJson('exam_date', ''),
    streak: readJson('streak', { count: 0, lastDate: '' }),
    doneLessons: readJson('done_lessons', {}),
    fcStatus: readJson('fc_status', {}),          // cardId -> 'known' | 'forgot'
    mistakes: readJson('mistakes', {}),           // qId -> { consecutiveCorrect, count, lastAt }
    attempts: readJson('attempts', {}),           // qId -> { correct, total, chapterId }
    examHistory: readJson('exam_history', []),
    formulaStars: readJson('formula_stars', {}),
    sprintPlan: readJson('sprint_plan', null),
    diagResult: readJson('diag_result', null),
    // Scratchpad
    scratchStrokes: {},     // contextKey -> array of strokes
    scratchBg: {},          // contextKey -> dataUrl image (from 2D/3D labs)
    scratchColor: '#2563eb',
    scratchWidth: 2.5,
    scratchErasing: false
  };

  function getAllChapters() {
    return global.MATH11_DATA || [];
  }

  function getAllExams90() {
    return global.MATH11_EXAMS_90 || [];
  }

  function getAllQuestions() {
    var out = [];
    var chs = getAllChapters();
    for (var i = 0; i < chs.length; i++) {
      var qs = chs[i].questions || [];
      for (var j = 0; j < qs.length; j++) {
        out.push(Object.assign({ chapterId: chs[i].id, chapterNumber: chs[i].number, semester: chs[i].semester }, qs[j]));
      }
    }
    return out;
  }

  function getAllMistakePool() {
    var out = getAllQuestions();
    var exs = getAllExams90();
    var chMap = {};
    getAllChapters().forEach(function (c) { chMap[c.id] = c; });
    for (var i = 0; i < exs.length; i++) {
      var qs = exs[i].questions || [];
      for (var j = 0; j < qs.length; j++) {
        var ch = chMap[qs[j].chapterId];
        out.push(Object.assign({ chapterNumber: ch ? ch.number : '', semester: ch ? ch.semester : '' }, qs[j]));
      }
    }
    var snaps = readJson('mistake_snaps', {});
    var seen = {};
    out.forEach(function (q) { seen[q.id] = 1; });
    Object.keys(snaps).forEach(function (id) {
      if (!seen[id] && snaps[id]) out.push(snaps[id]);
    });
    return out;
  }

  function getAllLessons() {
    var out = [];
    var chs = getAllChapters();
    for (var i = 0; i < chs.length; i++) {
      var ls = chs[i].lessons || [];
      for (var j = 0; j < ls.length; j++) {
        out.push(Object.assign({ chapterId: chs[i].id, chapterNumber: chs[i].number, semester: chs[i].semester }, ls[j]));
      }
    }
    return out;
  }

  function getAllFlashcards() {
    var out = [];
    var chs = getAllChapters();
    for (var i = 0; i < chs.length; i++) {
      var fcs = chs[i].flashcards || [];
      for (var j = 0; j < fcs.length; j++) {
        out.push(Object.assign({ chapterId: chs[i].id, chapterNumber: chs[i].number }, fcs[j]));
      }
    }
    return out;
  }

  function touchStreak() {
    var today = new Date().toISOString().slice(0, 10);
    if (state.streak.lastDate === today) return;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var yesterday = y.toISOString().slice(0, 10);
    if (state.streak.lastDate === yesterday) {
      state.streak.count = (state.streak.count || 0) + 1;
    } else {
      state.streak.count = 1;
    }
    state.streak.lastDate = today;
    writeJson('streak', state.streak);
    if (global.HUB11 && global.HUB11.touchGlobalStreak) global.HUB11.touchGlobalStreak();
  }

  function computeDaysUntilExam(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var parts = dateStr.split('-').map(Number);
    var target = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
    return Math.round((target - today) / 86400000);
  }

  function recordQuestionAttempt(q, isCorrect) {
    if (!q || !q.id) return;
    touchStreak();
    if (!q.isGenerated) {
      var cur = state.attempts[q.id] || { correct: 0, total: 0, chapterId: q.chapterId };
      cur.total += 1;
      if (isCorrect) cur.correct += 1;
      cur.chapterId = q.chapterId;
      state.attempts[q.id] = cur;
      writeJson('attempts', state.attempts);

      if (isCorrect) {
        if (state.mistakes[q.id]) {
          state.mistakes[q.id].consecutiveCorrect = (state.mistakes[q.id].consecutiveCorrect || 0) + 1;
          if (state.mistakes[q.id].consecutiveCorrect >= 2) {
            delete state.mistakes[q.id];
            showToast('Đã trả lời đúng 2 lần liên tiếp — xóa khỏi Giỏ câu sai!');
          }
          writeJson('mistakes', state.mistakes);
        }
      } else {
        var m = state.mistakes[q.id] || { count: 0, consecutiveCorrect: 0, lastAt: 0 };
        m.count += 1;
        m.consecutiveCorrect = 0;
        m.lastAt = Date.now();
        state.mistakes[q.id] = m;
        writeJson('mistakes', state.mistakes);
      }
    } else if (q.chapterId) {
      var gs = readJson('gen_stats', {});
      var cs = gs[q.chapterId] || { ok: 0, total: 0 };
      cs.total += 1;
      if (isCorrect) cs.ok += 1;
      if (cs.total > 40) { cs.ok = Math.round(cs.ok * 30 / cs.total); cs.total = 30; }
      gs[q.chapterId] = cs;
      writeJson('gen_stats', gs);
      // Lưu snapshot câu tự sinh bị sai để không bao giờ mất khỏi Giỏ câu sai
      var snaps = readJson('mistake_snaps', {});
      if (!isCorrect) {
        snaps[q.id] = q;
        writeJson('mistake_snaps', snaps);
        var gm = state.mistakes[q.id] || { count: 0, consecutiveCorrect: 0, lastAt: 0 };
        gm.count += 1;
        gm.consecutiveCorrect = 0;
        gm.lastAt = Date.now();
        state.mistakes[q.id] = gm;
        writeJson('mistakes', state.mistakes);
      } else if (state.mistakes[q.id]) {
        state.mistakes[q.id].consecutiveCorrect = (state.mistakes[q.id].consecutiveCorrect || 0) + 1;
        if (state.mistakes[q.id].consecutiveCorrect >= 2) {
          delete state.mistakes[q.id];
          delete snaps[q.id];
          writeJson('mistake_snaps', snaps);
          showToast('Đã trả lời đúng 2 lần liên tiếp — xóa khỏi Giỏ câu sai!');
        }
        writeJson('mistakes', state.mistakes);
      }
    }
  }

  // Tỉ lệ đúng theo chương (câu tự sinh + ngân hàng) để luyện thích ứng
  function getAdaptiveStats() {
    var out = {};
    var gs = readJson('gen_stats', {});
    Object.keys(gs).forEach(function (ch) { out[ch] = { ok: gs[ch].ok, total: gs[ch].total }; });
    Object.keys(state.attempts).forEach(function (id) {
      var a = state.attempts[id];
      if (!a || !a.chapterId) return;
      var c = out[a.chapterId] || { ok: 0, total: 0 };
      c.ok += Math.min(a.correct, a.total);
      c.total += a.total;
      out[a.chapterId] = c;
    });
    return out;
  }

  function getChapterStats(chId) {
    var ch = getAllChapters().find(function (c) { return c.id === chId; });
    if (!ch) return { pct: 0, doneLessons: 0, totalLessons: 0, correctQ: 0, totalQ: 0 };
    var totalL = ch.lessons.length;
    var doneL = ch.lessons.filter(function (l) { return !!state.doneLessons[l.id]; }).length;
    var totalQ = ch.questions.length;
    var solvedQ = ch.questions.filter(function (q) { return state.attempts[q.id] && state.attempts[q.id].correct > 0; }).length;
    var denom = totalL + totalQ;
    var pct = denom === 0 ? 0 : Math.round(((doneL + solvedQ) / denom) * 100);
    return { pct: pct, doneLessons: doneL, totalLessons: totalL, correctQ: solvedQ, totalQ: totalQ };
  }

  var IDB_NAME = 'math11_kntt_idb';
  var IDB_STORE = 'kv';
  var IDB_KEY = 'study_guides';

  function idbOpen() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined') { reject(new Error('No IDB')); return; }
      var req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IDB error')); };
    });
  }

  function idbGet(key) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = function () { resolve(req.result); db.close(); };
        req.onerror = function () { reject(req.error); db.close(); };
      });
    });
  }

  function idbSet(key, val) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        var req = tx.objectStore(IDB_STORE).put(val, key);
        req.onsuccess = function () { resolve(); db.close(); };
        req.onerror = function () { reject(req.error); db.close(); };
      });
    });
  }

  function loadStudyDecks() {
    var legacy = readJson('study_guides', null);
    state.sgDecks = Array.isArray(legacy) ? legacy : [];
    idbGet(IDB_KEY).then(function (val) {
      if (Array.isArray(val) && val.length > 0) {
        state.sgDecks = val;
        try { localStorage.removeItem(STORAGE_PREFIX + 'study_guides'); } catch (e) {}
      } else if (Array.isArray(legacy) && legacy.length > 0) {
        idbSet(IDB_KEY, legacy).then(function () {
          try { localStorage.removeItem(STORAGE_PREFIX + 'study_guides'); } catch (e) {}
        }).catch(function () {});
      }
      if (state.subView === 'study_guide') render();
    }).catch(function () {
      // Fallback already populated from localStorage
    });
  }

  function saveStudyDecks() {
    idbSet(IDB_KEY, state.sgDecks).then(function () {
      try { localStorage.removeItem(STORAGE_PREFIX + 'study_guides'); } catch (e) {}
    }).catch(function () {
      writeJson('study_guides', state.sgDecks);
    });
  }

  /* =========================================================
     Theme & Font Scale (synced with vatli11_theme & vatli11_font_scale)
     ========================================================= */
  function getCurrentThemeMode() {
    try {
      var val = localStorage.getItem(THEME_KEY);
      if (val === 'light' || val === 'dark' || val === 'system') return val;
    } catch (e) {}
    return 'system';
  }

  function isDarkResolved() {
    return document.documentElement.classList.contains('dark');
  }

  function applyThemeIcon() {
    var el = document.getElementById('theme-icon');
    if (!el) return;
    if (isDarkResolved()) {
      el.innerHTML = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2m-7.07-14.93 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2m-14.93 7.07 1.41-1.41m11.32-11.32 1.41-1.41"></path>';
    } else {
      el.innerHTML = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>';
    }
  }

  function toggleTheme() {
    var next = isDarkResolved() ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    var meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#0B1120' : '#F8FAFC');
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyThemeIcon();
    if (state.tab === 'learn' && state.learnSubTab === 'graph2d') {
      if (global.MATH11_LABS) global.MATH11_LABS.draw2D(); else draw2DLab();
    }
    if (state.tab === 'learn' && state.learnSubTab === 'solid3d') {
      if (global.MATH11_LABS) global.MATH11_LABS.draw3D(); else draw3DLab();
    }
    if (state.tab === 'learn' && state.learnSubTab === 'parser' && global.MATH11_PARSER) {
      global.MATH11_PARSER.drawParserCanvas();
    }
  }

  function getCurrentFontScale() {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--font-scale'));
    return isFinite(v) ? v : 1;
  }

  function setFontScale(val) {
    document.documentElement.style.setProperty('--font-scale', String(val));
    try { localStorage.setItem(FONT_SCALE_KEY, String(val)); } catch (e) {}
    renderFontGrid();
  }

  function renderFontGrid() {
    var cur = getCurrentFontScale();
    var matched = FONT_OPTIONS.find(function (o) { return Math.abs(o.value - cur) < 0.01; }) || FONT_OPTIONS[2];
    var lbl = document.getElementById('font-current-label');
    if (lbl) lbl.textContent = matched.px + 'px';
    var grid = document.getElementById('font-grid');
    if (!grid) return;
    grid.innerHTML = FONT_OPTIONS.map(function (o) {
      return '<button type="button" class="font-chip ' + (o.value === matched.value ? 'is-active' : '') + '" data-font-val="' + o.value + '">' + o.px + 'px</button>';
    }).join('');
    grid.querySelectorAll('[data-font-val]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setFontScale(Number(btn.getAttribute('data-font-val')));
      });
    });
  }

  /* =========================================================
     Navigation Shell (6 Tabs synced with Vật Lí 11)
     ========================================================= */
  var NAV_ITEMS = [
    { id: 'home', label: 'Trang chủ', icon: 'home' },
    { id: 'learn', label: 'Học', icon: 'book' },
    { id: 'practice', label: 'Luyện', icon: 'pen' },
    { id: 'exam', label: 'Thi', icon: 'exam' },
    { id: 'formulas', label: 'Sổ CT', icon: 'formula' },
    { id: 'profile', label: 'Tôi', icon: 'user' }
  ];

  function renderNav() {
    var desk = document.getElementById('desktop-nav');
    var mob = document.getElementById('bottom-nav-list');
    var activeTab = state.tab;
    if (desk) {
      desk.innerHTML = NAV_ITEMS.map(function (it) {
        return '<button type="button" class="desktop-nav-btn ' + (it.id === activeTab ? 'is-active' : '') + '" data-nav="' + it.id + '">' + escapeHtml(it.label) + '</button>';
      }).join('');
    }
    if (mob) {
      mob.innerHTML = NAV_ITEMS.map(function (it) {
        return '<li><button type="button" class="bottom-nav-btn ' + (it.id === activeTab ? 'is-active' : '') + '" data-nav="' + it.id + '">' +
          icon(it.icon, 20) + '<span>' + escapeHtml(it.label) + '</span></button></li>';
      }).join('');
    }
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigate(btn.getAttribute('data-nav'), null);
      });
    });
  }

  function updateScratchpadFab() {
    var fab = document.getElementById('scratchpad-fab');
    var cFab = document.getElementById('casio-fab');
    var show =
      state.tab === 'practice' ||
      (state.tab === 'exam' && state.examSession) ||
      state.subView === 'diagnostic';
    if (fab) fab.classList.toggle('hidden', !show);
    if (cFab) cFab.classList.toggle('hidden', !show);
  }

  function navigate(tab, subView) {
    if (state.tab === 'exam' && state.examSession && !state.examSession.submitted && tab !== 'exam') {
      if (!global.confirm('Đang trong giờ làm bài thi. Rời trang sẽ lưu nháp để em tiếp tục sau?')) return;
      saveExamDraft();
      stopExamTimer();
      state.examSession = null;
    }
    state.tab = tab;
    state.subView = subView || null;
    renderNav();
    render();
    updateScratchpadFab();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* =========================================================
     Render Dispatcher
     ========================================================= */
  function render() {
    var main = document.getElementById('app-main');
    if (!main) return;
    var html = '';
    if (state.subView === 'flashcard') html = renderFlashcardView();
    else if (state.subView === 'sprint') html = renderSprintView();
    else if (state.subView === 'diagnostic') html = renderDiagnosticView();
    else if (state.subView === 'study_guide') html = renderStudyGuideView();
    else if (state.tab === 'home') html = renderHomeView();
    else if (state.tab === 'learn') html = renderLearnView();
    else if (state.tab === 'practice') html = renderPracticeView();
    else if (state.tab === 'exam') html = renderExamView();
    else if (state.tab === 'formulas') html = renderFormulasView();
    else if (state.tab === 'profile') html = renderProfileView();

    main.innerHTML = html;
    renderMath(main);
    bindCurrentView(main);
    updateScratchpadFab();
  }

  /* =========================================================
     VIEW 1: TRANG CHỦ (100% Parity with Vật Lí 11 Dashboard)
     ========================================================= */
  function renderHomeView() {
    var chapters = getAllChapters();
    var mistakeCount = Object.keys(state.mistakes).length;
    var totalAttempts = Object.keys(state.attempts).length;
    var totalCorrect = Object.keys(state.attempts).filter(function (k) { return state.attempts[k].correct > 0; }).length;
    var daysLeft = state.examDate ? computeDaysUntilExam(state.examDate) : null;
    var countdownText = daysLeft === null
      ? 'Chưa đặt ngày thi'
      : daysLeft > 0 ? 'Còn ' + daysLeft + ' ngày nữa'
      : daysLeft === 0 ? 'Hôm nay là ngày thi!' : 'Đã qua ' + Math.abs(daysLeft) + ' ngày';

    return (
      '<div class="stack-lg">' +
        /* Hero Card */
        '<section class="card stack-md">' +
          '<div class="row-between" style="align-items:flex-start;">' +
            '<div class="stack-xs" style="min-width:0; flex:1;">' +
              '<h1 class="page-title">Toán 11 · Kết nối tri thức</h1>' +
              '<p class="text-sm text-muted" style="margin:0;">' +
                (totalAttempts > 0
                  ? 'Đã làm <strong class="tabular-nums">' + totalAttempts + '</strong> câu · <strong class="tabular-nums">' + totalCorrect + '</strong> câu nắm vững.'
                  : 'Chọn một chuyên đề hoặc cụm 5 câu bài tập tự luyện để bắt đầu.') +
              '</p>' +
            '</div>' +
            '<div class="streak-pill tabular-nums" aria-label="Chuỗi ' + state.streak.count + ' ngày học liên tiếp">' +
              '<span style="color:var(--accent-ch1); display:inline-flex;">' + icon('flame', 16) + '</span>' +
              '<span>' + (state.streak.count || 0) + ' ngày</span>' +
            '</div>' +
          '</div>' +

          '<div class="card-subtle row-between">' +
            '<div class="row">' +
              '<span style="color:var(--accent-ch1); display:inline-flex;">' + icon('calendar', 20) + '</span>' +
              '<div>' +
                '<label for="home-exam-date" class="text-xs font-semibold text-muted" style="display:block;">Ngày thi mục tiêu</label>' +
                '<span class="font-bold tabular-nums">' + escapeHtml(countdownText) + '</span>' +
              '</div>' +
            '</div>' +
            '<input id="home-exam-date" type="date" class="input" style="width:auto; min-width:150px;" value="' + escapeHtml(state.examDate) + '" />' +
          '</div>' +

          '<button type="button" class="cta-hero" id="cta-start-practice">' +
            '<span>' +
              '<span class="cta-hero-sub">Cụm 5 câu · Đủ 4 dạng bài</span>' +
              '<span class="cta-hero-main">Bắt đầu luyện tập</span>' +
            '</span>' +
            icon('arrow', 20) +
          '</button>' +
        '</section>' +

        /* Mistake review banner */
        (mistakeCount > 0
          ? '<button type="button" class="banner-card banner-card-warn" id="btn-review-mistakes">' +
              '<span class="stack-xs" style="text-align:left;">' +
                '<span class="font-bold" style="color:var(--color-error);">Có ' + mistakeCount + ' câu trong Giỏ câu sai</span>' +
                '<span class="text-xs text-muted">Làm đúng 2 lần liên tiếp để tự động xóa khỏi giỏ sai</span>' +
              '</span>' +
              '<span class="btn btn-danger btn-sm">Ôn ngay</span>' +
            '</button>'
          : '') +

        /* 2x2 Bento Grid */
        '<section class="bento-grid" aria-label="Công cụ ôn tập nhanh">' +
          '<button type="button" class="bento-card" data-bento="exam">' +
            '<span class="bento-icon">' + icon('clock', 20) + '</span>' +
            '<span><span class="bento-title" style="display:block;">Đề ôn tập 45p</span><span class="bento-sub">Đề chuẩn GDPT 2018 &amp; tự tạo đề</span></span>' +
          '</button>' +
          '<button type="button" class="bento-card" data-bento="sprint">' +
            '<span class="bento-icon">' + icon('sprint', 20) + '</span>' +
            '<span><span class="bento-title" style="display:block;">Lộ trình 7 ngày</span><span class="bento-sub">Phân bổ bài theo ngày thi</span></span>' +
          '</button>' +
          '<button type="button" class="bento-card" data-bento="flashcard">' +
            '<span class="bento-icon">' + icon('layers', 20) + '</span>' +
            '<span><span class="bento-title" style="display:block;">Thẻ ghi nhớ</span><span class="bento-sub">Công thức &amp; bài tập tự đổi số</span></span>' +
          '</button>' +
          '<button type="button" class="bento-card" data-bento="diagnostic">' +
            '<span class="bento-icon">' + icon('compass', 20) + '</span>' +
            '<span><span class="bento-title" style="display:block;">Kiểm tra nền tảng</span><span class="bento-sub">Rà soát nhanh 18 câu cơ bản</span></span>' +
          '</button>' +
        '</section>' +

        /* Full-width Image Study Guide Card */
        '<button type="button" class="banner-card" id="btn-open-study-guide">' +
          '<span class="row" style="min-width:0; flex:1;">' +
            '<span class="bento-icon" style="flex-shrink:0;">' + icon('image', 20) + '</span>' +
            '<span style="min-width:0; text-align:left;">' +
              '<span class="font-bold text-sm" style="display:block;">Dán ảnh đề cương của lớp để học ngay</span>' +
              '<span class="text-xs text-muted" style="display:block;">Chụp/dán nhiều trang · Phiếu trả lời &amp; tự chấm offline</span>' +
            '</span>' +
          '</span>' +
          '<span style="color:var(--accent-ch1); flex-shrink:0;">' + icon('arrow', 18) + '</span>' +
        '</button>' +

        /* Quick Interactive Lab Shortcut */
        '<div class="bento-grid">' +
          '<button type="button" class="banner-card" id="btn-quick-lab2d">' +
            '<span class="row" style="min-width:0;">' +
              '<span class="bento-icon" style="flex-shrink:0;">' + icon('compass', 18) + '</span>' +
              '<span style="text-align:left;"><span class="font-bold text-sm" style="display:block;">Đồ thị 2D</span><span class="text-xs text-muted">Lượng giác, Mũ-Log, Tiếp tuyến</span></span>' +
            '</span>' +
          '</button>' +
          '<button type="button" class="banner-card" id="btn-quick-lab3d">' +
            '<span class="row" style="min-width:0;">' +
              '<span class="bento-icon" style="flex-shrink:0;">' + icon('cube', 18) + '</span>' +
              '<span style="text-align:left;"><span class="font-bold text-sm" style="display:block;">Hình không gian 3D</span><span class="text-xs text-muted">Xoay nét đứt &amp; 8 kịch bản</span></span>' +
            '</span>' +
          '</button>' +
        '</div>' +

        '<button type="button" class="banner-card" id="btn-quick-parser">' +
          '<span class="row" style="min-width:0; flex:1;">' +
            '<span class="bento-icon" style="flex-shrink:0;">' + icon('bulb', 18) + '</span>' +
            '<span style="min-width:0; text-align:left;">' +
              '<span class="font-bold text-sm" style="display:block;">Nhập đề Toán tiếng Việt để tự dựng hình 2D / 3D</span>' +
              '<span class="text-xs text-muted" style="display:block;">Phân tích Offline · Tự vẽ hình &amp; tính đáp số kiểm chứng</span>' +
            '</span>' +
          '</span>' +
          '<span style="color:var(--accent-ch1); flex-shrink:0;">' + icon('arrow', 18) + '</span>' +
        '</button>' +

        /* Full-year Syllabus (9 chapters · 33 lessons) */
        '<section class="stack-sm">' +
          '<div class="row-between">' +
            '<h2 class="section-title">Chương trình cả năm (' + chapters.length + ' chương · ' + getAllLessons().length + ' bài)</h2>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="btn-view-all-lessons" style="color:var(--accent-ch1);">Xem ' + getAllLessons().length + ' bài</button>' +
          '</div>' +
          '<div class="syllabus-grid">' +
            chapters.map(function (ch) {
              var st = getChapterStats(ch.id);
              return (
                '<button type="button" class="chapter-card" data-open-chapter="' + ch.id + '">' +
                  '<div class="stack-xs">' +
                    '<div class="row-between">' +
                      '<span class="badge">' + escapeHtml(ch.number) + '</span>' +
                      '<span class="badge badge-brand">' + escapeHtml(ch.semester) + '</span>' +
                    '</div>' +
                    '<strong style="font-size:0.95rem; line-height:1.35;">' + escapeHtml(ch.title) + '</strong>' +
                    '<span class="text-xs text-muted">' + escapeHtml(ch.subtitle) + '</span>' +
                  '</div>' +
                  '<div class="stack-xs">' +
                    '<div class="progress-track"><div class="progress-fill" style="width:' + st.pct + '%;"></div></div>' +
                    '<span class="text-xs text-muted tabular-nums">' + ch.lessons.length + ' bài · ' + st.pct + '% hoàn thành</span>' +
                  '</div>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</section>' +
      '</div>'
    );
  }

  /* =========================================================
     VIEW 2: HỌC (33 Bài SGK Accordion + Đồ thị 2D + Hình 3D)
     ========================================================= */
  function renderLearnView() {
    var subTabs =
      '<div class="segmented segmented-4" role="tablist">' +
        '<button type="button" class="seg-btn ' + (state.learnSubTab === 'lessons' ? 'is-active' : '') + '" data-learn-tab="lessons">33 Bài</button>' +
        '<button type="button" class="seg-btn ' + (state.learnSubTab === 'graph2d' ? 'is-active' : '') + '" data-learn-tab="graph2d">Đồ thị 2D</button>' +
        '<button type="button" class="seg-btn ' + (state.learnSubTab === 'solid3d' ? 'is-active' : '') + '" data-learn-tab="solid3d">Hình 3D</button>' +
        '<button type="button" class="seg-btn ' + (state.learnSubTab === 'parser' ? 'is-active' : '') + '" data-learn-tab="parser">Tự dựng</button>' +
      '</div>';

    if (state.learnSubTab === 'graph2d') {
      var h2 = global.MATH11_LABS ? global.MATH11_LABS.render2D({ onSendToScratchpad: sendImageToScratchpad }) : render2DLabHtml();
      return '<div class="stack-md"><h1 class="page-title">Xưởng Đồ Thị Tương Tác 2D</h1>' + subTabs + h2 + '</div>';
    }
    if (state.learnSubTab === 'solid3d') {
      var h3 = global.MATH11_LABS ? global.MATH11_LABS.render3D({ onSendToScratchpad: sendImageToScratchpad }) : render3DLabHtml();
      return '<div class="stack-md"><h1 class="page-title">Phòng Hình Không Gian 3D</h1>' + subTabs + h3 + '</div>';
    }
    if (state.learnSubTab === 'parser' && global.MATH11_PARSER) {
      return '<div class="stack-md"><h1 class="page-title">Đọc đề Toán &amp; Tự dựng hình</h1>' + subTabs + global.MATH11_PARSER.renderParserHtml() + '</div>';
    }

    var chapters = getAllChapters();
    var q = state.learnQuery.trim().toLowerCase();
    var filteredChapters = chapters.filter(function (ch) {
      return state.learnChapter === 'all' || ch.id === state.learnChapter;
    });

    var blocks = [];
    for (var i = 0; i < filteredChapters.length; i++) {
      var ch = filteredChapters[i];
      var matchingLessons = ch.lessons.filter(function (l) {
        if (!q) return true;
        var hay = (l.title + ' ' + l.theoryHtml + ' ' + l.methodsHtml + ' ' + l.trap).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      if (matchingLessons.length === 0) continue;

      blocks.push(
        '<div class="stack-sm">' +
          '<div class="row-between">' +
            '<h2 class="section-title">' + escapeHtml(ch.number + ': ' + ch.title) + '</h2>' +
            '<span class="badge">' + escapeHtml(ch.semester) + ' · ' + ch.lessons.length + ' bài</span>' +
          '</div>' +
          matchingLessons.map(function (l) {
            var isOpen = state.openLessonId === l.id;
            var isDone = !!state.doneLessons[l.id];
            return (
              '<div class="accordion">' +
                '<button type="button" class="accordion-head" data-toggle-lesson="' + l.id + '" aria-expanded="' + isOpen + '">' +
                  '<span class="row" style="min-width:0;">' +
                    (isDone ? '<span class="badge badge-success">Đã học</span>' : '<span class="badge badge-brand tabular-nums">Bài ' + l.lessonNumber + '</span>') +
                    '<strong class="text-sm" style="text-align:left;">' + escapeHtml(l.title.replace(/^Bài \d+:\s*/, '')) + '</strong>' +
                  '</span>' +
                  '<span style="color:var(--text-secondary); transform:rotate(' + (isOpen ? '180' : '0') + 'deg); transition:transform 0.15s ease;">' + icon('chevron', 18) + '</span>' +
                '</button>' +
                (isOpen
                  ? '<div class="accordion-body">' +
                      '<div class="lesson-block"><h4>1. Định nghĩa &amp; Định lý cốt lõi</h4>' + l.theoryHtml + '</div>' +
                      '<div class="lesson-block"><h4>2. Các dạng toán &amp; Phương pháp giải nhanh</h4>' + l.methodsHtml + '</div>' +
                      '<div class="trap-box"><div class="trap-title">' + icon('warn', 16) + '<span>Bẫy Mất Điểm Toán 11</span></div><div>' + renderRichInline(l.trap) + '</div></div>' +
                      '<div class="casio-box"><div class="casio-title">' + icon('calc', 16) + '<span>Mẹo bấm máy Casio fx-580VN X / 880BTG</span></div><div>' + l.casioTipsHtml + '</div></div>' +
                      '<div class="row-wrap">' +
                        '<button type="button" class="btn ' + (isDone ? 'btn-success' : 'btn-primary') + ' btn-sm" data-mark-lesson="' + l.id + '">' +
                          icon('check', 16) + '<span>' + (isDone ? 'Đã nắm bài này' : 'Đánh dấu đã học') + '</span>' +
                        '</button>' +
                        '<button type="button" class="btn btn-secondary btn-sm" data-practice-ch="' + ch.id + '">Luyện ' + escapeHtml(ch.number) + '</button>' +
                        (l.labLink
                          ? '<button type="button" class="btn btn-subtle btn-sm" data-open-lab="' + l.labLink.tab + ':' + l.labLink.mode + '">' + escapeHtml(l.labLink.label) + '</button>'
                          : '') +
                      '</div>' +
                    '</div>'
                  : '') +
              '</div>'
            );
          }).join('') +
        '</div>'
      );
    }

    return (
      '<div class="stack-md">' +
        '<div><h1 class="page-title">Sổ tay Lý thuyết &amp; 33 Bài SGK</h1>' +
        '<p class="text-sm text-muted" style="margin:4px 0 0;">Toán 11 Kết nối tri thức — kèm phương pháp giải, bẫy mất điểm và mẹo bấm Casio.</p></div>' +
        subTabs +
        '<div class="stack-sm">' +
          '<input type="search" id="learn-search" class="input" placeholder="Tìm nhanh định lý, công thức, bài học..." value="' + escapeHtml(state.learnQuery) + '" />' +
          '<div class="chip-scroll">' +
            '<button type="button" class="chip ' + (state.learnChapter === 'all' ? 'is-active' : '') + '" data-learn-ch="all">Tất cả (9)</button>' +
            chapters.map(function (c) {
              return '<button type="button" class="chip ' + (state.learnChapter === c.id ? 'is-active' : '') + '" data-learn-ch="' + c.id + '">' + escapeHtml(c.number) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        (blocks.length > 0 ? blocks.join('') : '<div class="card text-sm text-muted">Không tìm thấy bài học phù hợp từ khóa.</div>') +
      '</div>'
    );
  }

  /* =========================================================
     VIEW 3: LUYỆN (Cụm 5 câu · Đủ 4 dạng bài · Giỏ câu sai)
     ========================================================= */
  function buildPracticeList() {
    if (state.practiceMode === 'generated') {
      if (state.practiceList.length === 0 || !state.practiceList[0].isGenerated) {
        var ENG = global.MATH11_ENGINE;
        if (ENG && state.practiceGenCh === 'adaptive') {
          state.practiceList = ENG.adaptiveBatch(5, getAdaptiveStats());
        } else if (state.practiceGenCh === 'ch1') {
          state.practiceList = [
            generateParametricQuestion('trig_deg_rad_val'),
            generateParametricQuestion('trig_count_roots'),
            generateParametricQuestion('trig_deg_rad_val'),
            generateParametricQuestion('trig_count_roots'),
            generateParametricQuestion('trig_deg_rad_val')
          ];
        } else if (state.practiceGenCh === 'ch2') {
          state.practiceList = [
            generateParametricQuestion('csc_un'),
            generateParametricQuestion('csc_sn'),
            generateParametricQuestion('csn_un'),
            generateParametricQuestion('seq_system'),
            generateParametricQuestion('seq_system')
          ];
        } else if (state.practiceGenCh === 'ch3') {
          state.practiceList = [
            generateParametricQuestion('stats_mean'),
            generateParametricQuestion('stats_median'),
            generateParametricQuestion('stats_quantile'),
            generateParametricQuestion('stats_mode'),
            generateParametricQuestion('stats_5groups')
          ];
        } else if (state.practiceGenCh === 'ch4') {
          state.practiceList = [
            generateParametricQuestion('geo_thales'),
            generateParametricQuestion('geo_menelaus'),
            generateParametricQuestion('geo_section_area'),
            generateParametricQuestion('geo_thales'),
            generateParametricQuestion('geo_section_area')
          ];
        } else if (state.practiceGenCh === 'ch5') {
          state.practiceList = [
            generateParametricQuestion('lim_frac'),
            generateParametricQuestion('lim_csn_inf'),
            generateParametricQuestion('lim_zero_over_zero'),
            generateParametricQuestion('lim_inf_conj'),
            generateParametricQuestion('cont_param')
          ];
        } else if (state.practiceGenCh === 'ch6') {
          state.practiceList = [
            generateParametricQuestion('exp_log_expr'),
            generateParametricQuestion('log_xy_expr'),
            generateParametricQuestion('log_eq'),
            generateParametricQuestion('explog_ineq'),
            generateParametricQuestion('compound_interest')
          ];
        } else if (state.practiceGenCh === 'ch7') {
          state.practiceList = [
            generateParametricQuestion('geo_dist_3lines'),
            generateParametricQuestion('pyr_rect_suite'),
            generateParametricQuestion('geo_frustum_vol'),
            generateParametricQuestion('pyr_rect_suite'),
            generateParametricQuestion('pyr_vol')
          ];
        } else if (state.practiceGenCh === 'ch8') {
          state.practiceList = [
            generateParametricQuestion('prob_both'),
            generateParametricQuestion('prob_atleast'),
            generateParametricQuestion('prob_union'),
            generateParametricQuestion('prob_exact_one'),
            generateParametricQuestion('prob_union')
          ];
        } else if (state.practiceGenCh === 'ch9') {
          state.practiceList = [
            generateParametricQuestion('deriv_tangent_kb'),
            generateParametricQuestion('deriv_frac'),
            generateParametricQuestion('deriv_vmax'),
            generateParametricQuestion('deriv_accel'),
            generateParametricQuestion('deriv_at')
          ];
        } else {
          state.practiceList = [
            generateParametricQuestion('trig_count_roots'),
            generateParametricQuestion('stats_5groups'),
            generateParametricQuestion('lim_inf_conj'),
            generateParametricQuestion('pyr_rect_suite'),
            generateParametricQuestion('deriv_vmax')
          ];
        }
        if (ENG && state.practiceGenCh !== 'adaptive') {
          var engTypes = ['mcq', 'mcq', 'true_false'];
          for (var ei = 0; ei < engTypes.length; ei++) {
            var eq = ENG.generate({ type: engTypes[ei], ch: /^ch\d$/.test(state.practiceGenCh) ? state.practiceGenCh : undefined, tag: 'p' + ei });
            if (eq) state.practiceList[ei] = eq;
          }
        }
      }
      return state.practiceList;
    }
    if (state.practiceMode === 'mistakes') {
      return getAllMistakePool().filter(function (q) { return !!state.mistakes[q.id]; });
    }
    var all = getAllQuestions();
    return all.filter(function (q) {
      if (state.practiceChapter !== 'all' && q.chapterId !== state.practiceChapter) return false;
      if (state.practiceType !== 'all' && q.type !== state.practiceType) return false;
      return true;
    });
  }

  function renderQuestionCard(q, idx, totalLabel, opts) {
    opts = opts || {};
    var isExam = !!opts.isExam;
    var ans = opts.answer;
    var checked = opts.checked;
    var showHint = opts.showHint;
    var typeLabel = q.type === 'mcq' ? 'Trắc nghiệm' : q.type === 'true_false' ? 'Đúng / Sai (4 ý)' : q.type === 'short_answer' ? 'Trả lời ngắn' : 'Tự luận';

    var body = '';
    if (q.type === 'mcq') {
      var letters = ['A', 'B', 'C', 'D'];
      body = '<div class="stack-xs">' + q.options.map(function (opt, i) {
        var cls = 'option-btn';
        if (checked) {
          if (i === q.answer) cls += ' is-correct';
          else if (ans === i) cls += ' is-wrong';
        } else if (ans === i) {
          cls += ' is-selected';
        }
        return '<button type="button" class="' + cls + '" data-q-mcq="' + escapeHtml(q.id) + '" data-opt="' + i + '"' + (checked ? ' disabled' : '') + '>' +
          '<span class="option-key">' + letters[i] + '</span><span>' + renderRichInline(opt) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'true_false') {
      var tfMap = ans && typeof ans === 'object' ? ans : {};
      body = '<div class="tf-table">' + q.statements.map(function (st) {
        var val = tfMap[st.label];
        var rowCls = 'tf-row';
        if (checked) {
          rowCls += val === st.answer ? ' is-correct' : ' is-wrong';
        }
        return '<div class="' + rowCls + '">' +
          '<div class="stack-xs" style="flex:1; min-width:0;">' +
            '<div class="text-sm"><span class="tf-label">' + st.label + ')</span>' + renderRichInline(st.text) + '</div>' +
            (checked ? '<div class="text-xs text-muted"><strong>Đáp án: ' + (st.answer ? 'Đúng' : 'Sai') + '.</strong> ' + renderRichInline(st.explain) + '</div>' : '') +
          '</div>' +
          '<div class="tf-toggles">' +
            '<button type="button" class="tf-btn ' + (val === true ? 'is-true-active' : '') + '" data-q-tf="' + escapeHtml(q.id) + '" data-tf-lbl="' + st.label + '" data-tf-val="true"' + (checked ? ' disabled' : '') + '>Đúng</button>' +
            '<button type="button" class="tf-btn ' + (val === false ? 'is-false-active' : '') + '" data-q-tf="' + escapeHtml(q.id) + '" data-tf-lbl="' + st.label + '" data-tf-val="false"' + (checked ? ' disabled' : '') + '>Sai</button>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    } else if (q.type === 'short_answer') {
      var curStr = ans == null ? '' : String(ans);
      body =
        '<div class="stack-xs">' +
          '<div class="row-between">' +
            '<label class="text-xs font-semibold text-muted" for="sa-' + escapeHtml(q.id) + '">Tối đa 4 ký tự (gồm cả dấu - và ,)</label>' +
            '<span class="badge ' + (curStr.length > 4 ? 'badge-warn' : '') + ' tabular-nums">' + curStr.length + '/4</span>' +
          '</div>' +
          '<input id="sa-' + escapeHtml(q.id) + '" type="text" inputmode="decimal" class="input tabular-nums" ' +
            (isExam ? 'maxlength="4"' : '') +
            ' placeholder="VD: 0,5 hoặc -1,5 hoặc 12" value="' + escapeHtml(curStr) + '" data-q-sa="' + escapeHtml(q.id) + '"' + (checked ? ' disabled' : '') + ' />' +
          (!isExam ? '<span class="text-xs text-muted">Ở chế độ Luyện tập, có thể nhập dấu <code>,</code> hoặc <code>.</code> (hoặc phân số như <code>1/2</code> để máy nhắc cách ghi chuẩn).</span>' : '') +
        '</div>';
    } else {
      // essay
      var essayStr = ans == null ? '' : String(ans);
      var syms = ['π', '√', '≤', '≥', '≠', '∞', '⊥', '∥', '⇒', '⇔', '∈', '°'];
      body =
        '<div class="stack-xs">' +
          '<div class="symbol-bar">' + syms.map(function (sym) {
            return '<button type="button" class="symbol-btn" data-insert-sym="' + sym + '" data-target-essay="es-' + escapeHtml(q.id) + '">' + sym + '</button>';
          }).join('') + '</div>' +
          '<textarea id="es-' + escapeHtml(q.id) + '" class="textarea" placeholder="Nhập các bước giải nháp của em rồi đối chiếu thang điểm..." data-q-essay="' + escapeHtml(q.id) + '">' + escapeHtml(essayStr) + '</textarea>' +
        '</div>';
    }

    var feedbackHtml = '';
    if (checked) {
      var bannerCls = checked.ok ? 'badge-success' : 'badge-error';
      var bannerText = q.type === 'true_false'
        ? 'Đúng ' + checked.matched + '/4 ý · ' + fmtVi(checked.points, 2) + ' điểm'
        : q.type === 'essay'
          ? 'Đối chiếu thang điểm tự chấm'
          : checked.ok ? 'Chính xác!' : 'Chưa chính xác';
      feedbackHtml =
        '<div class="stack-xs">' +
          '<div class="row-wrap">' +
            '<span class="badge ' + bannerCls + '">' + escapeHtml(bannerText) + '</span>' +
            (checked.message ? '<span class="text-sm font-semibold" style="color:' + (checked.formatReminder ? 'var(--color-warn)' : checked.ok ? 'var(--color-success)' : 'var(--color-error)') + ';">' + escapeHtml(checked.message) + '</span>' : '') +
          '</div>' +
          '<div class="solution-box"><strong>Hướng dẫn giải chi tiết:</strong> ' + renderRichInline(q.explanation) +
            (q.rubric ? '<ul style="margin:6px 0 0; padding-left:1.25rem;">' + q.rubric.map(function (r) { return '<li>' + renderRichInline(r) + '</li>'; }).join('') + '</ul>' : '') +
          '</div>' +
          (q.trap ? '<div class="trap-box"><div class="trap-title">' + icon('warn', 16) + '<span>Bẫy Mất Điểm Toán 11</span></div><div>' + renderRichInline(q.trap) + '</div></div>' : '') +
        '</div>';
    }

    return (
      '<article class="card stack-sm">' +
        '<div class="row-between">' +
          '<div class="row-wrap">' +
            '<span class="badge badge-brand">' + escapeHtml(totalLabel || ('Câu ' + (idx + 1))) + '</span>' +
            '<span class="badge">' + escapeHtml(typeLabel) + '</span>' +
            '<span class="badge">' + escapeHtml(q.difficulty || '') + '</span>' +
            (q.isGenerated ? '<span class="badge badge-success">Tự đổi số</span>' : '') +
          '</div>' +
          (opts.extraAction || '') +
        '</div>' +
        '<div class="text-body">' + renderRichInline(q.stem) + '</div>' +
        (q.tableHtml ? '<div class="table-scroll q-table-wrap">' + q.tableHtml + '</div>' : '') +
        body +
        (!isExam && !checked
          ? '<div class="row-wrap">' +
              (q.hint ? '<button type="button" class="btn btn-subtle btn-sm" data-toggle-hint="' + escapeHtml(q.id) + '">' + icon('bulb', 16) + '<span>' + (showHint ? 'Ẩn gợi ý' : 'Gợi ý') + '</span></button>' : '') +
              '<button type="button" class="btn btn-primary btn-sm" data-check-q="' + escapeHtml(q.id) + '">' + (q.type === 'essay' ? 'Xem thang điểm' : 'Kiểm tra đáp án') + '</button>' +
            '</div>'
          : '') +
        (!isExam && showHint && !checked && q.hint
          ? '<div class="trap-box"><div class="trap-title">' + icon('bulb', 16) + '<span>Gợi ý bước đầu</span></div><div>' + renderRichInline(q.hint) + '</div></div>'
          : '') +
        feedbackHtml +
        (opts.reroll && checked
          ? '<div class="row-wrap"><button type="button" class="btn btn-subtle btn-sm" data-reroll-q="' + escapeHtml(q.id) + '">' + icon('refresh', 15) + '<span>' + (q.isGenerated ? 'Đổi số làm lại dạng này' : 'Luyện thêm câu tương tự (số mới)') + '</span></button></div>'
          : '') +
      '</article>'
    );
  }

  function renderPracticeView() {
    var chapters = getAllChapters();
    var mistakeCount = Object.keys(state.mistakes).length;
    var list = buildPracticeList();
    var chunkSize = 5;
    var totalChunks = Math.max(1, Math.ceil(list.length / chunkSize));
    if (state.practiceChunkIdx >= totalChunks) state.practiceChunkIdx = 0;
    var chunk = list.slice(state.practiceChunkIdx * chunkSize, state.practiceChunkIdx * chunkSize + chunkSize);

    return (
      '<div class="stack-md">' +
        '<div class="row-between">' +
          '<div><h1 class="page-title">Luyện tập chống mất gốc</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">Chia cụm 5 câu · Đủ 4 dạng chuẩn GDPT 2018 · Có nút nổi vẽ nháp tay ở góc phải.</p></div>' +
        '</div>' +

        '<div class="segmented segmented-3">' +
          '<button type="button" class="seg-btn ' + (state.practiceMode === 'chunk' ? 'is-active' : '') + '" data-p-mode="chunk">Ngân hàng</button>' +
          '<button type="button" class="seg-btn ' + (state.practiceMode === 'generated' ? 'is-active' : '') + '" data-p-mode="generated">Tự đổi số</button>' +
          '<button type="button" class="seg-btn ' + (state.practiceMode === 'mistakes' ? 'is-active' : '') + '" data-p-mode="mistakes">Câu sai (' + mistakeCount + ')</button>' +
        '</div>' +

        (state.practiceMode === 'chunk'
          ? '<div class="card stack-xs" style="padding:0.875rem;">' +
              '<div class="row-wrap">' +
                '<select id="practice-ch-sel" class="select" style="flex:1; min-width:150px;">' +
                  '<option value="all"' + (state.practiceChapter === 'all' ? ' selected' : '') + '>Tất cả 9 chương</option>' +
                  chapters.map(function (c) {
                    return '<option value="' + c.id + '"' + (state.practiceChapter === c.id ? ' selected' : '') + '>' + escapeHtml(c.number + ': ' + c.title) + '</option>';
                  }).join('') +
                '</select>' +
                '<select id="practice-type-sel" class="select" style="flex:1; min-width:140px;">' +
                  '<option value="all"' + (state.practiceType === 'all' ? ' selected' : '') + '>Mọi dạng bài</option>' +
                  '<option value="mcq"' + (state.practiceType === 'mcq' ? ' selected' : '') + '>Trắc nghiệm (4 chọn)</option>' +
                  '<option value="true_false"' + (state.practiceType === 'true_false' ? ' selected' : '') + '>Đúng / Sai (4 ý)</option>' +
                  '<option value="short_answer"' + (state.practiceType === 'short_answer' ? ' selected' : '') + '>Trả lời ngắn</option>' +
                  '<option value="essay"' + (state.practiceType === 'essay' ? ' selected' : '') + '>Tự luận</option>' +
                '</select>' +
              '</div>' +
            '</div>'
          : state.practiceMode === 'generated'
            ? '<div class="card stack-xs" style="padding:0.875rem;">' +
                '<div class="row-wrap">' +
                  '<select id="practice-gen-ch" class="select" style="flex:1; min-width:170px;">' +
                    '<option value="adaptive"' + (state.practiceGenCh === 'adaptive' ? ' selected' : '') + '>Luyện thích ứng (ưu tiên chương hay sai)</option>' +
                    '<option value="all"' + (state.practiceGenCh === 'all' ? ' selected' : '') + '>Trộn cả năm (9 chương)</option>' +
                    '<option value="ch1"' + (state.practiceGenCh === 'ch1' ? ' selected' : '') + '>Chương I · Lượng giác &amp; đếm nghiệm</option>' +
                    '<option value="ch2"' + (state.practiceGenCh === 'ch2' ? ' selected' : '') + '>Chương II · Dãy số, CSC &amp; CSN</option>' +
                    '<option value="ch3"' + (state.practiceGenCh === 'ch3' ? ' selected' : '') + '>Chương III · Thống kê ghép nhóm (5 nhóm)</option>' +
                    '<option value="ch4"' + (state.practiceGenCh === 'ch4' ? ' selected' : '') + '>Chương IV · Quan hệ song song</option>' +
                    '<option value="ch5"' + (state.practiceGenCh === 'ch5' ? ' selected' : '') + '>Chương V · Giới hạn &amp; Hàm số liên tục</option>' +
                    '<option value="ch6"' + (state.practiceGenCh === 'ch6' ? ' selected' : '') + '>Chương VI · Hàm số mũ, Lôgarit &amp; Lãi kép</option>' +
                    '<option value="ch7"' + (state.practiceGenCh === 'ch7' ? ' selected' : '') + '>Chương VII · Vuông góc, Khoảng cách &amp; Thể tích</option>' +
                    '<option value="ch8"' + (state.practiceGenCh === 'ch8' ? ' selected' : '') + '>Chương VIII · Quy tắc tính xác suất</option>' +
                    '<option value="ch9"' + (state.practiceGenCh === 'ch9' ? ' selected' : '') + '>Chương IX · Đạo hàm, Tiếp tuyến &amp; Vmax</option>' +
                  '</select>' +
                  '<button type="button" class="btn btn-primary btn-sm" id="btn-regen-practice">' + icon('refresh', 16) + '<span>Sinh cụm 5 câu mới</span></button>' +
                '</div>' +
                '<span class="text-xs text-muted">Tự động sinh số liệu/bảng mới hoàn toàn bằng JavaScript và tự tính đáp án chính xác.</span>' +
              '</div>'
            : '') +

        (chunk.length === 0
          ? '<div class="card text-sm text-muted" style="text-align:center;">' +
              (state.practiceMode === 'mistakes' ? 'Giỏ câu sai đang trống — làm tốt lắm!' : 'Chưa có câu hỏi khớp bộ lọc này.') +
            '</div>'
          : '<div class="row-between">' +
              '<span class="text-xs font-semibold text-muted tabular-nums">Tìm thấy ' + list.length + ' câu · Cụm ' + (state.practiceChunkIdx + 1) + '/' + totalChunks + '</span>' +
              (totalChunks > 1
                ? '<div class="row"><button type="button" class="btn btn-subtle btn-sm" id="btn-chunk-prev"' + (state.practiceChunkIdx === 0 ? ' disabled' : '') + '>Trước</button>' +
                  '<button type="button" class="btn btn-subtle btn-sm" id="btn-chunk-next"' + (state.practiceChunkIdx >= totalChunks - 1 ? ' disabled' : '') + '>Sau</button></div>'
                : '') +
            '</div>' +
            chunk.map(function (q, i) {
              var extra = state.practiceMode === 'mistakes'
                ? '<button type="button" class="btn btn-subtle btn-sm" data-rm-mistake="' + escapeHtml(q.id) + '" title="Xóa khỏi giỏ sai">' + icon('trash', 15) + '</button>'
                : '';
              return renderQuestionCard(q, i, 'Câu ' + (state.practiceChunkIdx * chunkSize + i + 1), {
                answer: state.practiceAnswers[q.id],
                checked: state.practiceChecked[q.id],
                showHint: !!state.practiceHints[q.id],
                extraAction: extra,
                reroll: true
              });
            }).join('')) +
      '</div>'
    );
  }

  /* =========================================================
     VIEW 4: THI (90p chuẩn 2025 · 45p GK1/CK1/GK2/CK2 · Tự tạo đề)
     ========================================================= */
  function stopExamTimer() {
    if (state.examTimerId) {
      clearInterval(state.examTimerId);
      state.examTimerId = null;
    }
  }

  function saveExamDraft() {
    var ex = state.examSession;
    if (!ex || ex.submitted) return;
    writeJson('exam_draft', {
      title: ex.title,
      minutes: ex.minutes,
      examId: ex.examId || null,
      examCode: ex.examCode || null,
      questions: ex.questions,
      answers: ex.answers,
      flags: ex.flags,
      currentIdx: ex.currentIdx,
      remainingSec: ex.remainingSec,
      savedAt: Date.now()
    });
  }

  function clearExamDraft() {
    try { localStorage.removeItem(STORAGE_PREFIX + 'exam_draft'); } catch (e) {}
  }

  function startExamSession(title, minutes, questions, opts) {
    opts = opts || {};
    stopExamTimer();
    state.examSession = {
      title: title,
      minutes: minutes,
      examId: opts.examId || null,
      examCode: opts.examCode || null,
      questions: questions,
      answers: opts.answers ? Object.assign({}, opts.answers) : {},
      flags: opts.flags ? Object.assign({}, opts.flags) : {},
      currentIdx: typeof opts.currentIdx === 'number' ? opts.currentIdx : 0,
      remainingSec: typeof opts.remainingSec === 'number' ? opts.remainingSec : minutes * 60,
      submitted: false,
      result: null
    };
    saveExamDraft();
    state.examTimerId = setInterval(function () {
      if (!state.examSession || state.examSession.submitted) return;
      state.examSession.remainingSec -= 1;
      if (state.examSession.remainingSec % 5 === 0) saveExamDraft();
      var tEl = document.getElementById('exam-timer-val');
      if (tEl) {
        tEl.textContent = fmtClock(state.examSession.remainingSec);
        var wrap = tEl.closest('.exam-timer');
        if (wrap) wrap.classList.toggle('is-urgent', state.examSession.remainingSec <= 300);
      }
      if (state.examSession.remainingSec <= 0) {
        submitExam();
      }
    }, 1000);
    state.tab = 'exam';
    state.subView = null;
    renderNav();
    render();
  }

  function fmtClock(sec) {
    if (sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function buildStandardExam(preset) {
    return buildStandardExamFromData(getAllChapters(), preset);
  }

  function submitExam() {
    var ex = state.examSession;
    if (!ex || ex.submitted) return;
    stopExamTimer();

    var mcqCount = ex.questions.filter(function (q) { return q.type === 'mcq'; }).length;
    var tfCount = ex.questions.filter(function (q) { return q.type === 'true_false'; }).length;
    var saCount = ex.questions.filter(function (q) { return q.type === 'short_answer'; }).length;

    // Official 2025 weights when standard 12/4/6; otherwise proportional scale to 10
    var p1Weight = mcqCount === 12 && tfCount === 4 && saCount === 6 ? 0.25 : 0.25;
    var p3Weight = mcqCount === 12 && tfCount === 4 && saCount === 6 ? 0.5 : 0.5;
    var rawMax = mcqCount * p1Weight + tfCount * 1.0 + saCount * p3Weight;
    var rawScore = 0;
    var p1Score = 0, p2Score = 0, p3Score = 0;
    var checkedMap = {};
    var chStats = {};

    for (var i = 0; i < ex.questions.length; i++) {
      var q = ex.questions[i];
      var a = ex.answers[q.id];
      var cId = q.chapterId || 'other';
      if (!chStats[cId]) chStats[cId] = { total: 0, earned: 0, maxPts: 0 };
      chStats[cId].total += 1;

      if (q.type === 'mcq') {
        var ok = a === q.answer;
        checkedMap[q.id] = { ok: ok };
        chStats[cId].maxPts += p1Weight;
        if (ok) { rawScore += p1Weight; p1Score += p1Weight; chStats[cId].earned += p1Weight; }
        recordQuestionAttempt(q, ok);
      } else if (q.type === 'true_false') {
        var res = scoreTrueFalse(q.statements, a || {});
        checkedMap[q.id] = { ok: res.matched === 4, matched: res.matched, points: res.points };
        rawScore += res.points; p2Score += res.points;
        chStats[cId].maxPts += 1.0;
        chStats[cId].earned += res.points;
        recordQuestionAttempt(q, res.matched === 4);
      } else if (q.type === 'short_answer') {
        var saRes = checkShortAnswer(a || '', q.answer, q.tolerance, false);
        checkedMap[q.id] = { ok: saRes.ok, message: saRes.ok ? '' : 'Đáp số chuẩn: ' + fmtExam4(q.answer) };
        chStats[cId].maxPts += p3Weight;
        if (saRes.ok) { rawScore += p3Weight; p3Score += p3Weight; chStats[cId].earned += p3Weight; }
        recordQuestionAttempt(q, saRes.ok);
      } else {
        checkedMap[q.id] = { ok: true };
      }
    }

    clearExamDraft();
    var finalScore = rawMax > 0 ? roundNum((rawScore / rawMax) * 10, 2) : 0;
    ex.submitted = true;
    ex.result = {
      score10: finalScore,
      rawScore: roundNum(rawScore, 2),
      rawMax: roundNum(rawMax, 2),
      p1Score: roundNum(p1Score, 2),
      p1Max: roundNum(mcqCount * p1Weight, 2),
      p2Score: roundNum(p2Score, 2),
      p2Max: roundNum(tfCount * 1.0, 2),
      p3Score: roundNum(p3Score, 2),
      p3Max: roundNum(saCount * p3Weight, 2),
      elapsedSec: ex.minutes * 60 - Math.max(0, ex.remainingSec),
      checkedMap: checkedMap,
      chStats: chStats
    };

    state.examHistory.unshift({
      id: 'ex_' + Date.now(),
      title: ex.title,
      score: finalScore,
      date: new Date().toLocaleDateString('vi-VN'),
      elapsedSec: ex.result.elapsedSec
    });
    if (state.examHistory.length > 30) state.examHistory = state.examHistory.slice(0, 30);
    writeJson('exam_history', state.examHistory);
    render();
  }

  function renderAutoExamCard() {
    var ENG = global.MATH11_ENGINE;
    if (!ENG) return '';
    var opts = 'ABCDEFGHIJK'.split('').map(function (k) {
      return '<option value="' + k + '"' + (state.autoExamPreset === k ? ' selected' : '') + '>' + escapeHtml(ENG.PRESETS[k].title) + '</option>';
    }).join('');
    return (
      '<div class="card stack-sm">' +
        '<div class="row-between"><span class="badge badge-success">Tự sinh 100%</span><span class="badge">Số liệu mới mỗi lần</span></div>' +
        '<h2 class="section-title">Sinh đề tự động theo ma trận</h2>' +
        '<p class="text-sm text-muted" style="margin:0;">Đề 15p, 45p và 90p được lắp mới hoàn toàn ngay trên thiết bị, lời giải khớp số liệu. Mỗi đề có mã riêng để mở lại hoặc gửi cho bạn bè.</p>' +
        '<select id="auto-exam-preset" class="select">' + opts + '</select>' +
        '<button type="button" class="btn btn-primary btn-full" id="btn-auto-exam">Sinh đề mới</button>' +
        '<div class="row-wrap">' +
          '<input id="auto-exam-code" class="input" style="flex:1; min-width:150px;" placeholder="Nhập mã đề, ví dụ #T11-H8492A" autocomplete="off" autocapitalize="characters">' +
          '<button type="button" class="btn btn-subtle btn-sm" id="btn-auto-exam-code">Mở lại theo mã</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderExamView() {
    var ex = state.examSession;
    if (!ex) {
      var chapters = getAllChapters();
      var officialExams = getAllExams90();
      var draft = readJson('exam_draft', null);
      var hasDraft = draft && Array.isArray(draft.questions) && draft.questions.length > 0 && draft.remainingSec > 0;
      var draftAnswered = hasDraft ? draft.questions.filter(function (it) {
        var av = (draft.answers || {})[it.id];
        return it.type === 'true_false' ? (av && Object.keys(av).length > 0) : (av !== undefined && av !== '');
      }).length : 0;
      return (
        '<div class="stack-md">' +
          '<div><h1 class="page-title">Thi thử chuẩn cấu trúc 2025</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">Phần II Đúng/Sai chấm lũy tiến chuẩn Bộ GD&amp;ĐT: 1 ý = 0,1đ · 2 ý = 0,25đ · 3 ý = 0,5đ · 4 ý = 1,0đ.</p></div>' +

          (hasDraft
            ? '<div class="card stack-xs" style="border-color:var(--color-warn); background:var(--color-warn-soft);">' +
                '<div class="row-between"><span class="badge badge-warn">Đang làm dở</span><span class="text-xs font-semibold tabular-nums">Còn ' + fmtClock(draft.remainingSec) + '</span></div>' +
                '<strong class="text-sm">' + escapeHtml(draft.title) + '</strong>' +
                '<span class="text-xs text-muted tabular-nums">Đã làm ' + draftAnswered + '/' + draft.questions.length + ' câu · Đã tự lưu nháp</span>' +
                '<div class="row-wrap" style="margin-top:4px;">' +
                  '<button type="button" class="btn btn-primary btn-sm" id="btn-resume-draft">Tiếp tục làm bài</button>' +
                  '<button type="button" class="btn btn-subtle btn-sm" id="btn-discard-draft">Hủy nháp</button>' +
                '</div>' +
              '</div>'
            : '') +

          '<div class="stack-sm">' +
            '<div class="row-between"><h2 class="section-title">Bộ 4 Đề Chính Thức 90 Phút</h2><span class="badge badge-brand">Chuẩn 2025 · 22 câu</span></div>' +
            '<div class="bento-grid">' +
              officialExams.map(function (oe) {
                return (
                  '<div class="card stack-xs">' +
                    '<div class="row-between"><span class="badge badge-brand">' + escapeHtml(oe.number) + '</span><span class="badge tabular-nums">90p · 10đ</span></div>' +
                    '<strong class="text-sm" style="line-height:1.35;">' + escapeHtml(oe.title.replace(/\s*\(90 phút\)$/, '')) + '</strong>' +
                    '<span class="text-xs text-muted">' + escapeHtml(oe.scope) + '</span>' +
                    '<button type="button" class="btn btn-primary btn-sm" data-official-exam="' + oe.id + '" style="margin-top:6px;">Bắt đầu thi</button>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          renderAutoExamCard() +

          '<div class="card stack-sm">' +
            '<div class="row-between"><span class="badge">Trộn ngẫu nhiên</span><span class="badge tabular-nums">90 phút · Thang 10</span></div>' +
            '<h2 class="section-title">Thi thử tổng hợp cả năm (ngẫu nhiên)</h2>' +
            '<p class="text-sm text-muted" style="margin:0;">Tự động rút ngẫu nhiên: <strong>12 câu Phần I</strong> (3đ) + <strong>4 câu Phần II</strong> (4đ) + <strong>6 câu Phần III</strong> (3đ).</p>' +
            '<button type="button" class="btn btn-secondary btn-full" id="btn-start-full90">Tạo đề 90 phút ngẫu nhiên</button>' +
          '</div>' +

          '<div class="bento-grid">' +
            '<div class="card stack-xs">' +
              '<span class="badge">Giữa kì I · 45p</span>' +
              '<strong>Chương I–III</strong>' +
              '<span class="text-xs text-muted">8 MCQ + 2 Đ/S + 4 TLN</span>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-start-gk1" style="margin-top:6px;">Làm đề GK I</button>' +
            '</div>' +
            '<div class="card stack-xs">' +
              '<span class="badge">Cuối kì I · 45p</span>' +
              '<strong>Chương I–V</strong>' +
              '<span class="text-xs text-muted">8 MCQ + 2 Đ/S + 4 TLN</span>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-start-hk1" style="margin-top:6px;">Làm đề CK I</button>' +
            '</div>' +
            '<div class="card stack-xs">' +
              '<span class="badge">Giữa kì II · 45p</span>' +
              '<strong>Chương VI–VII</strong>' +
              '<span class="text-xs text-muted">8 MCQ + 2 Đ/S + 4 TLN</span>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-start-gk2" style="margin-top:6px;">Làm đề GK II</button>' +
            '</div>' +
            '<div class="card stack-xs">' +
              '<span class="badge">Cuối kì II · 45p</span>' +
              '<strong>Chương VI–IX</strong>' +
              '<span class="text-xs text-muted">8 MCQ + 2 Đ/S + 4 TLN</span>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-start-hk2" style="margin-top:6px;">Làm đề CK II</button>' +
            '</div>' +
          '</div>' +

          /* Custom Exam Builder */
          '<div class="card stack-sm">' +
            '<h2 class="section-title">Tự tạo đề ôn tập theo chương</h2>' +
            '<div class="row-wrap">' +
              '<div class="row-wrap" style="width:100%;">' +
                chapters.map(function (c) {
                  return '<label class="text-xs" style="display:inline-flex; gap:4px; align-items:center;"><input type="checkbox" data-ce-ch="' + c.id + '" checked>' + escapeHtml(c.number.replace('Chương ', 'Ch. ')) + '</label>';
                }).join('') +
              '</div>' +
              '<select id="custom-exam-min" class="select" style="width:120px;">' +
                '<option value="15">15 phút</option>' +
                '<option value="45" selected>45 phút</option>' +
                '<option value="90">90 phút</option>' +
              '</select>' +
            '</div>' +
            '<div class="calc-grid">' +
              '<label class="text-xs text-muted">MCQ<input id="ce-mcq" type="number" min="0" max="20" value="4" class="input" style="margin-top:4px;"></label>' +
              '<label class="text-xs text-muted">Đúng/Sai<input id="ce-tf" type="number" min="0" max="6" value="1" class="input" style="margin-top:4px;"></label>' +
              '<label class="text-xs text-muted">TL ngắn<input id="ce-sa" type="number" min="0" max="10" value="2" class="input" style="margin-top:4px;"></label>' +
            '</div>' +
            '<div class="row-wrap">' +
              '<select id="ce-lv" class="select" style="flex:1; min-width:140px;">' +
                '<option value="basic">Cơ bản</option><option value="exam" selected>Chuẩn thi</option><option value="hard">Nâng cao 8+ 9+</option>' +
              '</select>' +
              '<select id="ce-src" class="select" style="flex:1; min-width:170px;">' +
                '<option value="mix">Ngân hàng + tự sinh mới</option><option value="gen" selected>100% tự sinh số liệu mới</option>' +
              '</select>' +
            '</div>' +
            '<input id="ce-seed" class="input" placeholder="Mã đề (tùy chọn, để mở lại đề tự sinh cũ)" autocomplete="off" autocapitalize="characters">' +
            '<button type="button" class="btn btn-subtle btn-full" id="btn-start-custom">Tạo &amp; bắt đầu làm đề</button>' +
          '</div>' +

          '<button type="button" class="banner-card" id="btn-exam-sg">' +
            '<span class="row">' +
              '<span class="bento-icon">' + icon('image', 18) + '</span>' +
              '<span style="text-align:left;"><strong class="text-sm" style="display:block;">Làm đề cương dán ảnh của lớp</strong><span class="text-xs text-muted">Phiếu trả lời &amp; tự chấm offline</span></span>' +
            '</span>' +
            icon('arrow', 18) +
          '</button>' +
        '</div>'
      );
    }

    if (ex.submitted && ex.result) {
      var r = ex.result;
      var chLookup = {};
      getAllChapters().forEach(function (c) { chLookup[c.id] = c; });
      var chRows = Object.keys(r.chStats || {}).sort().map(function (cid) {
        var st = r.chStats[cid];
        var pct = st.maxPts > 0 ? Math.round((st.earned / st.maxPts) * 100) : 0;
        var ch = chLookup[cid];
        var weak = pct < 60;
        return (
          '<div class="row-between card-subtle">' +
            '<div class="stack-xs" style="flex:1; min-width:0;">' +
              '<div class="row-between"><strong class="text-xs">' + escapeHtml(ch ? ch.number : cid) + '</strong><span class="badge ' + (weak ? 'badge-error' : 'badge-success') + ' tabular-nums">' + pct + '%</span></div>' +
              '<div class="progress-track"><div class="progress-fill ' + (weak ? '' : 'progress-fill-success') + '" style="width:' + pct + '%;' + (weak ? ' background:var(--color-error);' : '') + '"></div></div>' +
              '<span class="text-xs text-muted tabular-nums">' + fmtVi(st.earned, 2) + '/' + fmtVi(st.maxPts, 2) + 'đ · ' + st.total + ' câu</span>' +
            '</div>' +
            (weak && ch ? '<button type="button" class="btn btn-subtle btn-sm" data-practice-ch="' + cid + '">Luyện ngay</button>' : '') +
          '</div>'
        );
      }).join('');
      return (
        '<div class="stack-md">' +
          '<div class="card stack-sm" style="text-align:center;">' +
            '<span class="badge badge-success" style="margin:0 auto;">Đã nộp bài</span>' +
            '<h1 class="page-title tabular-nums" style="font-size:2rem; color:var(--accent-ch1);">' + fmtVi(r.score10, 2) + ' / 10</h1>' +
            '<p class="text-sm text-muted" style="margin:0;">' + escapeHtml(ex.title) + ' · Hoàn thành trong ' + fmtClock(r.elapsedSec) + '</p>' +
            '<div class="lab-stats" style="margin-top:8px;">' +
              '<div class="stat-tile"><div class="stat-label">Phần I (MCQ)</div><div class="stat-value">' + fmtVi(r.p1Score, 2) + '/' + fmtVi(r.p1Max, 2) + 'đ</div></div>' +
              '<div class="stat-tile"><div class="stat-label">Phần II (Đ/S)</div><div class="stat-value">' + fmtVi(r.p2Score, 2) + '/' + fmtVi(r.p2Max, 2) + 'đ</div></div>' +
              '<div class="stat-tile"><div class="stat-label">Phần III (TLN)</div><div class="stat-value">' + fmtVi(r.p3Score, 2) + '/' + fmtVi(r.p3Max, 2) + 'đ</div></div>' +
              '<div class="stat-tile"><div class="stat-label">Điểm quy đổi</div><div class="stat-value">' + fmtVi(r.score10, 2) + '/10</div></div>' +
            '</div>' +
            '<div class="row-wrap" style="justify-content:center; margin-top:8px;">' +
              (ex.examCode ? '<button type="button" class="btn btn-subtle btn-sm" data-copy-code="' + escapeHtml(ex.examCode) + '">' + icon('copy', 15) + '<span>Sao chép mã ' + escapeHtml(ex.examCode) + '</span></button>' : '') +
              '<button type="button" class="btn btn-subtle btn-sm" id="btn-print-exam">In đề A4</button>' +
              '<button type="button" class="btn btn-subtle btn-sm" id="btn-print-exam-key">In kèm đáp án</button>' +
              '<button type="button" class="btn btn-primary" id="btn-exit-exam">Quay lại chọn đề</button>' +
            '</div>' +
          '</div>' +
          (chRows ? '<div class="card stack-xs"><h2 class="section-title">Phân tích theo Chương (câu sai đã lưu vào Giỏ sai)</h2>' + chRows + '</div>' : '') +
          '<h2 class="section-title">Xem lại lời giải chi tiết</h2>' +
          ex.questions.map(function (q, i) {
            return renderQuestionCard(q, i, 'Câu ' + (i + 1), {
              isExam: true,
              answer: ex.answers[q.id],
              checked: r.checkedMap[q.id]
            });
          }).join('') +
        '</div>'
      );
    }

    // Active Exam Runner
    var q = ex.questions[ex.currentIdx];
    var isFlagged = !!ex.flags[q.id];
    var partGroups = [
      { label: 'Phần I · Trắc nghiệm (0,25đ/câu)', type: 'mcq' },
      { label: 'Phần II · Đúng / Sai (1,0đ/câu)', type: 'true_false' },
      { label: 'Phần III · Trả lời ngắn (0,5đ/câu)', type: 'short_answer' }
    ];
    var answeredTotal = 0;
    var flaggedTotal = Object.keys(ex.flags).filter(function (k) { return !!ex.flags[k]; }).length;
    var paletteSectionsHtml = partGroups.map(function (pg) {
      var btns = [];
      for (var pi = 0; pi < ex.questions.length; pi++) {
        var item = ex.questions[pi];
        if (item.type !== pg.type) continue;
        var a = ex.answers[item.id];
        var answered = item.type === 'true_false'
          ? (a && Object.keys(a).length > 0)
          : (a !== undefined && a !== '');
        if (answered) answeredTotal++;
        btns.push('<button type="button" class="palette-btn ' +
          (pi === ex.currentIdx ? 'is-current ' : '') +
          (answered ? 'is-answered ' : '') +
          (ex.flags[item.id] ? 'is-flagged' : '') +
          '" data-pal-idx="' + pi + '">' + (pi + 1) + '</button>');
      }
      if (btns.length === 0) return '';
      return '<div class="stack-xs"><span class="text-xs font-semibold text-muted">' + escapeHtml(pg.label) + '</span><div class="palette-grid">' + btns.join('') + '</div></div>';
    }).join('');

    return (
      '<div class="stack-md">' +
        '<div class="card row-between" style="padding:0.75rem 1rem;">' +
          '<div class="stack-xs" style="min-width:0;">' +
            '<strong class="text-sm">' + escapeHtml(ex.title) + '</strong>' +
            '<div class="row-wrap" style="gap:6px; align-items:center;">' +
              '<span class="text-xs text-muted tabular-nums">Câu ' + (ex.currentIdx + 1) + '/' + ex.questions.length + '</span>' +
              (ex.examCode ? '<button type="button" class="btn btn-subtle btn-sm" style="padding:2px 8px; font-size:0.72rem;" data-copy-code="' + escapeHtml(ex.examCode) + '">' + icon('copy', 13) + '<span>Sao chép mã ' + escapeHtml(ex.examCode) + '</span></button>' : '') +
              '<button type="button" class="btn btn-subtle btn-sm" style="padding:2px 8px; font-size:0.72rem;" id="btn-print-exam">In đề A4</button>' +
            '</div>' +
          '</div>' +
          '<div class="row">' +
            '<span class="exam-timer ' + (ex.remainingSec <= 300 ? 'is-urgent' : '') + '">' + icon('clock', 16) + '<span id="exam-timer-val">' + fmtClock(ex.remainingSec) + '</span></span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-submit-exam">Nộp bài</button>' +
          '</div>' +
        '</div>' +

        renderQuestionCard(q, ex.currentIdx, 'Câu ' + (ex.currentIdx + 1), {
          isExam: true,
          answer: ex.answers[q.id],
          extraAction: '<button type="button" class="btn ' + (isFlagged ? 'btn-danger' : 'btn-subtle') + ' btn-sm" id="btn-flag-q">' + icon('flag', 14) + '<span>' + (isFlagged ? 'Đã cắm cờ' : 'Phân vân') + '</span></button>'
        }) +

        '<div class="row-between">' +
          '<button type="button" class="btn btn-secondary" id="btn-exam-prev"' + (ex.currentIdx === 0 ? ' disabled' : '') + '>Câu trước</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-exam-next"' + (ex.currentIdx >= ex.questions.length - 1 ? ' disabled' : '') + '>Câu tiếp</button>' +
        '</div>' +

        '<div class="card stack-sm">' +
          '<div class="row-between"><span class="text-xs font-bold text-muted">Bảng câu hỏi (xanh: đã làm · chấm vàng: phân vân)</span><span class="text-xs font-semibold tabular-nums">' + answeredTotal + '/' + ex.questions.length + ' đã làm' + (flaggedTotal > 0 ? ' · ' + flaggedTotal + ' cờ' : '') + '</span></div>' +
          paletteSectionsHtml +
        '</div>' +
      '</div>'
    );
  }

  /* =========================================================
     VIEW 5: SỔ CÔNG THỨC
     ========================================================= */
  function renderFormulasView() {
    var chapters = getAllChapters();
    var q = state.formulaQuery.trim().toLowerCase();
    var cards = getAllFlashcards().filter(function (fc) {
      if (state.formulaChapter !== 'all' && fc.chapterId !== state.formulaChapter) return false;
      if (state.formulaOnlyStar && !state.formulaStars[fc.id]) return false;
      if (q && (fc.front + ' ' + fc.back + ' ' + fc.note + ' ' + fc.trap).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    return (
      '<div class="stack-md">' +
        '<div class="row-between">' +
          '<div><h1 class="page-title">Sổ Công Thức Toán 11</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">' + getAllFlashcards().length + ' công thức &amp; định lý trọng tâm 9 chương.</p></div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-go-fc">Luyện Flashcard 3D</button>' +
        '</div>' +

        '<div class="row-wrap">' +
          '<button type="button" class="btn btn-subtle btn-sm" id="btn-fc-lab2d">' + icon('compass', 16) + '<span>Đồ thị 2D</span></button>' +
          '<button type="button" class="btn btn-subtle btn-sm" id="btn-fc-lab3d">' + icon('cube', 16) + '<span>Hình 3D</span></button>' +
          '<button type="button" class="btn ' + (state.formulaOnlyStar ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="btn-fc-staronly">' + icon('star', 16) + '<span>Đã đánh dấu</span></button>' +
        '</div>' +

        '<input type="search" id="formula-search" class="input" placeholder="Tìm công thức, định lý..." value="' + escapeHtml(state.formulaQuery) + '" />' +
        '<div class="chip-scroll">' +
          '<button type="button" class="chip ' + (state.formulaChapter === 'all' ? 'is-active' : '') + '" data-fm-ch="all">Tất cả</button>' +
          chapters.map(function (c) {
            return '<button type="button" class="chip ' + (state.formulaChapter === c.id ? 'is-active' : '') + '" data-fm-ch="' + c.id + '">' + escapeHtml(c.number) + '</button>';
          }).join('') +
        '</div>' +

        '<div class="syllabus-grid">' +
          cards.map(function (fc) {
            var starred = !!state.formulaStars[fc.id];
            return (
              '<div class="card stack-xs">' +
                '<div class="row-between">' +
                  '<span class="badge badge-brand">' + escapeHtml(fc.chapterNumber) + '</span>' +
                  '<button type="button" class="btn btn-subtle btn-sm" data-star-fm="' + fc.id + '" aria-pressed="' + starred + '" style="' + (starred ? 'color:var(--color-warn); border-color:var(--color-warn);' : '') + '">' + icon('star', 15) + '</button>' +
                '</div>' +
                '<strong class="text-sm">' + renderRichInline(fc.front) + '</strong>' +
                '<div class="formula-block" style="margin:4px 0;">' + renderRichInline(fc.back) + '</div>' +
                '<span class="text-xs text-muted">' + renderRichInline(fc.note) + '</span>' +
                (fc.trap ? '<div class="trap-box" style="padding:0.5rem 0.65rem; font-size:0.78rem;"><strong>Bẫy:</strong> ' + renderRichInline(fc.trap) + '</div>' : '') +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  /* =========================================================
     VIEW 6: TÔI (Progress Dashboard, Mistakes, Backup JSON)
     ========================================================= */
  function renderProfileView() {
    var allFc = getAllFlashcards();
    var knownFc = allFc.filter(function (c) { return state.fcStatus[c.id] === 'known'; }).length;
    var fcPct = allFc.length ? Math.round((knownFc / allFc.length) * 100) : 0;
    var avgScore = state.examHistory.length
      ? roundNum(state.examHistory.reduce(function (s, e) { return s + e.score; }, 0) / state.examHistory.length, 2)
      : null;
    var chapters = getAllChapters();
    var mistakeIds = Object.keys(state.mistakes);

    return (
      '<div class="stack-md">' +
        '<h1 class="page-title">Tiến độ &amp; Cá nhân</h1>' +

        '<div class="lab-stats">' +
          '<div class="stat-tile"><div class="stat-label">Chuỗi học (Streak)</div><div class="stat-value">' + (state.streak.count || 0) + ' ngày</div></div>' +
          '<div class="stat-tile"><div class="stat-label">Flashcard đã thuộc</div><div class="stat-value">' + fcPct + '%</div></div>' +
          '<div class="stat-tile"><div class="stat-label">Điểm TB thi thử</div><div class="stat-value">' + (avgScore === null ? '—' : fmtVi(avgScore, 2)) + '</div></div>' +
          '<div class="stat-tile"><div class="stat-label">Giỏ câu sai</div><div class="stat-value">' + mistakeIds.length + ' câu</div></div>' +
        '</div>' +

        '<div class="card stack-sm">' +
          '<h2 class="section-title">Tiến độ 9 chương Toán 11</h2>' +
          chapters.map(function (c) {
            var st = getChapterStats(c.id);
            return (
              '<div class="progress-row">' +
                '<div class="row-between text-xs"><span class="font-semibold">' + escapeHtml(c.number + ' · ' + c.title) + '</span><span class="tabular-nums text-muted">' + st.pct + '%</span></div>' +
                '<div class="progress-track"><div class="progress-fill" style="width:' + st.pct + '%;"></div></div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +

        '<div class="card stack-sm">' +
          '<div class="row-between">' +
            '<h2 class="section-title">Giỏ câu sai (' + mistakeIds.length + ')</h2>' +
            (mistakeIds.length > 0 ? '<button type="button" class="btn btn-danger btn-sm" id="btn-prof-mistakes">Làm lại câu sai</button>' : '') +
          '</div>' +
          '<p class="text-xs text-muted" style="margin:0;">Tự động xóa khỏi giỏ khi em trả lời đúng lại câu đó 2 lần liên tiếp.</p>' +
        '</div>' +

        '<div class="card stack-sm">' +
          '<h2 class="section-title">Lịch sử thi thử (' + state.examHistory.length + ')</h2>' +
          (state.examHistory.length === 0
            ? '<p class="text-sm text-muted" style="margin:0;">Chưa có lần thi thử nào.</p>'
            : state.examHistory.slice(0, 10).map(function (h) {
                return '<div class="row-between card-subtle"><span class="text-sm">' + escapeHtml(h.title) + ' <span class="text-xs text-muted">(' + escapeHtml(h.date) + ')</span></span><strong class="badge badge-brand tabular-nums">' + fmtVi(h.score, 2) + 'đ</strong></div>';
              }).join('')) +
        '</div>' +

        (global.HUB11 ? global.HUB11.renderPomodoroCard() : '') +

        '<div class="card stack-sm">' +
          '<h2 class="section-title">Sao lưu &amp; Khôi phục dữ liệu (JSON)</h2>' +
          '<p class="text-xs text-muted" style="margin:0;">Toàn bộ tiến độ lưu độc lập dưới khóa <code>math11_kntt_</code>.</p>' +
          '<div class="row-wrap">' +
            '<button type="button" class="btn btn-secondary" id="btn-export-json">' + icon('download', 16) + '<span>Xuất JSON Toán 11</span></button>' +
            (global.HUB11 ? '<button type="button" class="btn btn-primary" id="btn-export-hub-json">' + icon('download', 16) + '<span>Sao lưu gộp cả 4 môn (.json)</span></button>' : '') +
            '<label class="btn btn-secondary" style="cursor:pointer;">' + icon('upload', 16) + '<span>Nhập JSON khôi phục</span><input type="file" id="input-import-json" accept="application/json" class="hidden" /></label>' +
            '<button type="button" class="btn btn-danger" id="btn-reset-all">' + icon('trash', 16) + '<span>Xóa dữ liệu Toán 11</span></button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* =========================================================
     SUB-VIEW: FLASHCARD 3D + BÀI TẬP TỰ ĐỔI SỐ
     ========================================================= */
  function rebuildFcQueue() {
    var all = getAllFlashcards();
    state.fcQueue = all.filter(function (c) {
      if (state.fcChapter !== 'all' && c.chapterId !== state.fcChapter) return false;
      if (state.fcFilter === 'forgotten' && state.fcStatus[c.id] !== 'forgot') return false;
      return true;
    });
    state.fcIndex = 0;
    state.fcFlipped = false;
  }

  function renderFlashcardView() {
    if (state.fcQueue.length === 0) rebuildFcQueue();
    var chapters = getAllChapters();
    var card = state.fcQueue[state.fcIndex];
    if (state.fcMode === 'dynamic' && !state.fcDynamicQ) {
      var engFc = global.MATH11_ENGINE;
      var fcTypes = ['mcq', 'true_false', 'short_answer'];
      state.fcDynamicQ = (engFc && engFc.generate({ type: fcTypes[randInt(0, 2)] })) || generateParametricQuestion();
      state.fcDynamicAns = null;
    }

    return (
      '<div class="stack-md">' +
        '<div class="row-between">' +
          '<button type="button" class="btn btn-subtle btn-sm" data-back-home>← Trang chủ</button>' +
          '<span class="text-xs font-semibold text-muted tabular-nums">Đã thuộc: ' +
            Object.keys(state.fcStatus).filter(function (k) { return state.fcStatus[k] === 'known'; }).length +
            '/' + getAllFlashcards().length + '</span>' +
        '</div>' +
        '<h1 class="page-title">Thẻ ghi nhớ &amp; Tự đổi số</h1>' +

        '<div class="segmented segmented-2">' +
          '<button type="button" class="seg-btn ' + (state.fcMode === 'cards' ? 'is-active' : '') + '" data-fc-mode="cards">Flashcard 3D</button>' +
          '<button type="button" class="seg-btn ' + (state.fcMode === 'dynamic' ? 'is-active' : '') + '" data-fc-mode="dynamic">Bài tập tự đổi số</button>' +
        '</div>' +

        (state.fcMode === 'dynamic'
          ? '<div class="stack-sm">' +
              renderQuestionCard(state.fcDynamicQ, 0, 'Tự đổi số', {
                answer: state.fcDynamicAns,
                checked: state.fcDynamicRes,
                showHint: false,
                extraAction: '<button type="button" class="btn btn-subtle btn-sm" id="btn-fc-regen">' + icon('refresh', 15) + '<span>Đổi số mới</span></button>'
              }) +
              '<button type="button" class="btn btn-primary btn-full" id="btn-fc-nextdyn">' + icon('refresh', 16) + '<span>Sinh bài mới ngẫu nhiên</span></button>' +
            '</div>'
          : '<div class="row-wrap">' +
              '<select id="fc-ch-sel" class="select" style="flex:1; min-width:140px;">' +
                '<option value="all">Tất cả 9 chương</option>' +
                chapters.map(function (c) { return '<option value="' + c.id + '"' + (state.fcChapter === c.id ? ' selected' : '') + '>' + escapeHtml(c.number) + '</option>'; }).join('') +
              '</select>' +
              '<button type="button" class="btn ' + (state.fcFilter === 'forgotten' ? 'btn-danger' : 'btn-subtle') + ' btn-sm" id="btn-fc-forgot-only">Hay quên</button>' +
              '<button type="button" class="btn btn-subtle btn-sm" id="btn-fc-shuffle">Xáo trộn</button>' +
            '</div>' +
            (!card
              ? '<div class="card text-sm text-muted" style="text-align:center;">Không có thẻ nào khớp bộ lọc.</div>'
              : '<div class="stack-sm">' +
                  '<div class="row-between text-xs text-muted tabular-nums"><span>Thẻ ' + (state.fcIndex + 1) + '/' + state.fcQueue.length + '</span><span>Chạm thẻ hoặc phím Space để lật · ←/→ chuyển thẻ</span></div>' +
                  '<div class="flashcard-scene">' +
                    '<div class="flashcard-inner ' + (state.fcFlipped ? 'is-flipped' : '') + '" id="fc-card-el" tabindex="0" role="button" aria-label="Lật thẻ ghi nhớ">' +
                      '<div class="flashcard-face">' +
                        '<div class="row-between"><span class="badge badge-brand">' + escapeHtml(card.chapterNumber) + '</span><span class="badge">' + (state.fcStatus[card.id] === 'known' ? 'Đã thuộc' : state.fcStatus[card.id] === 'forgot' ? 'Hay quên' : 'Mới') + '</span></div>' +
                        '<div style="text-align:center; font-size:1.125rem; font-weight:700; margin:auto 0;">' + renderRichInline(card.front) + '</div>' +
                        '<span class="text-xs text-muted" style="text-align:center;">Chạm để xem công thức đầy đủ</span>' +
                      '</div>' +
                      '<div class="flashcard-face flashcard-back">' +
                        '<span class="badge badge-success" style="align-self:flex-start;">Mặt sau · ' + escapeHtml(card.chapterNumber) + '</span>' +
                        '<div class="formula-block" style="margin:auto 0; text-align:center; font-size:1.05rem;">' + renderRichInline(card.back) + '</div>' +
                        '<div class="text-xs text-muted">' + renderRichInline(card.note) + '</div>' +
                        (card.trap ? '<div class="trap-box" style="padding:0.5rem 0.65rem; font-size:0.78rem;"><strong>Bẫy:</strong> ' + renderRichInline(card.trap) + '</div>' : '') +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="bento-grid">' +
                    '<button type="button" class="btn btn-danger" id="btn-fc-mark-forgot">Hay quên</button>' +
                    '<button type="button" class="btn btn-success" id="btn-fc-mark-known">Đã thuộc</button>' +
                  '</div>' +
                '</div>')) +
      '</div>'
    );
  }

  /* =========================================================
     SUB-VIEW: LỘ TRÌNH 7 NGÀY
     ========================================================= */
  function generateSprintPlan(targetExam, minutes) {
    var lessons = getAllLessons();
    var pool = targetExam === 'hk1'
      ? lessons.filter(function (l) { return l.semester === 'HK I'; })
      : targetExam === 'hk2'
        ? lessons.filter(function (l) { return l.semester === 'HK II'; })
        : lessons;
    var days = [];
    var perDay = Math.max(1, Math.ceil(pool.length / 7));
    for (var d = 0; d < 7; d++) {
      var dt = new Date();
      dt.setDate(dt.getDate() + d);
      var slice = pool.slice(d * perDay, d * perDay + perDay);
      var tasks = [];
      if (slice.length > 0) {
        tasks.push({ id: 'sp_' + d + '_1', title: 'Đọc lý thuyết: ' + slice.map(function (s) { return 'Bài ' + s.lessonNumber; }).join(', '), minutes: Math.round(minutes * 0.4), target: 'learn' });
      } else {
        tasks.push({ id: 'sp_' + d + '_1', title: 'Tổng ôn Sổ công thức & Bẫy mất điểm', minutes: Math.round(minutes * 0.35), target: 'formulas' });
      }
      tasks.push({ id: 'sp_' + d + '_2', title: d === 6 ? 'Làm 1 đề thi thử bấm giờ' : 'Luyện cụm 5 câu (đủ 4 dạng bài)', minutes: Math.round(minutes * 0.4), target: d === 6 ? 'exam' : 'practice' });
      tasks.push({ id: 'sp_' + d + '_3', title: 'Ôn 10 Flashcard công thức & bài tự đổi số', minutes: Math.max(5, minutes - Math.round(minutes * 0.8)), target: 'flashcard' });
      days.push({ day: d + 1, date: dt.toLocaleDateString('vi-VN'), tasks: tasks });
    }
    return { targetExam: targetExam, minutes: minutes, completed: {}, days: days };
  }

  function renderSprintView() {
    var sp = state.sprintPlan;
    var totalTasks = sp ? sp.days.reduce(function (s, d) { return s + d.tasks.length; }, 0) : 21;
    var doneTasks = sp ? Object.keys(sp.completed).filter(function (k) { return sp.completed[k]; }).length : 0;
    var pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

    return (
      '<div class="stack-md">' +
        '<button type="button" class="btn btn-subtle btn-sm" style="align-self:flex-start;" data-back-home>← Trang chủ</button>' +
        '<div><h1 class="page-title">Lộ trình cấp tốc 7 ngày</h1><p class="text-sm text-muted" style="margin:4px 0 0;">Tự phân bổ 33 bài SGK Toán 11 theo kì thi mục tiêu và thời gian học mỗi ngày.</p></div>' +

        '<div class="card stack-sm">' +
          '<div class="segmented segmented-3">' +
            '<button type="button" class="seg-btn ' + (state.sprintExam === 'hk1' ? 'is-active' : '') + '" data-sp-ex="hk1">HK I (Ch.I–V)</button>' +
            '<button type="button" class="seg-btn ' + (state.sprintExam === 'hk2' ? 'is-active' : '') + '" data-sp-ex="hk2">HK II (Ch.VI–IX)</button>' +
            '<button type="button" class="seg-btn ' + (state.sprintExam === 'all' ? 'is-active' : '') + '" data-sp-ex="all">Cả năm (33 bài)</button>' +
          '</div>' +
          '<div class="segmented segmented-3">' +
            [30, 45, 60].map(function (m) {
              return '<button type="button" class="seg-btn ' + (state.sprintMinutes === m ? 'is-active' : '') + '" data-sp-min="' + m + '">' + m + ' phút/ngày</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-full" id="btn-gen-sprint">' + (sp ? 'Tạo lại lộ trình 7 ngày' : 'Tạo lộ trình 7 ngày') + '</button>' +
        '</div>' +

        (sp
          ? '<div class="card stack-xs"><div class="row-between"><strong class="text-sm">Tiến độ: ' + doneTasks + '/' + totalTasks + ' nhiệm vụ (' + pct + '%)</strong></div>' +
            '<div class="progress-track"><div class="progress-fill progress-fill-success" style="width:' + pct + '%;"></div></div></div>' +
            sp.days.map(function (d) {
              return '<div class="card stack-xs">' +
                '<div class="row-between"><span class="badge badge-brand">Ngày ' + d.day + ' · ' + escapeHtml(d.date) + '</span></div>' +
                d.tasks.map(function (t) {
                  var chk = !!sp.completed[t.id];
                  return '<div class="row-between card-subtle" style="' + (chk ? 'background:var(--color-success-soft); border-color:var(--color-success-border);' : '') + '">' +
                    '<label class="row" style="flex:1; min-width:0; cursor:pointer;">' +
                      '<input type="checkbox" data-sp-chk="' + t.id + '"' + (chk ? ' checked' : '') + ' style="width:18px; height:18px; accent-color:var(--color-success);" />' +
                      '<span class="text-sm" style="' + (chk ? 'text-decoration:line-through; opacity:0.8;' : '') + '">' + escapeHtml(t.title) + ' <span class="text-xs text-muted">(' + t.minutes + 'p)</span></span>' +
                    '</label>' +
                    '<button type="button" class="btn btn-subtle btn-sm" data-sp-go="' + t.target + '">Mở</button>' +
                  '</div>';
                }).join('') +
              '</div>';
            }).join('')
          : '') +
      '</div>'
    );
  }

  /* =========================================================
     SUB-VIEW: KIỂM TRA NỀN TẢNG (18 câu · 2 câu / chương)
     ========================================================= */
  function renderDiagnosticView() {
    var items = global.MATH11_DIAGNOSTIC || [];
    if (state.diagDone) {
      var correctCount = items.filter(function (it) { return state.diagAnswers[it.id] === it.answer; }).length;
      var weakCh = {};
      items.forEach(function (it) {
        if (state.diagAnswers[it.id] !== it.answer) weakCh[it.chapterLabel] = (weakCh[it.chapterLabel] || 0) + 1;
      });
      var weakList = Object.keys(weakCh);
      return (
        '<div class="stack-md">' +
          '<div class="card stack-sm" style="text-align:center;">' +
            '<h1 class="page-title">Kết quả kiểm tra nền tảng</h1>' +
            '<div class="tabular-nums" style="font-size:2rem; font-weight:700; color:var(--accent-ch1);">' + correctCount + ' / ' + items.length + ' câu đúng</div>' +
            '<p class="text-sm text-muted" style="margin:0;">' + (weakList.length === 0 ? 'Nền tảng Toán 11 rất vững! Em có thể luyện nâng cao ngay.' : 'Các phần nên ôn lại trước: ' + escapeHtml(weakList.join(', ')) + '.') + '</p>' +
            '<div class="row-wrap" style="justify-content:center;">' +
              '<button type="button" class="btn btn-primary" id="btn-diag-learn">Mở 33 bài học SGK</button>' +
              '<button type="button" class="btn btn-secondary" id="btn-diag-retry">Làm lại 18 câu</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    var q = items[state.diagIdx];
    var pct = Math.round(((state.diagIdx + 1) / items.length) * 100);
    return (
      '<div class="stack-md">' +
        '<div class="row-between">' +
          '<button type="button" class="btn btn-subtle btn-sm" data-back-home>← Trang chủ</button>' +
          '<span class="badge tabular-nums">Câu ' + (state.diagIdx + 1) + '/' + items.length + '</span>' +
        '</div>' +
        '<div class="card stack-sm">' +
          '<span class="badge badge-warn" style="align-self:flex-start;">' + escapeHtml(q.chapterLabel) + '</span>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
          '<div class="text-body" style="font-weight:600;">' + renderRichInline(q.prompt) + '</div>' +
          '<div class="stack-xs">' +
            q.options.map(function (opt, i) {
              return '<button type="button" class="option-btn" data-dg-opt="' + i + '"><span class="option-key">' + ['A', 'B', 'C', 'D'][i] + '</span><span>' + renderRichInline(opt) + '</span></button>';
            }).join('') +
          '</div>' +
          '<div class="row-between" style="border-top:1px solid var(--border-subtle); padding-top:0.75rem;">' +
            '<button type="button" class="btn btn-subtle btn-sm" id="btn-dg-prev"' + (state.diagIdx === 0 ? ' disabled' : '') + '>Câu trước</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="btn-dg-idk">Em chưa biết</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* =========================================================
     SUB-VIEW: DÁN ẢNH ĐỀ CƯƠNG CỦA LỚP (Offline Study Guide)
     ========================================================= */
  function parseQuickKey(raw) {
    var text = String(raw || '').trim();
    var res = {};
    if (!text) return res;
    var re = /(?:^|[\s,;|]+)(?:câu\s*)?(\d+)\s*[.):\-–]?\s*([A-Da-d]|[ĐSđs]{4}|-?\d+(?:[.,]\d+)?)(?=$|[\s,;|]+)/gi;
    var m;
    while ((m = re.exec(text)) !== null) {
      var n = Number(m[1]);
      if (n >= 1 && n <= 200) res[n] = m[2].toUpperCase();
    }
    if (Object.keys(res).length > 0) return res;
    var compact = text.replace(/[\s,;|.-]+/g, '').toUpperCase();
    if (/^[ABCD]+$/.test(compact)) {
      for (var i = 0; i < compact.length; i++) res[i + 1] = compact[i];
    }
    return res;
  }

  function createDemoMathSheetDataUrl() {
    var c = document.createElement('canvas');
    c.width = 760; c.height = 520;
    var ctx = c.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 760, 520);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.strokeRect(16, 16, 728, 488);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('ĐỀ CƯƠNG MẪU · TOÁN 11 (CHƯƠNG I & II)', 40, 64);
    ctx.fillStyle = '#475569'; ctx.font = '17px sans-serif';
    ctx.fillText('Ảnh minh họa để em thử Phiếu trả lời & tự chấm offline:', 40, 96);
    var lines = [
      ['Câu 1: Đổi 180° sang radian:', 'A. π/2     B. π       C. 2π      D. π/4', 158],
      ['Câu 2: Cho CSC u1 = 2, d = 3. Tính u4:', 'A. 11      B. 14      C. 9       D. 8', 238],
      ['Câu 3: Giá trị của log_2(8) bằng:', 'A. 2       B. 4       C. 3       D. 8', 318],
      ['Câu 4: Đạo hàm của y = x^3 là:', 'A. x^2     B. 3x      C. 2x^3    D. 3x^2', 398]
    ];
    lines.forEach(function (l) {
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 19px sans-serif'; ctx.fillText(l[0], 40, l[2]);
      ctx.fillStyle = '#334155'; ctx.font = '18px sans-serif'; ctx.fillText(l[1], 56, l[2] + 30);
    });
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Đáp án mẫu đã được khóa ẩn sẵn — làm xong bấm "Chấm điểm"!', 40, 476);
    return c.toDataURL('image/jpeg', 0.88);
  }

  function compressImageFile(file) {
    return new Promise(function (resolve) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var maxW = 1200;
          var scale = img.width > maxW ? maxW / img.width : 1;
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.width * scale));
          cv.height = Math.max(1, Math.round(img.height * scale));
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = function () { resolve(String(reader.result || '')); };
        img.src = String(reader.result || '');
      };
      reader.onerror = function () { resolve(''); };
      reader.readAsDataURL(file);
    });
  }

  function gradeSheetItems(items) {
    var answered = 0, gradable = 0, correct = 0, wrongIds = [], map = {};
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var u = String(it.userAnswer || '').trim();
      var k = String(it.answerKey || '').trim();
      var hasAns = it.kind === 'tf' ? u.replace(/_/g, '').length > 0 : u.length > 0;
      if (hasAns) answered++;
      if (!k || it.kind === 'essay') { map[it.id] = hasAns ? 'no_key' : 'unanswered'; continue; }
      gradable++;
      if (!hasAns) { map[it.id] = 'unanswered'; continue; }
      var ok = it.kind === 'sa'
        ? checkShortAnswer(u, parseFloat(k.replace(',', '.')), 0.02, false).ok
        : u.toUpperCase() === k.toUpperCase();
      if (ok) { correct++; map[it.id] = 'correct'; }
      else { wrongIds.push(it.id); map[it.id] = 'wrong'; }
    }
    return { answered: answered, gradable: gradable, correct: correct, wrongIds: wrongIds, map: map };
  }

  function renderStudyGuideView() {
    var deck = state.sgDecks.find(function (d) { return d.id === state.sgActiveDeckId; });
    if (!deck) {
      return (
        '<div class="stack-md">' +
          '<button type="button" class="btn btn-subtle btn-sm" style="align-self:flex-start;" data-back-home>← Trang chủ</button>' +
          '<div><h1 class="page-title">Dán ảnh đề cương của lớp</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">Hỗ trợ Ctrl+V dán ảnh chụp màn hình, chọn nhiều trang ảnh hoặc chụp trực tiếp. Phiếu trả lời &amp; tự chấm 100% offline.</p></div>' +
          '<div class="card stack-sm">' +
            '<div class="segmented segmented-3">' +
              '<button type="button" class="btn btn-subtle" id="sg-btn-paste">Dán ảnh (Ctrl+V)</button>' +
              '<label class="btn btn-subtle" style="cursor:pointer;">Chọn ảnh<input type="file" id="sg-file-upload" accept="image/*" multiple class="hidden" /></label>' +
              '<label class="btn btn-subtle" style="cursor:pointer;">Chụp ảnh<input type="file" id="sg-file-cam" accept="image/*" capture="environment" class="hidden" /></label>' +
            '</div>' +
            (state.sgStaged.length > 0
              ? '<input type="text" id="sg-draft-title" class="input" placeholder="Tên bộ đề cương..." value="' + escapeHtml(state.sgDraftTitle) + '" />' +
                '<div class="chip-scroll">' + state.sgStaged.map(function (src, i) {
                  return '<div style="position:relative; width:72px; height:90px; flex-shrink:0; border-radius:10px; overflow:hidden; border:1px solid var(--border);">' +
                    '<img src="' + src + '" alt="Trang ' + (i + 1) + '" style="width:100%; height:100%; object-fit:cover;"></div>';
                }).join('') + '</div>' +
                '<button type="button" class="btn btn-primary btn-full" id="sg-btn-save-deck">Lưu &amp; Học ngay (' + state.sgStaged.length + ' trang)</button>'
              : '<button type="button" class="btn btn-secondary btn-sm" id="sg-btn-demo" style="align-self:flex-end;">Thử ảnh đề cương Toán 11 mẫu</button>') +
          '</div>' +
          '<div class="card stack-sm">' +
            '<h2 class="section-title">Bộ đề cương đã lưu (' + state.sgDecks.length + ')</h2>' +
            (state.sgDecks.length === 0
              ? '<p class="text-sm text-muted" style="margin:0;">Chưa có ảnh nào. Em có thể dán ảnh hoặc bấm <strong>Thử ảnh đề cương Toán 11 mẫu</strong>.</p>'
              : state.sgDecks.map(function (d) {
                  return '<div class="row-between card-subtle">' +
                    '<div style="min-width:0; flex:1;"><strong class="text-sm" style="display:block;">' + escapeHtml(d.title) + '</strong><span class="text-xs text-muted">' + d.pages.length + ' trang ảnh</span></div>' +
                    '<div class="row">' +
                      '<button type="button" class="btn btn-primary btn-sm" data-sg-open="' + d.id + '">Mở học</button>' +
                      '<button type="button" class="btn btn-subtle btn-sm" data-sg-del="' + d.id + '">' + icon('trash', 15) + '</button>' +
                    '</div>' +
                  '</div>';
                }).join('')) +
          '</div>' +
        '</div>'
      );
    }

    var page = deck.pages[state.sgPageIdx] || deck.pages[0];
    var g = gradeSheetItems(page.items || []);
    var visible = state.sgOnlyWrong ? page.items.filter(function (it) { return g.wrongIds.indexOf(it.id) !== -1; }) : page.items;

    return (
      '<div class="stack-md">' +
        '<div class="row-between">' +
          '<button type="button" class="btn btn-subtle btn-sm" id="sg-back-list">← Danh sách ảnh</button>' +
          '<div class="row">' +
            '<label class="btn btn-subtle btn-sm" style="cursor:pointer;">+ Thêm trang<input type="file" id="sg-add-page" accept="image/*" multiple class="hidden" /></label>' +
            '<button type="button" class="btn ' + (page.mastered ? 'btn-success' : 'btn-subtle') + ' btn-sm" id="sg-mark-mastered">' + icon('check', 14) + '<span>' + (page.mastered ? 'Đã thuộc' : 'Chưa thuộc') + '</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="text-sm font-bold">' + escapeHtml(deck.title) + '</div>' +
        '<div class="card stack-xs">' +
          '<div class="row-between">' +
            '<div class="row">' +
              '<button type="button" class="btn btn-subtle btn-sm" id="sg-pg-prev"' + (state.sgPageIdx === 0 ? ' disabled' : '') + '>Trước</button>' +
              '<span class="text-xs font-bold tabular-nums">Trang ' + (state.sgPageIdx + 1) + '/' + deck.pages.length + '</span>' +
              '<button type="button" class="btn btn-subtle btn-sm" id="sg-pg-next"' + (state.sgPageIdx >= deck.pages.length - 1 ? ' disabled' : '') + '>Sau</button>' +
            '</div>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="sg-zoom-btn">Zoom ' + state.sgZoom + '%</button>' +
          '</div>' +
          '<div class="study-img-scroll"><img src="' + page.dataUrl + '" alt="Trang đề cương" style="width:' + state.sgZoom + '%;" /></div>' +
        '</div>' +

        '<div class="segmented segmented-2">' +
          '<button type="button" class="seg-btn ' + (state.sgSubTab === 'sheet' ? 'is-active' : '') + '" data-sg-tab="sheet">Phiếu trả lời</button>' +
          '<button type="button" class="seg-btn ' + (state.sgSubTab === 'note' ? 'is-active' : '') + '" data-sg-tab="note">Ghi chú</button>' +
        '</div>' +

        (state.sgSubTab === 'note'
          ? '<div class="card stack-xs">' +
              '<div class="symbol-bar">' + ['π', '√', '≤', '≥', '≠', '⊥', '∥', '⇒', '∈', '°'].map(function (s) {
                return '<button type="button" class="symbol-btn" data-insert-sym="' + s + '" data-target-essay="sg-note-box">' + s + '</button>';
              }).join('') + '</div>' +
              '<textarea id="sg-note-box" class="textarea" placeholder="Ghi nhắc nhở hoặc công thức cho trang ảnh này...">' + escapeHtml(page.note || '') + '</textarea>' +
            '</div>'
          : '<div class="card stack-sm">' +
              '<div class="row-wrap">' +
                '<button type="button" class="btn btn-subtle btn-sm" data-sg-add="mc:5">+5 câu A/B/C/D</button>' +
                '<button type="button" class="btn btn-subtle btn-sm" data-sg-add="tf:1">+1 Đúng/Sai</button>' +
                '<button type="button" class="btn btn-subtle btn-sm" data-sg-add="sa:1">+1 Trả lời ngắn</button>' +
                '<button type="button" class="btn btn-subtle btn-sm" data-sg-add="essay:1">+1 Tự luận</button>' +
              '</div>' +
              '<div class="card-subtle stack-xs">' +
                '<div class="row-between">' +
                  '<button type="button" class="btn btn-subtle btn-sm" id="sg-toggle-key" style="color:var(--accent-ch1);">' + (state.sgKeyOpen ? 'Ẩn ô nhập đáp án' : 'Nạp đáp án ẩn (' + g.gradable + ' câu)') + '</button>' +
                  (page.items.length > 0 ? '<button type="button" class="btn btn-primary btn-sm" id="sg-btn-grade">' + (state.sgShowGraded ? 'Ẩn điểm' : 'Chấm điểm') + '</button>' : '') +
                '</div>' +
                (state.sgKeyOpen
                  ? '<div class="row-wrap"><input type="' + (state.sgShowKeyText ? 'text' : 'password') + '" id="sg-key-input" class="input" style="flex:1;" autocomplete="off" placeholder="VD: 1A 2B 3C 4D hoặc BCAD" />' +
                    '<button type="button" class="btn btn-subtle btn-sm" id="sg-toggle-key-vis">' + (state.sgShowKeyText ? 'Ẩn chữ' : 'Hiện chữ') + '</button>' +
                    '<button type="button" class="btn btn-primary btn-sm" id="sg-save-key">Khóa ẩn</button></div>'
                  : '') +
                (state.sgShowGraded
                  ? '<div class="row-between text-xs font-bold tabular-nums"><span>Đã làm: ' + g.answered + '/' + page.items.length + ' · Đúng: ' + g.correct + '/' + g.gradable + '</span>' +
                    (g.wrongIds.length > 0 ? '<button type="button" class="btn btn-danger btn-sm" id="sg-only-wrong">' + (state.sgOnlyWrong ? 'Hiện tất cả' : 'Chỉ xem câu sai (' + g.wrongIds.length + ')') + '</button>' : '') + '</div>'
                  : '') +
              '</div>' +
              visible.map(function (it) {
                var st = state.sgShowGraded ? g.map[it.id] : null;
                return '<div class="card-subtle stack-xs" style="' + (st === 'correct' ? 'background:var(--color-success-soft);' : st === 'wrong' ? 'background:var(--color-error-soft);' : '') + '">' +
                  '<div class="row-between"><strong class="text-sm">' + escapeHtml(it.label) +
                    (st === 'correct' ? ' <span class="badge badge-success">Đúng</span>' : '') +
                    (st === 'wrong' ? ' <span class="badge badge-error">Sai' + (state.sgRevealed[it.id] && it.answerKey ? ' · ĐA: ' + escapeHtml(it.answerKey) : '') + '</span>' : '') +
                  '</strong>' +
                  '<div class="row">' +
                    (st === 'wrong' && it.answerKey ? '<button type="button" class="btn btn-subtle btn-sm" data-sg-rev="' + it.id + '">' + (state.sgRevealed[it.id] ? 'Ẩn' : 'Xem ĐA') + '</button>' : '') +
                    '<button type="button" class="btn btn-subtle btn-sm" data-sg-rm="' + it.id + '">' + icon('trash', 14) + '</button>' +
                  '</div></div>' +
                  (it.kind === 'mc'
                    ? '<div class="segmented segmented-4">' + ['A', 'B', 'C', 'D'].map(function (opt) {
                        return '<button type="button" class="btn ' + (it.userAnswer === opt ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-sg-mc="' + it.id + ':' + opt + '">' + opt + '</button>';
                      }).join('') + '</div>'
                    : it.kind === 'tf'
                      ? '<div class="segmented segmented-4">' + ['a', 'b', 'c', 'd'].map(function (sub, si) {
                          var chars = (it.userAnswer || '____').padEnd(4, '_').slice(0, 4).split('');
                          var ch = chars[si];
                          return '<button type="button" class="btn ' + (ch === 'Đ' ? 'btn-success' : ch === 'S' ? 'btn-danger' : 'btn-secondary') + ' btn-sm" data-sg-tf="' + it.id + ':' + si + '">' + sub + ':' + (ch === '_' ? '?' : ch) + '</button>';
                        }).join('') + '</div>'
                      : '<input type="text" class="input" data-sg-txt="' + it.id + '" value="' + escapeHtml(it.userAnswer || '') + '" placeholder="' + (it.kind === 'sa' ? 'Nhập số đáp án...' : 'Ghi chú bài làm...') + '" />') +
                '</div>';
              }).join('') +
            '</div>') +
      '</div>'
    );
  }

  /* =========================================================
     INTERACTIVE LAB 2D (Unit Circle + Exp/Log + Tangent)
     ========================================================= */
  function render2DLabHtml() {
    var modeBtns =
      '<div class="segmented segmented-3">' +
        '<button type="button" class="seg-btn ' + (state.lab2dMode === 'unit' ? 'is-active' : '') + '" data-2d-mode="unit">Lượng giác kép</button>' +
        '<button type="button" class="seg-btn ' + (state.lab2dMode === 'explog' ? 'is-active' : '') + '" data-2d-mode="explog">Mũ &amp; Lôgarit</button>' +
        '<button type="button" class="seg-btn ' + (state.lab2dMode === 'tangent' ? 'is-active' : '') + '" data-2d-mode="tangent">Tiếp tuyến Đạo hàm</button>' +
      '</div>';

    var controls = '';
    if (state.lab2dMode === 'unit') {
      var info = convertAngle(state.lab2dAlpha, 'deg');
      controls =
        '<div class="card stack-xs">' +
          '<label class="text-xs font-bold">Góc α: <span id="lab2d-alpha-val" class="tabular-nums" style="color:var(--accent-ch1);">' + state.lab2dAlpha + '° (' + info.piText + ')</span>' +
            '<input type="range" id="lab2d-alpha" min="-360" max="720" step="1" value="' + state.lab2dAlpha + '" style="width:100%;" /></label>' +
          '<div class="row-wrap">' +
            '<select id="lab2d-wavefn" class="select" style="width:140px;">' +
              '<option value="sin"' + (state.lab2dWaveFn === 'sin' ? ' selected' : '') + '>y = A·sin(ωx)</option>' +
              '<option value="cos"' + (state.lab2dWaveFn === 'cos' ? ' selected' : '') + '>y = A·cos(ωx)</option>' +
              '<option value="tan"' + (state.lab2dWaveFn === 'tan' ? ' selected' : '') + '>y = tan(x)</option>' +
            '</select>' +
            '<label class="text-xs font-semibold" style="flex:1; min-width:85px;">A=<span id="lab2d-amp-val" class="tabular-nums">' + state.lab2dWaveA + '</span><input type="range" id="lab2d-amp" min="0.5" max="2" step="0.5" value="' + state.lab2dWaveA + '" style="width:100%;"></label>' +
            '<label class="text-xs font-semibold" style="flex:1; min-width:85px;">ω=<span id="lab2d-w-val" class="tabular-nums">' + state.lab2dWaveW + '</span><input type="range" id="lab2d-w" min="0.5" max="3" step="0.5" value="' + state.lab2dWaveW + '" style="width:100%;"></label>' +
            '<label class="text-xs font-semibold" style="flex:1; min-width:95px;">y=m (<span id="lab2d-m-val" class="tabular-nums">' + fmtVi(state.lab2dWaveM, 2) + '</span>)<input type="range" id="lab2d-m" min="-2" max="2" step="0.1" value="' + state.lab2dWaveM + '" style="width:100%;"></label>' +
          '</div>' +
          '<div class="lab-stats">' +
            '<div class="stat-tile"><div class="stat-label" style="color:#dc2626;">sin α</div><div class="stat-value" id="lab2d-sin-val">' + fmtVi(info.sin, 3) + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label" style="color:#2563eb;">cos α</div><div class="stat-value" id="lab2d-cos-val">' + fmtVi(info.cos, 3) + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label" style="color:#059669;">tan α</div><div class="stat-value" id="lab2d-tan-val">' + (info.tan === null ? 'KXD' : fmtVi(info.tan, 3)) + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label" style="color:#d97706;">cot α</div><div class="stat-value" id="lab2d-cot-val">' + (info.cot === null ? 'KXD' : fmtVi(info.cot, 3)) + '</div></div>' +
          '</div>' +
        '</div>';
    } else if (state.lab2dMode === 'explog') {
      var isInc = state.lab2dBaseA > 1;
      controls =
        '<div class="card stack-xs">' +
          '<label class="text-xs font-bold">Cơ số a = <span id="lab2d-base-val" class="tabular-nums" style="color:var(--accent-ch1);">' + fmtVi(state.lab2dBaseA, 2) + '</span> ' +
            '<span id="lab2d-base-badge" class="badge ' + (isInc ? 'badge-success' : 'badge-warn') + '">' + (isInc ? 'a > 1 · Đồng biến' : '0 < a < 1 · Nghịch biến') + '</span>' +
            '<input type="range" id="lab2d-base-a" min="0.2" max="4" step="0.05" value="' + state.lab2dBaseA + '" style="width:100%;" /></label>' +
          '<div class="row-wrap">' +
            '<button type="button" class="btn btn-subtle btn-sm" data-set-a="0.5">a = 0,5</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" data-set-a="2">a = 2</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" data-set-a="2.72">a = e</button>' +
            '<span class="text-xs text-muted">Đồ thị y = aˣ (xanh) &amp; y = logₐx (cam) đối xứng qua y = x (nét đứt).</span>' +
          '</div>' +
        '</div>';
    } else {
      var td = evalTangentFn(state.lab2dTangFn, state.lab2dTangX0);
      var bVal = td.y - td.k * state.lab2dTangX0;
      var eqStr = isFinite(td.y) ? ('y = ' + fmtVi(td.k, 2) + 'x ' + (bVal >= 0 ? '+ ' + fmtVi(bVal, 2) : '- ' + fmtVi(Math.abs(bVal), 2))) : 'Không xác định tại x₀ = 1';
      controls =
        '<div class="card stack-xs">' +
          '<div class="row-wrap">' +
            '<select id="lab2d-tang-fn" class="select" style="flex:1; min-width:150px;">' +
              '<option value="cubic"' + (state.lab2dTangFn === 'cubic' ? ' selected' : '') + '>f(x) = x³ − 3x</option>' +
              '<option value="quad"' + (state.lab2dTangFn === 'quad' ? ' selected' : '') + '>f(x) = x² − 2x</option>' +
              '<option value="sin"' + (state.lab2dTangFn === 'sin' ? ' selected' : '') + '>f(x) = sin(x)</option>' +
              '<option value="rat"' + (state.lab2dTangFn === 'rat' ? ' selected' : '') + '>f(x) = (x+1)/(x−1)</option>' +
              '<option value="exp"' + (state.lab2dTangFn === 'exp' ? ' selected' : '') + '>f(x) = eˣ</option>' +
            '</select>' +
            '<label class="text-xs font-bold" style="flex:1;">x₀ = <span id="lab2d-x0-val" class="tabular-nums">' + fmtVi(state.lab2dTangX0, 2) + '</span><input type="range" id="lab2d-x0" min="-2.5" max="2.5" step="0.05" value="' + state.lab2dTangX0 + '" style="width:100%;"></label>' +
          '</div>' +
          '<div class="lab-stats">' +
            '<div class="stat-tile"><div class="stat-label">f(x₀)</div><div class="stat-value" id="lab2d-ty-val">' + (isFinite(td.y) ? fmtVi(td.y, 2) : 'KXD') + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label">Hệ số góc k = f\'(x₀)</div><div class="stat-value" id="lab2d-tk-val">' + (isFinite(td.k) ? fmtVi(td.k, 2) : 'KXD') + '</div></div>' +
            '<div class="stat-tile" style="grid-column: span 2;"><div class="stat-label">Phương trình tiếp tuyến</div><div class="stat-value" id="lab2d-teq-val" style="font-size:0.95rem;">' + escapeHtml(eqStr) + '</div></div>' +
          '</div>' +
        '</div>';
    }

    return (
      '<div class="stack-sm">' +
        modeBtns +
        '<div class="canvas-wrap"><canvas id="lab2d-canvas" class="lab-canvas"></canvas></div>' +
        '<div class="row-between text-xs text-muted"><span>Kéo để di chuyển hệ trục · Cuộn chuột để zoom</span><button type="button" class="btn btn-subtle btn-sm" id="lab2d-reset">Đặt lại góc nhìn</button></div>' +
        controls +
      '</div>'
    );
  }

  function draw2DLab() {
    var cv = document.getElementById('lab2d-canvas');
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var w = Math.max(300, Math.round(rect.width));
    var h = Math.max(260, Math.round(rect.height));
    var dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr;
    cv.height = h * dpr;
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var dark = isDarkResolved();
    var bg = dark ? '#0f172a' : '#ffffff';
    var gridCol = dark ? '#1e293b' : '#e2e8f0';
    var axisCol = dark ? '#94a3b8' : '#334155';
    var txtCol = dark ? '#cbd5e1' : '#475569';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (state.lab2dMode === 'unit') {
      // Split left unit circle, right trig wave synced live
      var split = w > 520 ? Math.round(w * 0.4) : Math.round(w * 0.44);
      var r = Math.min(split * 0.36, h * 0.33) * state.lab2dZoom;
      var cx = Math.round(split * 0.5);
      var cy = Math.round(h * 0.5);
      var rad = (state.lab2dAlpha * Math.PI) / 180;
      var px = cx + Math.cos(rad) * r;
      var py = cy - Math.sin(rad) * r;

      // Axes left
      ctx.strokeStyle = axisCol; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(12, cy); ctx.lineTo(split - 12, cy); ctx.moveTo(cx, 16); ctx.lineTo(cx, h - 16); ctx.stroke();
      // Circle
      ctx.strokeStyle = dark ? '#475569' : '#94a3b8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      // Tangent axis (x = 1, green) & Cotangent axis (y = 1, amber)
      var tanVal = Math.abs(Math.cos(rad)) > 0.08 ? Math.sin(rad) / Math.cos(rad) : null;
      var cotVal = Math.abs(Math.sin(rad)) > 0.08 ? Math.cos(rad) / Math.sin(rad) : null;
      ctx.strokeStyle = dark ? '#334155' : '#cbd5e1'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx + r, 16); ctx.lineTo(cx + r, h - 16); ctx.moveTo(12, cy - r); ctx.lineTo(split - 12, cy - r); ctx.stroke();
      ctx.setLineDash([]);
      if (tanVal !== null && Math.abs(tanVal) <= 2.2) {
        var ty = cy - tanVal * r;
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(cx + r, cy); ctx.lineTo(cx + r, ty); ctx.stroke();
        ctx.strokeStyle = 'rgba(5,150,105,0.45)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r, ty); ctx.stroke(); ctx.setLineDash([]);
      }
      if (cotVal !== null && Math.abs(cotVal) <= 1.8) {
        var ctxX = cx + cotVal * r;
        if (ctxX >= 10 && ctxX <= split - 10) {
          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(ctxX, cy - r); ctx.stroke();
          ctx.strokeStyle = 'rgba(217,119,6,0.45)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ctxX, cy - r); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      // cos projection (blue)
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.stroke();
      // sin projection (red)
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.stroke();
      // radius
      ctx.strokeStyle = axisCol; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
      // point M
      ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = txtCol; ctx.font = 'bold 11px sans-serif'; ctx.fillText('M', px + 7, py - 5);

      // Separator
      ctx.strokeStyle = gridCol; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(split, 12); ctx.lineTo(split, h - 12); ctx.stroke();

      // Right Wave Graph
      var gx0 = split + 18;
      var gw = w - gx0 - 16;
      var gcy = cy + state.lab2dPanY;
      var scaleX = (gw / (Math.PI * 2.4)) * state.lab2dZoom;
      var scaleY = r;

      // Vertical π/2, π grid
      ctx.strokeStyle = gridCol; ctx.lineWidth = 1;
      for (var k = -2; k <= 6; k++) {
        var xv = k * (Math.PI / 2);
        var sx = gx0 + 18 + xv * scaleX + state.lab2dPanX;
        if (sx >= gx0 && sx <= w - 8) {
          ctx.beginPath(); ctx.moveTo(sx, 16); ctx.lineTo(sx, h - 16); ctx.stroke();
          ctx.fillStyle = txtCol; ctx.font = '10px sans-serif';
          ctx.fillText(k === 0 ? '0' : k === 1 ? 'π/2' : k === 2 ? 'π' : k === 3 ? '3π/2' : k === 4 ? '2π' : k + 'π/2', sx - 8, gcy + 14);
        }
      }
      ctx.strokeStyle = axisCol; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(gx0, gcy); ctx.lineTo(w - 10, gcy); ctx.stroke();

      // Function curve + root intersections with y = m
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.2; ctx.beginPath();
      var started = false;
      var prevDiff = null;
      var roots = [];
      for (var i = 0; i <= gw; i += 2) {
        var sx2 = gx0 + i;
        var xMath = (sx2 - (gx0 + 18) - state.lab2dPanX) / scaleX;
        var yMath = state.lab2dWaveFn === 'cos' ? state.lab2dWaveA * Math.cos(state.lab2dWaveW * xMath)
          : state.lab2dWaveFn === 'tan' ? Math.tan(xMath)
          : state.lab2dWaveA * Math.sin(state.lab2dWaveW * xMath);
        if (state.lab2dWaveFn === 'tan' && Math.abs(yMath) > 6) { started = false; prevDiff = null; continue; }
        var sy2 = gcy - yMath * scaleY;
        var diff = yMath - state.lab2dWaveM;
        if (prevDiff !== null && prevDiff * diff <= 0 && Math.abs(diff - prevDiff) < 3) {
          roots.push([sx2 - 1, gcy - state.lab2dWaveM * scaleY]);
        }
        prevDiff = diff;
        if (!started) { ctx.moveTo(sx2, sy2); started = true; } else ctx.lineTo(sx2, sy2);
      }
      ctx.stroke();

      // Horizontal line y = m (right-aligned label so it never overlaps the red dot)
      var my = gcy - state.lab2dWaveM * scaleY;
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(gx0, my); ctx.lineTo(w - 10, my); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#d97706'; ctx.font = 'bold 11px sans-serif';
      var mLabel = 'y=' + fmtVi(state.lab2dWaveM, 1);
      ctx.fillText(mLabel, Math.max(gx0 + 4, w - 52), my > 20 ? my - 6 : my + 14);

      // Intersection dots on y = m
      ctx.fillStyle = '#d97706';
      for (var ri = 0; ri < roots.length; ri++) {
        ctx.beginPath(); ctx.arc(roots[ri][0], roots[ri][1], 4, 0, Math.PI * 2); ctx.fill();
      }

      // Synced point for α
      var normRad = ((rad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      var syncX = gx0 + 18 + normRad * scaleX + state.lab2dPanX;
      var syncYVal = state.lab2dWaveFn === 'cos' ? state.lab2dWaveA * Math.cos(state.lab2dWaveW * normRad)
        : state.lab2dWaveFn === 'tan' ? Math.tan(normRad) : state.lab2dWaveA * Math.sin(state.lab2dWaveW * normRad);
      var syncY = gcy - syncYVal * scaleY;
      if (syncX >= gx0 && syncX <= w - 10 && Math.abs(syncYVal) <= 3.5) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(syncX, syncY, 5, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }

    // Standard centered Cartesian canvas for Exp/Log & Tangent
    var ox = Math.round(w / 2) + state.lab2dPanX;
    var oy = Math.round(h / 2) + state.lab2dPanY;
    var unit = 44 * state.lab2dZoom;

    // Grid
    ctx.strokeStyle = gridCol; ctx.lineWidth = 1;
    var minI = Math.floor(-ox / unit) - 1, maxI = Math.ceil((w - ox) / unit) + 1;
    var minJ = Math.floor(-(h - oy) / unit) - 1, maxJ = Math.ceil(oy / unit) + 1;
    for (var gi = minI; gi <= maxI; gi++) {
      var gx = ox + gi * unit;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      if (gi !== 0) { ctx.fillStyle = txtCol; ctx.font = '10px sans-serif'; ctx.fillText(String(gi), gx + 2, oy + 12); }
    }
    for (var gj = minJ; gj <= maxJ; gj++) {
      var gy = oy - gj * unit;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      if (gj !== 0 && gy >= 15 && gy <= h - 8) {
        ctx.fillStyle = txtCol; ctx.font = '10px sans-serif'; ctx.fillText(String(gj), ox + 4, gy + 3);
      }
    }
    ctx.strokeStyle = axisCol; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();

    if (state.lab2dMode === 'explog') {
      var a = state.lab2dBaseA;
      if (Math.abs(a - 1) < 0.04) a = a < 1 ? 0.96 : 1.04;
      // y = x diagonal
      ctx.strokeStyle = dark ? '#64748b' : '#94a3b8'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(ox - 10 * unit, oy + 10 * unit);
      ctx.lineTo(ox + 10 * unit, oy - 10 * unit);
      ctx.stroke(); ctx.setLineDash([]);
      // y = a^x
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.4; ctx.beginPath();
      var st1 = false;
      for (var xi = 0; xi <= w; xi += 2) {
        var xv2 = (xi - ox) / unit;
        var yv2 = Math.pow(a, xv2);
        if (!isFinite(yv2) || Math.abs(yv2) > 20) { st1 = false; continue; }
        var syv = oy - yv2 * unit;
        if (!st1) { ctx.moveTo(xi, syv); st1 = true; } else ctx.lineTo(xi, syv);
      }
      ctx.stroke();
      // y = log_a(x)
      ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2.4; ctx.beginPath();
      var st2 = false;
      for (var xj = 0; xj <= w; xj += 2) {
        var xv3 = (xj - ox) / unit;
        if (xv3 <= 0.01) { st2 = false; continue; }
        var yv3 = Math.log(xv3) / Math.log(a);
        if (!isFinite(yv3) || Math.abs(yv3) > 20) { st2 = false; continue; }
        var syv3 = oy - yv3 * unit;
        if (!st2) { ctx.moveTo(xj, syv3); st2 = true; } else ctx.lineTo(xj, syv3);
      }
      ctx.stroke();
      // Anchor points (0,1) & (1,0)
      ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(ox, oy - unit, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(ox + unit, oy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2563eb'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('(0;1)', ox + 6, oy - unit - 4);
      ctx.fillStyle = '#ea580c'; ctx.fillText('(1;0)', ox + unit + 4, oy + 14);
    } else {
      // Derivative Tangent
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.4; ctx.beginPath();
      var stT = false;
      for (var xt = 0; xt <= w; xt += 2) {
        var xm = (xt - ox) / unit;
        if (state.lab2dTangFn === 'rat' && Math.abs(xm - 1) < 0.08) { stT = false; continue; }
        var res = evalTangentFn(state.lab2dTangFn, xm);
        if (!isFinite(res.y) || Math.abs(res.y) > 20) { stT = false; continue; }
        var syT = oy - res.y * unit;
        if (!stT) { ctx.moveTo(xt, syT); stT = true; } else ctx.lineTo(xt, syT);
      }
      ctx.stroke();
      var pt = evalTangentFn(state.lab2dTangFn, state.lab2dTangX0);
      if (isFinite(pt.y) && isFinite(pt.k)) {
        var xL = (-ox) / unit, xR = (w - ox) / unit;
        var yL = pt.k * (xL - state.lab2dTangX0) + pt.y;
        var yR = pt.k * (xR - state.lab2dTangX0) + pt.y;
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, oy - yL * unit); ctx.lineTo(w, oy - yR * unit); ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(ox + state.lab2dTangX0 * unit, oy - pt.y * unit, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('M', ox + state.lab2dTangX0 * unit + 7, oy - pt.y * unit - 6);
      }
    }
  }

  /* =========================================================
     INTERACTIVE LAB 3D (Pure HTML5 2D Canvas + Hidden-Edge CCW)
     ========================================================= */
  function render3DLabHtml() {
    var model = GEOMETRY_MODELS[state.lab3dModel] || GEOMETRY_MODELS.pyr_sa;
    var guide = CONSTRUCTION_GUIDES.find(function (g) { return g.id === state.lab3dGuide; }) || CONSTRUCTION_GUIDES[0];
    return (
      '<div class="stack-sm">' +
        '<div class="row-wrap">' +
          '<select id="lab3d-model-sel" class="select" style="flex:1; min-width:170px;">' +
            Object.keys(GEOMETRY_MODELS).map(function (k) {
              return '<option value="' + k + '"' + (state.lab3dModel === k ? ' selected' : '') + '>' + escapeHtml(GEOMETRY_MODELS[k].name) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="btn btn-subtle btn-sm" id="lab3d-reset">Góc chuẩn SGK</button>' +
        '</div>' +

        '<div class="canvas-wrap"><canvas id="lab3d-canvas" class="lab-canvas"></canvas></div>' +
        '<span class="text-xs text-muted" style="text-align:center;">Kéo chuột hoặc vuốt ngón tay để xoay 3D · Tự động tính pháp tuyến vẽ <strong>nét liền / nét đứt</strong> chuẩn SGK</span>' +

        '<div class="row-wrap">' +
          '<button type="button" class="btn ' + (state.lab3dShowAlt ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="lab3d-t-alt">Đường cao &amp; góc vuông</button>' +
          '<button type="button" class="btn ' + (state.lab3dShowSec ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="lab3d-t-sec">Thiết diện / tâm O</button>' +
          '<button type="button" class="btn ' + (state.lab3dShowAngle ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="lab3d-t-ang">Góc &amp; nét phụ</button>' +
        '</div>' +

        '<div class="card stack-xs">' +
          '<div class="row-between"><strong class="text-sm">Hướng dẫn kẻ hình từng bước</strong><span class="badge badge-brand">' + escapeHtml(model.name) + '</span></div>' +
          '<div class="chip-scroll">' +
            CONSTRUCTION_GUIDES.map(function (g) {
              return '<button type="button" class="chip ' + (state.lab3dGuide === g.id ? 'is-active' : '') + '" data-3d-guide="' + g.id + '">' + escapeHtml(g.title) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="segmented segmented-3">' +
            [1, 2, 3].map(function (st) {
              return '<button type="button" class="seg-btn ' + (state.lab3dStep === st ? 'is-active' : '') + '" data-3d-step="' + st + '">Bước ' + st + '</button>';
            }).join('') +
          '</div>' +
          '<div class="card-subtle stack-xs text-sm">' +
            guide.steps.slice(0, state.lab3dStep).map(function (txt) { return '<div>' + renderRichInline(txt) + '</div>'; }).join('') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function rotate3D(p, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var cx = Math.cos(pitch), sx = Math.sin(pitch);
    // Rotate around Y (yaw)
    var x1 = p[0] * cy + p[2] * sy;
    var z1 = -p[0] * sy + p[2] * cy;
    var y1 = p[1];
    // Rotate around X (pitch)
    var y2 = y1 * cx - z1 * sx;
    var z2 = y1 * sx + z1 * cx;
    return [x1, y2, z2];
  }

  function draw3DLab() {
    var cv = document.getElementById('lab3d-canvas');
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var w = Math.max(300, Math.round(rect.width));
    var h = Math.max(260, Math.round(rect.height));
    var dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr;
    cv.height = h * dpr;
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var dark = isDarkResolved();
    ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    var model = GEOMETRY_MODELS[state.lab3dModel] || GEOMETRY_MODELS.pyr_sa;
    var scale = Math.min(w, h) * 0.27;
    var cx = w / 2, cy = h / 2 + 12;

    var rotV = {};
    var proj = {};
    Object.keys(model.vertices).forEach(function (k) {
      var rp = rotate3D(model.vertices[k], state.lab3dYaw, state.lab3dPitch);
      rotV[k] = rp;
      proj[k] = [cx + rp[0] * scale, cy - rp[1] * scale];
    });
    var rotE = {};
    var projE = {};
    Object.keys(model.extraPoints || {}).forEach(function (k) {
      var rp = rotate3D(model.extraPoints[k], state.lab3dYaw, state.lab3dPitch);
      rotE[k] = rp;
      projE[k] = [cx + rp[0] * scale, cy - rp[1] * scale];
    });
    function pt2(name) { return proj[name] || projE[name]; }

    // Hidden-edge detection via outward-CCW face normals (nz > 0 => visible)
    var edgeVis = {};
    model.faces.forEach(function (face) {
      var n = computeFaceNormal(face.map(function (vk) { return rotV[vk]; }));
      var vis = n[2] > 0;
      for (var i = 0; i < face.length; i++) {
        var a = face[i], b = face[(i + 1) % face.length];
        var key = a < b ? a + '|' + b : b + '|' + a;
        if (!edgeVis[key]) edgeVis[key] = { a: a, b: b, vis: false };
        if (vis) edgeVis[key].vis = true;
      }
    });

    // Optional translucent cross-section
    if (state.lab3dShowSec && model.sectionPoly) {
      var sPts = model.sectionPoly.map(function (p) {
        var rp = rotate3D(p, state.lab3dYaw, state.lab3dPitch);
        return [cx + rp[0] * scale, cy - rp[1] * scale];
      });
      ctx.fillStyle = 'rgba(37, 99, 235, 0.20)';
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      sPts.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Optional highlighted right triangle (angle edge-base)
    if (state.lab3dShowAngle && model.angleTri) {
      var tPts = model.angleTri.map(pt2);
      if (tPts[0] && tPts[1] && tPts[2]) {
        ctx.fillStyle = 'rgba(217, 119, 6, 0.16)';
        ctx.beginPath();
        ctx.moveTo(tPts[0][0], tPts[0][1]);
        ctx.lineTo(tPts[1][0], tPts[1][1]);
        ctx.lineTo(tPts[2][0], tPts[2][1]);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw dashed (hidden) edges first
    var edgeColor = dark ? '#e2e8f0' : '#0f172a';
    var hiddenColor = dark ? '#64748b' : '#64748b';
    Object.keys(edgeVis).forEach(function (k) {
      var e = edgeVis[k];
      if (e.vis) return;
      var p1 = proj[e.a], p2 = proj[e.b];
      ctx.strokeStyle = hiddenColor;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    });

    // Auxiliary diagonals
    if (state.lab3dShowSec && model.auxO) {
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.25; ctx.setLineDash([4, 4]);
      model.auxO.forEach(function (seg) {
        var a = pt2(seg[0]), b = pt2(seg[1]);
        if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      });
    }

    // Altitude & right-angle mark
    if (state.lab3dShowAlt && model.altitude) {
      var top = pt2(model.altitude[0]), foot = pt2(model.altitude[1]);
      if (top && foot) {
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke();
        ctx.setLineDash([]);
        // Small right-angle square at foot
        var rx = foot[0] + 9, ry = foot[1] - 9;
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(foot[0], foot[1] - 9); ctx.lineTo(rx, ry); ctx.lineTo(rx, foot[1]); ctx.stroke();
      }
    }

    // Step-by-step construction highlights for all 5 models
    if (state.lab3dShowAngle) {
      var hPt = pt2(model.altitude ? model.altitude[1] : 'O');
      var ePt = pt2('E');
      var sPt = pt2('S') || pt2("A'");
      var fPt = pt2('F');
      var oPt = pt2('O');

      if (state.lab3dGuide === 'intersection') {
        if (sPt && state.lab3dStep >= 1) {
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(sPt[0], sPt[1], 6, 0, Math.PI * 2); ctx.fill();
        }
        if (state.lab3dStep >= 2 && model.auxO) {
          ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 4]);
          model.auxO.forEach(function (seg) {
            var a = pt2(seg[0]), b = pt2(seg[1]);
            if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          });
          ctx.setLineDash([]);
        }
        if (sPt && oPt && state.lab3dStep >= 3) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.8; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(sPt[0], sPt[1]); ctx.lineTo(oPt[0], oPt[1]); ctx.stroke();
        }
      } else if (state.lab3dGuide === 'section' && model.sectionPoly) {
        var sp2 = model.sectionPoly.map(function (p) {
          var rp = rotate3D(p, state.lab3dYaw, state.lab3dPitch);
          return [cx + rp[0] * scale, cy - rp[1] * scale];
        });
        if (state.lab3dStep >= 1 && sp2[0]) {
          ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(sp2[0][0], sp2[0][1], 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('M', sp2[0][0] - 14, sp2[0][1] - 4);
        }
        if (state.lab3dStep >= 2) {
          ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
          ctx.beginPath();
          sp2.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
          ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
        }
        if (state.lab3dStep >= 3) {
          ctx.fillStyle = 'rgba(37, 99, 235, 0.24)';
          ctx.beginPath();
          sp2.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
          ctx.closePath(); ctx.fill();
        }
      } else if (state.lab3dGuide === 'angle' && model.angleTri) {
        var aT = model.angleTri.map(pt2);
        if (aT[2] && state.lab3dStep >= 1) {
          ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(aT[2][0], aT[2][1], 5.5, 0, Math.PI * 2); ctx.fill();
        }
        if (aT[0] && aT[1] && aT[2] && state.lab3dStep >= 2) {
          ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.2; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(aT[1][0], aT[1][1]); ctx.lineTo(aT[2][0], aT[2][1]); ctx.stroke();
        }
        if (aT[0] && aT[1] && aT[2] && state.lab3dStep >= 3) {
          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.4; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(aT[0][0], aT[0][1]); ctx.lineTo(aT[2][0], aT[2][1]); ctx.stroke();
        }
      } else if (state.lab3dGuide === 'distance' || state.lab3dGuide === 'dihedral') {
        ctx.setLineDash([]);
        if (hPt && ePt && state.lab3dStep >= 1) {
          ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(hPt[0], hPt[1]); ctx.lineTo(ePt[0], ePt[1]); ctx.stroke();
        }
        if (sPt && ePt && state.lab3dStep >= 2) {
          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(sPt[0], sPt[1]); ctx.lineTo(ePt[0], ePt[1]); ctx.stroke();
        }
        if (state.lab3dGuide === 'distance' && hPt && fPt && state.lab3dStep >= 3) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(hPt[0], hPt[1]); ctx.lineTo(fPt[0], fPt[1]); ctx.stroke();
          // Small right-angle marker at F
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(fPt[0], fPt[1], 6, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }

    // Draw solid (visible) edges on top
    ctx.setLineDash([]);
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 2.1;
    Object.keys(edgeVis).forEach(function (k) {
      var e = edgeVis[k];
      if (!e.vis) return;
      var p1 = proj[e.a], p2 = proj[e.b];
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    });

    // Draw vertex dots & labels
    ctx.font = 'bold 13px sans-serif';
    Object.keys(proj).forEach(function (k) {
      var p = proj[k];
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = edgeColor;
      ctx.fillText(k, p[0] + 6, p[1] - 5);
    });
    if (state.lab3dShowAlt || state.lab3dShowSec || state.lab3dShowAngle) {
      Object.keys(projE).forEach(function (k) {
        if (k === 'F' && state.lab3dGuide !== 'distance') return;
        var p = projE[k];
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(k, p[0] + 6, p[1] + 12);
      });
    }
  }

  /* =========================================================
     MODAL: TRẠM TOÁN CỤ & CASIO 580VN X
     ========================================================= */
  function casioCallbacks() {
    return {
      renderMath: renderMath,
      showToast: showToast,
      onOpen2D: function (expr, x0) {
        closeCasioModal();
        var fl = document.getElementById('casio-float');
        if (fl) fl.classList.add('hidden');
        if (global.MATH11_LABS) global.MATH11_LABS.openFunction(expr, x0);
        state.learnSubTab = 'graph2d';
        navigate('learn', null);
      },
      onDockFloat: function () {
        closeCasioModal();
        var fl = document.getElementById('casio-float');
        var fb = document.getElementById('casio-float-body');
        if (fl && fb && global.MATH11_CASIO) {
          fl.classList.remove('hidden');
          global.MATH11_CASIO.render(fb, casioCallbacks());
        }
      }
    };
  }

  function sendImageToScratchpad(dataUrl, label) {
    var key = scratchKey();
    state.scratchBg[key] = dataUrl;
    var ov = document.getElementById('scratchpad-overlay');
    var lbl = document.getElementById('scratchpad-label');
    if (ov) ov.classList.remove('hidden');
    if (lbl) lbl.textContent = 'Nháp đè · ' + (label || 'Hình');
    redrawScratchpad();
    showToast('Đã đẩy hình sang Bảng nháp — vẽ đè trực tiếp!');
  }

  function openCasioModal() {
    var fl = document.getElementById('casio-float');
    if (fl) fl.classList.add('hidden');
    document.getElementById('casio-modal').classList.remove('hidden');
    renderCasioModal();
  }

  function closeCasioModal() {
    document.getElementById('casio-modal').classList.add('hidden');
  }

  function renderCasioModal() {
    var body = document.getElementById('casio-modal-body');
    if (!body) return;
    if (global.MATH11_CASIO) {
      global.MATH11_CASIO.render(body, casioCallbacks());
      return;
    }
    var tabs =
      '<div class="segmented segmented-2">' +
        '<button type="button" class="seg-btn ' + (state.casioTab === 'calc' ? 'is-active' : '') + '" data-cs-tab="calc">Bộ Tính &amp; Kiểm Chứng</button>' +
        '<button type="button" class="seg-btn ' + (state.casioTab === 'guide' ? 'is-active' : '') + '" data-cs-tab="guide">Bí kíp Casio 580 / 880</button>' +
      '</div>';

    if (state.casioTab === 'guide') {
      var guides = global.MATH11_CASIO_GUIDES || [];
      body.innerHTML = tabs + guides.map(function (g) {
        return '<div class="card stack-xs" style="padding:0.875rem;">' +
          '<div class="row-between"><strong class="text-sm">' + escapeHtml(g.title) + '</strong><span class="badge badge-brand">' + escapeHtml(g.chapter) + '</span></div>' +
          '<ul style="margin:4px 0; padding-left:1.25rem; font-size:0.85rem;">' + g.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
          '<div class="trap-box" style="padding:0.5rem 0.65rem; font-size:0.8rem;"><strong>Lưu ý:</strong> ' + g.tip + '</div>' +
        '</div>';
      }).join('');
    } else {
      var sub =
        '<div class="segmented segmented-3">' +
          '<button type="button" class="seg-btn ' + (state.casioCalcSub === 'csc' ? 'is-active' : '') + '" data-cs-sub="csc">CSC &amp; CSN</button>' +
          '<button type="button" class="seg-btn ' + (state.casioCalcSub === 'stats' ? 'is-active' : '') + '" data-cs-sub="stats">Mẫu ghép nhóm</button>' +
          '<button type="button" class="seg-btn ' + (state.casioCalcSub === 'angle' ? 'is-active' : '') + '" data-cs-sub="angle">Đổi góc LG</button>' +
        '</div>';

      var pane = '';
      if (state.casioCalcSub === 'csc') {
        pane =
          '<div class="stack-sm">' +
            '<div class="calc-grid">' +
              '<label class="text-xs text-muted">u₁<input id="csc-u1" type="number" step="any" value="2" class="input" style="margin-top:4px;"></label>' +
              '<label class="text-xs text-muted">d (hoặc q)<input id="csc-dq" type="number" step="any" value="3" class="input" style="margin-top:4px;"></label>' +
              '<label class="text-xs text-muted">n<input id="csc-n" type="number" min="1" value="10" class="input" style="margin-top:4px;"></label>' +
            '</div>' +
            '<div class="row-wrap">' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-calc-csc">Tính CSC</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-calc-csn">Tính CSN</button>' +
            '</div>' +
            '<div id="csc-result" class="card-subtle text-sm">Nhập số liệu rồi bấm <strong>Tính CSC</strong> hoặc <strong>Tính CSN</strong> để xem bước thay số.</div>' +
          '</div>';
      } else if (state.casioCalcSub === 'stats') {
        pane =
          '<div class="stack-sm">' +
            '<div class="table-scroll"><table class="stats-table"><thead><tr><th>Cận trái a</th><th>Cận phải b</th><th>Tần số n</th><th></th></tr></thead><tbody id="stats-tbody">' +
              state.statsRows.map(function (r, idx) {
                return '<tr><td><input type="number" step="any" value="' + r.a + '" data-sr-a="' + idx + '"></td>' +
                  '<td><input type="number" step="any" value="' + r.b + '" data-sr-b="' + idx + '"></td>' +
                  '<td><input type="number" min="0" value="' + r.n + '" data-sr-n="' + idx + '"></td>' +
                  '<td><button type="button" class="btn btn-subtle btn-sm" data-sr-del="' + idx + '">×</button></td></tr>';
              }).join('') +
            '</tbody></table></div>' +
            '<div class="row-wrap">' +
              '<button type="button" class="btn btn-subtle btn-sm" id="btn-sr-add">+ Thêm nhóm</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-sr-sample">Nạp mẫu SGK</button>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-calc-stats">Tính x̄, Me, Q1, Q3, Mo</button>' +
            '</div>' +
            '<div id="stats-result" class="card-subtle text-sm">Bấm <strong>Tính</strong> để xem đầy đủ lời giải từng bước.</div>' +
          '</div>';
      } else {
        pane =
          '<div class="stack-sm">' +
            '<div class="row-wrap">' +
              '<input id="ang-val" type="number" step="any" value="60" class="input" style="flex:1;" />' +
              '<select id="ang-unit" class="select" style="width:130px;"><option value="deg">Độ (°)</option><option value="rad">Radian</option></select>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-calc-ang">Đổi &amp; tính</button>' +
            '</div>' +
            '<div id="ang-result" class="card-subtle text-sm"></div>' +
          '</div>';
      }
      body.innerHTML = tabs + sub + pane;
    }

    renderMath(body);

    body.querySelectorAll('[data-cs-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.casioTab = b.getAttribute('data-cs-tab'); renderCasioModal(); });
    });
    body.querySelectorAll('[data-cs-sub]').forEach(function (b) {
      b.addEventListener('click', function () { state.casioCalcSub = b.getAttribute('data-cs-sub'); renderCasioModal(); });
    });

    var bCsc = document.getElementById('btn-calc-csc');
    var bCsn = document.getElementById('btn-calc-csn');
    if (bCsc) bCsc.addEventListener('click', function () {
      var u1 = document.getElementById('csc-u1').value;
      var d = document.getElementById('csc-dq').value;
      var n = document.getElementById('csc-n').value;
      var r = solveArithmeticProgression(u1, d, n);
      var out = document.getElementById('csc-result');
      var dTex = r.d < 0 ? '(' + r.d + ')' : String(r.d);
      out.innerHTML = r.error ? escapeHtml(r.error)
        : '<div><strong>Cấp số cộng:</strong> $u_n = u_1 + (n-1)d = ' + r.u1 + ' + (' + r.n + '-1)\\cdot ' + dTex + ' = ' + r.un + '$</div>' +
          '<div>$S_{' + r.n + '} = \\frac{' + r.n + '(' + r.u1 + ' + ' + (r.un < 0 ? '(' + r.un + ')' : r.un) + ')}{2} = ' + r.sn + '$</div>';
      renderMath(out);
    });
    if (bCsn) bCsn.addEventListener('click', function () {
      var u1 = document.getElementById('csc-u1').value;
      var q = document.getElementById('csc-dq').value;
      var n = document.getElementById('csc-n').value;
      var r = solveGeometricProgression(u1, q, n);
      var out = document.getElementById('csc-result');
      out.innerHTML = r.error ? escapeHtml(r.error)
        : '<div><strong>Cấp số nhân:</strong> $u_{' + r.n + '} = ' + r.u1 + '\\cdot (' + r.q + ')^{' + (r.n - 1) + '} = ' + r.un + '$</div>' +
          '<div>$S_{' + r.n + '} = ' + r.sn + '$' + (r.sInf !== null ? ' · <strong>Tổng vô hạn:</strong> $S = \\frac{' + r.u1 + '}{1 - (' + r.q + ')} = ' + r.sInf + '$' : '') + '</div>';
      renderMath(out);
    });

    // Grouped Stats table bindings
    body.querySelectorAll('[data-sr-a]').forEach(function (inp) {
      inp.addEventListener('input', function () { state.statsRows[Number(inp.getAttribute('data-sr-a'))].a = Number(inp.value); });
    });
    body.querySelectorAll('[data-sr-b]').forEach(function (inp) {
      inp.addEventListener('input', function () { state.statsRows[Number(inp.getAttribute('data-sr-b'))].b = Number(inp.value); });
    });
    body.querySelectorAll('[data-sr-n]').forEach(function (inp) {
      inp.addEventListener('input', function () { state.statsRows[Number(inp.getAttribute('data-sr-n'))].n = Number(inp.value); });
    });
    body.querySelectorAll('[data-sr-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.statsRows.length <= 1) return;
        state.statsRows.splice(Number(btn.getAttribute('data-sr-del')), 1);
        renderCasioModal();
      });
    });
    var addRow = document.getElementById('btn-sr-add');
    if (addRow) addRow.addEventListener('click', function () {
      var last = state.statsRows[state.statsRows.length - 1];
      var step = last ? last.b - last.a : 10;
      state.statsRows.push({ a: last ? last.b : 0, b: (last ? last.b : 0) + step, n: 5 });
      renderCasioModal();
    });
    var sampleStatsBtn = document.getElementById('btn-sr-sample');
    if (sampleStatsBtn) sampleStatsBtn.addEventListener('click', function () {
      state.statsRows = [
        { a: 0, b: 5, n: 6 },
        { a: 5, b: 10, n: 14 },
        { a: 10, b: 15, n: 12 },
        { a: 15, b: 20, n: 8 }
      ];
      renderCasioModal();
    });
    var bStats = document.getElementById('btn-calc-stats');
    if (bStats) bStats.addEventListener('click', function () {
      var r = solveGroupedStats(state.statsRows);
      var out = document.getElementById('stats-result');
      out.innerHTML = r.error ? escapeHtml(r.error)
        : '<div><strong>Cỡ mẫu:</strong> $n = ' + r.n + '$ · <strong>Trung bình:</strong> $\\bar{x} = ' + fmtVi(r.mean, 3) + '$</div>' +
          '<div><strong>Trung vị:</strong> $M_e \\in [' + r.median.group.a + '; ' + r.median.group.b + ') \\Rightarrow M_e = ' + fmtVi(r.median.value, 3) + '$ ($C=' + r.median.C + ', n_m=' + r.median.group.n + '$)</div>' +
          '<div><strong>Tứ phân vị:</strong> $Q_1 = ' + fmtVi(r.q1.value, 3) + '$, $Q_3 = ' + fmtVi(r.q3.value, 3) + '$</div>' +
          '<div><strong>Mốt:</strong> $M_o \\in [' + r.mode.group.a + '; ' + r.mode.group.b + ') \\Rightarrow M_o = ' + fmtVi(r.mode.value, 3) + '$</div>';
      renderMath(out);
    });

    // Angle converter
    function runAngle() {
      var val = document.getElementById('ang-val').value;
      var unit = document.getElementById('ang-unit').value;
      var r = convertAngle(val, unit);
      var out = document.getElementById('ang-result');
      if (!r || !out) return;
      out.innerHTML =
        '<div><strong>Kết quả:</strong> ' + fmtVi(r.deg, 2) + '° = <strong>' + escapeHtml(r.piText) + '</strong> (' + fmtVi(r.rad, 4) + ' rad)</div>' +
        '<div style="margin-top:6px;">$\\sin = ' + r.sinTex + ',\\quad \\cos = ' + r.cosTex + ',\\quad \\tan = ' + r.tanTex + ',\\quad \\cot = ' + r.cotTex + '$</div>';
      renderMath(out);
    }
    var bAng = document.getElementById('btn-calc-ang');
    if (bAng) { bAng.addEventListener('click', runAngle); runAngle(); }
  }

  /* =========================================================
     FLOATING SCRATCHPAD (Canvas nháp tay giữ nét theo ngữ cảnh)
     ========================================================= */
  var scratchDrawing = false;
  var scratchCur = null;

  function scratchKey() {
    if (state.tab === 'exam' && state.examSession) {
      var q = state.examSession.questions[state.examSession.currentIdx];
      return 'exam_' + (q ? q.id : '0');
    }
    if (state.tab === 'practice') {
      return 'prac_' + state.practiceMode + '_' + state.practiceChapter + '_' + state.practiceChunkIdx;
    }
    return state.tab + '_' + (state.subView || 'main');
  }

  function redrawScratchpad() {
    var cv = document.getElementById('scratchpad-canvas');
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(rect.width * dpr));
    cv.height = Math.max(1, Math.round(rect.height * dpr));
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    var bgUrl = state.scratchBg && state.scratchBg[scratchKey()];
    function drawInk() {
      var strokes = state.scratchStrokes[scratchKey()] || [];
      for (var i = 0; i < strokes.length; i++) {
        var st = strokes[i];
        if (st.points.length < 2) continue;
        ctx.save();
        ctx.globalCompositeOperation = st.erase ? 'destination-out' : 'source-over';
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.erase ? 22 : (st.width || 2.5);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(st.points[0][0], st.points[0][1]);
        for (var j = 1; j < st.points.length; j++) ctx.lineTo(st.points[j][0], st.points[j][1]);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (bgUrl) {
      var img = new Image();
      img.onload = function () {
        var ratio = Math.min(rect.width / img.width, rect.height / img.height);
        var dw = img.width * ratio, dh = img.height * ratio;
        ctx.drawImage(img, (rect.width - dw) / 2, (rect.height - dh) / 2, dw, dh);
        drawInk();
      };
      img.src = bgUrl;
    } else {
      drawInk();
    }
  }

  function setupScratchpad() {
    var fab = document.getElementById('scratchpad-fab');
    var ov = document.getElementById('scratchpad-overlay');
    var cv = document.getElementById('scratchpad-canvas');
    if (!fab || !ov || !cv) return;

    fab.addEventListener('click', function () {
      ov.classList.remove('hidden');
      var lbl = document.getElementById('scratchpad-label');
      if (lbl) {
        lbl.textContent = (state.tab === 'exam' && state.examSession)
          ? 'Nháp tay · Câu ' + (state.examSession.currentIdx + 1) + '/' + state.examSession.questions.length
          : 'Nháp tay';
      }
      redrawScratchpad();
    });
    document.getElementById('scratchpad-close').addEventListener('click', function () { ov.classList.add('hidden'); });
    document.getElementById('scratchpad-clear').addEventListener('click', function () {
      state.scratchStrokes[scratchKey()] = [];
      redrawScratchpad();
    });
    document.getElementById('scratchpad-undo').addEventListener('click', function () {
      var arr = state.scratchStrokes[scratchKey()] || [];
      arr.pop();
      redrawScratchpad();
    });
    var widthBtn = document.getElementById('scratchpad-width');
    if (widthBtn) {
      widthBtn.addEventListener('click', function () {
        state.scratchWidth = state.scratchWidth > 3 ? 2.5 : 5.5;
        widthBtn.textContent = state.scratchWidth > 3 ? 'Vừa' : 'Mảnh';
      });
    }
    var eraserBtn = document.getElementById('scratchpad-eraser');
    eraserBtn.addEventListener('click', function () {
      state.scratchErasing = !state.scratchErasing;
      eraserBtn.classList.toggle('btn-primary', state.scratchErasing);
    });
    ov.querySelectorAll('.ink-swatch').forEach(function (sw) {
      sw.addEventListener('click', function () {
        state.scratchErasing = false;
        eraserBtn.classList.remove('btn-primary');
        state.scratchColor = sw.getAttribute('data-ink');
        ov.querySelectorAll('.ink-swatch').forEach(function (x) { x.classList.toggle('is-active', x === sw); });
      });
    });

    function getPt(e) {
      var r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId);
      scratchDrawing = true;
      var k = scratchKey();
      if (!state.scratchStrokes[k]) state.scratchStrokes[k] = [];
      scratchCur = { color: state.scratchColor, width: state.scratchWidth, erase: state.scratchErasing, points: [getPt(e)] };
      state.scratchStrokes[k].push(scratchCur);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!scratchDrawing || !scratchCur) return;
      var pt = getPt(e);
      var prev = scratchCur.points[scratchCur.points.length - 1];
      scratchCur.points.push(pt);
      var ctx = cv.getContext('2d');
      var dpr = window.devicePixelRatio || 1;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = scratchCur.erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = scratchCur.color;
      ctx.lineWidth = scratchCur.erase ? 22 : (scratchCur.width || 2.5);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev[0], prev[1]);
      ctx.lineTo(pt[0], pt[1]);
      ctx.stroke();
      ctx.restore();
    });
    cv.addEventListener('pointerup', function () { scratchDrawing = false; scratchCur = null; });
    cv.addEventListener('pointercancel', function () { scratchDrawing = false; scratchCur = null; });
  }

  /* =========================================================
     Event Binding for Current View
     ========================================================= */
  function bindCurrentView(main) {
    // Shared Back home
    main.querySelectorAll('[data-back-home]').forEach(function (b) {
      b.addEventListener('click', function () { navigate('home', null); });
    });

    // Home bindings
    var dateInp = document.getElementById('home-exam-date');
    if (dateInp) dateInp.addEventListener('change', function () {
      state.examDate = dateInp.value;
      writeJson('exam_date', state.examDate);
      if (global.HUB11 && global.HUB11.setTargetExamDate) global.HUB11.setTargetExamDate(state.examDate);
      render();
    });
    var cta = document.getElementById('cta-start-practice');
    if (cta) cta.addEventListener('click', function () { state.practiceMode = 'chunk'; navigate('practice', null); });
    var revMis = document.getElementById('btn-review-mistakes');
    if (revMis) revMis.addEventListener('click', function () { state.practiceMode = 'mistakes'; state.practiceChunkIdx = 0; navigate('practice', null); });
    main.querySelectorAll('[data-bento]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-bento');
        if (t === 'exam') navigate('exam', null);
        else if (t === 'sprint') navigate('home', 'sprint');
        else if (t === 'flashcard') { rebuildFcQueue(); navigate('home', 'flashcard'); }
        else if (t === 'diagnostic') { state.diagIdx = 0; state.diagAnswers = {}; state.diagDone = false; navigate('home', 'diagnostic'); }
      });
    });
    var btnSg = document.getElementById('btn-open-study-guide');
    if (btnSg) btnSg.addEventListener('click', function () { navigate('home', 'study_guide'); });
    var ql2 = document.getElementById('btn-quick-lab2d');
    if (ql2) ql2.addEventListener('click', function () { state.learnSubTab = 'graph2d'; navigate('learn', null); });
    var ql3 = document.getElementById('btn-quick-lab3d');
    if (ql3) ql3.addEventListener('click', function () { state.learnSubTab = 'solid3d'; navigate('learn', null); });
    var qlp = document.getElementById('btn-quick-parser');
    if (qlp) qlp.addEventListener('click', function () { state.learnSubTab = 'parser'; navigate('learn', null); });
    var viewAll = document.getElementById('btn-view-all-lessons');
    if (viewAll) viewAll.addEventListener('click', function () { state.learnSubTab = 'lessons'; state.learnChapter = 'all'; state.learnQuery = ''; navigate('learn', null); });
    main.querySelectorAll('[data-open-chapter]').forEach(function (b) {
      b.addEventListener('click', function () {
        var chId = b.getAttribute('data-open-chapter');
        state.learnSubTab = 'lessons';
        state.learnChapter = chId;
        var ch = getAllChapters().find(function (c) { return c.id === chId; });
        if (ch && ch.lessons[0]) state.openLessonId = ch.lessons[0].id;
        navigate('learn', null);
      });
    });

    // Learn bindings
    main.querySelectorAll('[data-learn-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.learnSubTab = b.getAttribute('data-learn-tab'); render(); });
    });
    var ls = document.getElementById('learn-search');
    if (ls) ls.addEventListener('input', function () {
      state.learnQuery = ls.value;
      render();
      var el = document.getElementById('learn-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    main.querySelectorAll('[data-learn-ch]').forEach(function (b) {
      b.addEventListener('click', function () { state.learnChapter = b.getAttribute('data-learn-ch'); render(); });
    });
    main.querySelectorAll('[data-toggle-lesson]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-toggle-lesson');
        state.openLessonId = state.openLessonId === id ? null : id;
        render();
      });
    });
    main.querySelectorAll('[data-mark-lesson]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-mark-lesson');
        state.doneLessons[id] = !state.doneLessons[id];
        writeJson('done_lessons', state.doneLessons);
        touchStreak();
        render();
      });
    });
    main.querySelectorAll('[data-practice-ch]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.practiceMode = 'chunk';
        state.practiceChapter = b.getAttribute('data-practice-ch');
        state.practiceType = 'all';
        state.practiceChunkIdx = 0;
        navigate('practice', null);
      });
    });
    main.querySelectorAll('[data-open-lab]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-open-lab').split(':');
        state.learnSubTab = parts[0];
        if (parts[0] === 'graph2d') state.lab2dMode = parts[1];
        else { state.lab3dGuide = parts[1]; var g = CONSTRUCTION_GUIDES.find(function (x) { return x.id === parts[1]; }); if (g) state.lab3dModel = g.defaultModel; }
        render();
      });
    });

    // 2D Lab events
    if (state.tab === 'learn' && state.learnSubTab === 'graph2d') {
      if (global.MATH11_LABS) {
        global.MATH11_LABS.bind2D(main, function () { render(); });
      } else {
        draw2DLab();
      }
    }
    if (state.tab === 'learn' && state.learnSubTab === 'solid3d') {
      if (global.MATH11_LABS) {
        global.MATH11_LABS.bind3D(main, function () { render(); });
      } else {
        draw3DLab();
      }
    }
    if (state.tab === 'learn' && state.learnSubTab === 'parser' && global.MATH11_PARSER) {
      global.MATH11_PARSER.bindParser(main, {
        onReRender: function () { render(); },
        onOpen2D: function (expr, x0) {
          if (global.MATH11_LABS) global.MATH11_LABS.openFunction(expr, x0);
          state.learnSubTab = 'graph2d';
          render();
        }
      });
    }
    if (false && state.tab === 'learn' && state.learnSubTab === 'graph2d') {
      draw2DLab();
      main.querySelectorAll('[data-2d-mode]').forEach(function (b) {
        b.addEventListener('click', function () { state.lab2dMode = b.getAttribute('data-2d-mode'); state.lab2dPanX = 0; state.lab2dPanY = 0; state.lab2dZoom = 1; render(); });
      });
      var bindRange = function (id, prop, parse) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('input', function () { state[prop] = parse(el.value); draw2DLab(); var sp = el.parentElement.querySelector('span'); if (id === 'lab2d-alpha') { var inf = convertAngle(state.lab2dAlpha, 'deg'); if (sp) sp.textContent = state.lab2dAlpha + '° (' + inf.piText + ')'; } });
      };
      var alphaEl = document.getElementById('lab2d-alpha');
      if (alphaEl) alphaEl.addEventListener('input', function () {
        state.lab2dAlpha = Number(alphaEl.value);
        var inf = convertAngle(state.lab2dAlpha, 'deg');
        var elA = document.getElementById('lab2d-alpha-val'); if (elA) elA.textContent = state.lab2dAlpha + '° (' + inf.piText + ')';
        var elS = document.getElementById('lab2d-sin-val'); if (elS) elS.textContent = fmtVi(inf.sin, 3);
        var elC = document.getElementById('lab2d-cos-val'); if (elC) elC.textContent = fmtVi(inf.cos, 3);
        var elT = document.getElementById('lab2d-tan-val'); if (elT) elT.textContent = inf.tan === null ? 'KXD' : fmtVi(inf.tan, 3);
        var elCt = document.getElementById('lab2d-cot-val'); if (elCt) elCt.textContent = inf.cot === null ? 'KXD' : fmtVi(inf.cot, 3);
        draw2DLab();
      });
      var wfn = document.getElementById('lab2d-wavefn');
      if (wfn) wfn.addEventListener('change', function () { state.lab2dWaveFn = wfn.value; draw2DLab(); });
      var amp = document.getElementById('lab2d-amp');
      if (amp) amp.addEventListener('input', function () {
        state.lab2dWaveA = Number(amp.value);
        var elAmp = document.getElementById('lab2d-amp-val'); if (elAmp) elAmp.textContent = String(state.lab2dWaveA);
        draw2DLab();
      });
      var ww = document.getElementById('lab2d-w');
      if (ww) ww.addEventListener('input', function () {
        state.lab2dWaveW = Number(ww.value);
        var elW = document.getElementById('lab2d-w-val'); if (elW) elW.textContent = String(state.lab2dWaveW);
        draw2DLab();
      });
      var mm = document.getElementById('lab2d-m');
      if (mm) mm.addEventListener('input', function () {
        state.lab2dWaveM = Number(mm.value);
        var elM = document.getElementById('lab2d-m-val'); if (elM) elM.textContent = fmtVi(state.lab2dWaveM, 2);
        draw2DLab();
      });
      var ba = document.getElementById('lab2d-base-a');
      if (ba) ba.addEventListener('input', function () {
        state.lab2dBaseA = Number(ba.value);
        var isInc = state.lab2dBaseA > 1;
        var elB = document.getElementById('lab2d-base-val'); if (elB) elB.textContent = fmtVi(state.lab2dBaseA, 2);
        var elBg = document.getElementById('lab2d-base-badge');
        if (elBg) {
          elBg.textContent = isInc ? 'a > 1 · Đồng biến' : '0 < a < 1 · Nghịch biến';
          elBg.className = 'badge ' + (isInc ? 'badge-success' : 'badge-warn');
        }
        draw2DLab();
      });
      main.querySelectorAll('[data-set-a]').forEach(function (b) {
        b.addEventListener('click', function () { state.lab2dBaseA = Number(b.getAttribute('data-set-a')); render(); });
      });
      var tfn = document.getElementById('lab2d-tang-fn');
      if (tfn) tfn.addEventListener('change', function () { state.lab2dTangFn = tfn.value; render(); });
      var tx0 = document.getElementById('lab2d-x0');
      if (tx0) tx0.addEventListener('input', function () {
        state.lab2dTangX0 = Number(tx0.value);
        var td = evalTangentFn(state.lab2dTangFn, state.lab2dTangX0);
        var elX = document.getElementById('lab2d-x0-val'); if (elX) elX.textContent = fmtVi(state.lab2dTangX0, 2);
        var elY = document.getElementById('lab2d-ty-val'); if (elY) elY.textContent = isFinite(td.y) ? fmtVi(td.y, 2) : 'KXD';
        var elK = document.getElementById('lab2d-tk-val'); if (elK) elK.textContent = isFinite(td.k) ? fmtVi(td.k, 2) : 'KXD';
        var elEq = document.getElementById('lab2d-teq-val');
        if (elEq) {
          if (isFinite(td.y)) {
            var bV = td.y - td.k * state.lab2dTangX0;
            elEq.textContent = 'y = ' + fmtVi(td.k, 2) + 'x ' + (bV >= 0 ? '+ ' + fmtVi(bV, 2) : '- ' + fmtVi(Math.abs(bV), 2));
          } else {
            elEq.textContent = 'Không xác định tại x₀ = 1';
          }
        }
        draw2DLab();
      });
      var rst2 = document.getElementById('lab2d-reset');
      if (rst2) rst2.addEventListener('click', function () { state.lab2dPanX = 0; state.lab2dPanY = 0; state.lab2dZoom = 1; draw2DLab(); });
      var cv2 = document.getElementById('lab2d-canvas');
      if (cv2) {
        var dragging2 = false, lx2 = 0, ly2 = 0;
        cv2.addEventListener('pointerdown', function (e) { dragging2 = true; lx2 = e.clientX; ly2 = e.clientY; cv2.setPointerCapture(e.pointerId); });
        cv2.addEventListener('pointermove', function (e) { if (!dragging2) return; state.lab2dPanX += e.clientX - lx2; state.lab2dPanY += e.clientY - ly2; lx2 = e.clientX; ly2 = e.clientY; draw2DLab(); });
        cv2.addEventListener('pointerup', function () { dragging2 = false; });
        cv2.addEventListener('wheel', function (e) { e.preventDefault(); state.lab2dZoom = Math.max(0.5, Math.min(2.5, state.lab2dZoom * (e.deltaY < 0 ? 1.1 : 0.9))); draw2DLab(); }, { passive: false });
      }
      void bindRange;
    }

    // 3D Lab events
    if (false && state.tab === 'learn' && state.learnSubTab === 'solid3d') {
      draw3DLab();
      var ms = document.getElementById('lab3d-model-sel');
      if (ms) ms.addEventListener('change', function () { state.lab3dModel = ms.value; render(); });
      var r3 = document.getElementById('lab3d-reset');
      if (r3) r3.addEventListener('click', function () { state.lab3dYaw = -0.58; state.lab3dPitch = 0.42; draw3DLab(); });
      var ta = document.getElementById('lab3d-t-alt');
      if (ta) ta.addEventListener('click', function () { state.lab3dShowAlt = !state.lab3dShowAlt; render(); });
      var ts = document.getElementById('lab3d-t-sec');
      if (ts) ts.addEventListener('click', function () { state.lab3dShowSec = !state.lab3dShowSec; render(); });
      var tg = document.getElementById('lab3d-t-ang');
      if (tg) tg.addEventListener('click', function () { state.lab3dShowAngle = !state.lab3dShowAngle; render(); });
      main.querySelectorAll('[data-3d-guide]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.lab3dGuide = b.getAttribute('data-3d-guide');
          state.lab3dStep = 3;
          var g = CONSTRUCTION_GUIDES.find(function (x) { return x.id === state.lab3dGuide; });
          if (g) state.lab3dModel = g.defaultModel;
          if (state.lab3dGuide === 'section') state.lab3dShowSec = true;
          render();
        });
      });
      main.querySelectorAll('[data-3d-step]').forEach(function (b) {
        b.addEventListener('click', function () { state.lab3dStep = Number(b.getAttribute('data-3d-step')); render(); });
      });
      var cv3 = document.getElementById('lab3d-canvas');
      if (cv3) {
        var dragging3 = false, lx3 = 0, ly3 = 0;
        cv3.addEventListener('pointerdown', function (e) { dragging3 = true; lx3 = e.clientX; ly3 = e.clientY; cv3.setPointerCapture(e.pointerId); });
        cv3.addEventListener('pointermove', function (e) {
          if (!dragging3) return;
          state.lab3dYaw += (e.clientX - lx3) * 0.01;
          state.lab3dPitch = Math.max(-1.4, Math.min(1.4, state.lab3dPitch + (e.clientY - ly3) * 0.01));
          lx3 = e.clientX; ly3 = e.clientY;
          draw3DLab();
        });
        cv3.addEventListener('pointerup', function () { dragging3 = false; });
      }
    }

    // Practice bindings
    main.querySelectorAll('[data-p-mode]').forEach(function (b) {
      b.addEventListener('click', function () { state.practiceMode = b.getAttribute('data-p-mode'); state.practiceChunkIdx = 0; render(); });
    });
    var pch = document.getElementById('practice-ch-sel');
    if (pch) pch.addEventListener('change', function () { state.practiceChapter = pch.value; state.practiceChunkIdx = 0; render(); });
    var pt = document.getElementById('practice-type-sel');
    if (pt) pt.addEventListener('change', function () { state.practiceType = pt.value; state.practiceChunkIdx = 0; render(); });
    var pgc = document.getElementById('practice-gen-ch');
    if (pgc) pgc.addEventListener('change', function () { state.practiceGenCh = pgc.value; state.practiceList = []; state.practiceChecked = {}; state.practiceAnswers = {}; render(); });
    main.querySelectorAll('[data-reroll-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ENG = global.MATH11_ENGINE;
        if (!ENG) return;
        var qid = b.getAttribute('data-reroll-q');
        var list = buildPracticeList();
        var idx = -1;
        for (var li = 0; li < list.length; li++) if (list[li].id === qid) { idx = li; break; }
        if (idx < 0) return;
        var old = list[idx];
        var nq = ENG.reroll(old);
        if (!nq) { showToast('Chưa sinh được câu mới, hãy thử lại.'); return; }
        delete state.practiceChecked[old.id];
        delete state.practiceAnswers[old.id];
        delete state.practiceHints[old.id];
        if (old.isGenerated && state.practiceMode === 'generated') {
          state.practiceList[idx] = nq;
        } else {
          state.practiceMode = 'generated';
          state.practiceGenCh = old.chapterId;
          state.practiceList = ENG.chapterBatch(old.chapterId, 5);
          state.practiceList[0] = nq;
          state.practiceChunkIdx = 0;
        }
        render();
      });
    });
    var regP = document.getElementById('btn-regen-practice');
    if (regP) regP.addEventListener('click', function () { state.practiceList = []; state.practiceChecked = {}; state.practiceAnswers = {}; render(); });
    var cp = document.getElementById('btn-chunk-prev');
    if (cp) cp.addEventListener('click', function () { state.practiceChunkIdx = Math.max(0, state.practiceChunkIdx - 1); render(); });
    var cn = document.getElementById('btn-chunk-next');
    if (cn) cn.addEventListener('click', function () { state.practiceChunkIdx += 1; render(); });
    main.querySelectorAll('[data-rm-mistake]').forEach(function (b) {
      b.addEventListener('click', function () { delete state.mistakes[b.getAttribute('data-rm-mistake')]; writeJson('mistakes', state.mistakes); render(); });
    });

    // Shared Question Card interactions (Practice + Exam + Dynamic FC)
    function getActiveQ(qId) {
      if (state.subView === 'flashcard' && state.fcDynamicQ && state.fcDynamicQ.id === qId) return { target: 'fcDyn', q: state.fcDynamicQ };
      if (state.tab === 'exam' && state.examSession) {
        var found = state.examSession.questions.find(function (x) { return x.id === qId; });
        if (found) return { target: 'exam', q: found };
      }
      var pl = buildPracticeList().find(function (x) { return x.id === qId; });
      return pl ? { target: 'practice', q: pl } : null;
    }

    main.querySelectorAll('[data-q-mcq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ctx = getActiveQ(b.getAttribute('data-q-mcq'));
        if (!ctx) return;
        var opt = Number(b.getAttribute('data-opt'));
        if (ctx.target === 'exam') { state.examSession.answers[ctx.q.id] = opt; saveExamDraft(); }
        else if (ctx.target === 'fcDyn') { state.fcDynamicAns = opt; }
        else state.practiceAnswers[ctx.q.id] = opt;
        render();
      });
    });
    main.querySelectorAll('[data-q-tf]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ctx = getActiveQ(b.getAttribute('data-q-tf'));
        if (!ctx) return;
        var lbl = b.getAttribute('data-tf-lbl');
        var val = b.getAttribute('data-tf-val') === 'true';
        if (ctx.target === 'fcDyn') {
          if (!state.fcDynamicAns || typeof state.fcDynamicAns !== 'object' || Array.isArray(state.fcDynamicAns)) {
            state.fcDynamicAns = {};
          }
          state.fcDynamicAns[lbl] = val;
        } else {
          var store = ctx.target === 'exam' ? state.examSession.answers : state.practiceAnswers;
          if (!store[ctx.q.id] || typeof store[ctx.q.id] !== 'object') store[ctx.q.id] = {};
          store[ctx.q.id][lbl] = val;
          if (ctx.target === 'exam') saveExamDraft();
        }
        render();
      });
    });
    main.querySelectorAll('[data-q-sa]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var ctx = getActiveQ(inp.getAttribute('data-q-sa'));
        if (!ctx) return;
        if (ctx.target === 'exam') {
          var filtered = inp.value.replace(/[^0-9,.-]/g, '').slice(0, 4);
          if (filtered !== inp.value) inp.value = filtered;
          state.examSession.answers[ctx.q.id] = filtered;
          saveExamDraft();
        } else if (ctx.target === 'fcDyn') {
          state.fcDynamicAns = inp.value;
        } else {
          state.practiceAnswers[ctx.q.id] = inp.value;
        }
        var badge = inp.parentElement.querySelector('.badge');
        if (badge) { badge.textContent = inp.value.length + '/4'; badge.classList.toggle('badge-warn', inp.value.length > 4); }
      });
    });
    main.querySelectorAll('[data-q-essay]').forEach(function (inp) {
      inp.addEventListener('input', function () { state.practiceAnswers[inp.getAttribute('data-q-essay')] = inp.value; });
    });
    main.querySelectorAll('[data-insert-sym]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ta = document.getElementById(b.getAttribute('data-target-essay'));
        if (!ta) return;
        var sym = b.getAttribute('data-insert-sym');
        var s = ta.selectionStart || ta.value.length;
        var e = ta.selectionEnd || ta.value.length;
        ta.value = ta.value.slice(0, s) + sym + ta.value.slice(e);
        ta.dispatchEvent(new Event('input'));
        ta.focus();
      });
    });
    main.querySelectorAll('[data-toggle-hint]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-toggle-hint');
        state.practiceHints[id] = !state.practiceHints[id];
        render();
      });
    });
    main.querySelectorAll('[data-check-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ctx = getActiveQ(b.getAttribute('data-check-q'));
        if (!ctx) return;
        var q = ctx.q;
        if (ctx.target === 'fcDyn') {
          if (q.type === 'mcq') {
            if (state.fcDynamicAns === null || state.fcDynamicAns === undefined || state.fcDynamicAns === '') {
              showToast('Hãy chọn 1 đáp án A, B, C hoặc D trước nhé.');
              return;
            }
            var fcOk = state.fcDynamicAns === q.answer;
            state.fcDynamicRes = { ok: fcOk };
            recordQuestionAttempt(q, fcOk);
          } else if (q.type === 'true_false') {
            var fcTfAns = state.fcDynamicAns && typeof state.fcDynamicAns === 'object' && !Array.isArray(state.fcDynamicAns) ? state.fcDynamicAns : {};
            var fcTfRes = scoreTrueFalse(q.statements, fcTfAns);
            state.fcDynamicRes = { ok: fcTfRes.matched === 4, matched: fcTfRes.matched, points: fcTfRes.points };
            recordQuestionAttempt(q, fcTfRes.matched === 4);
          } else {
            var fcSaRes = checkShortAnswer(state.fcDynamicAns == null ? '' : String(state.fcDynamicAns), q.answer, q.tolerance, true);
            if (fcSaRes.invalid) { showToast(fcSaRes.message); return; }
            state.fcDynamicRes = fcSaRes;
            recordQuestionAttempt(q, fcSaRes.ok);
          }
          render();
          return;
        }
        var a = state.practiceAnswers[q.id];
        if (q.type === 'mcq') {
          if (a === undefined) { showToast('Hãy chọn 1 đáp án A, B, C hoặc D trước nhé.'); return; }
          var ok = a === q.answer;
          state.practiceChecked[q.id] = { ok: ok };
          recordQuestionAttempt(q, ok);
        } else if (q.type === 'true_false') {
          var tfRes = scoreTrueFalse(q.statements, a || {});
          state.practiceChecked[q.id] = { ok: tfRes.matched === 4, matched: tfRes.matched, points: tfRes.points };
          recordQuestionAttempt(q, tfRes.matched === 4);
        } else if (q.type === 'short_answer') {
          var saRes = checkShortAnswer(a || '', q.answer, q.tolerance, true);
          if (saRes.invalid) { showToast(saRes.message); return; }
          state.practiceChecked[q.id] = saRes;
          recordQuestionAttempt(q, saRes.ok);
        } else {
          state.practiceChecked[q.id] = { ok: true };
          touchStreak();
        }
        render();
      });
    });

    // Exam bindings
    var resDraft = document.getElementById('btn-resume-draft');
    if (resDraft) resDraft.addEventListener('click', function () {
      var dr = readJson('exam_draft', null);
      if (!dr || !Array.isArray(dr.questions)) return;
      startExamSession(dr.title, dr.minutes, dr.questions, {
        examId: dr.examId,
        examCode: dr.examCode || null,
        answers: dr.answers,
        flags: dr.flags,
        currentIdx: dr.currentIdx,
        remainingSec: dr.remainingSec
      });
    });
    var discDraft = document.getElementById('btn-discard-draft');
    if (discDraft) discDraft.addEventListener('click', function () { clearExamDraft(); render(); });
    main.querySelectorAll('[data-official-exam]').forEach(function (b) {
      b.addEventListener('click', function () {
        var oeId = b.getAttribute('data-official-exam');
        var oe = getAllExams90().find(function (x) { return x.id === oeId; });
        if (!oe) return;
        startExamSession(oe.number + ' · ' + oe.title, oe.minutes, oe.questions, { examId: oe.id });
      });
    });
    var b90 = document.getElementById('btn-start-full90');
    if (b90) b90.addEventListener('click', function () { var d = buildStandardExam('full90'); startExamSession(d.title, d.minutes, d.questions); });
    var bg1 = document.getElementById('btn-start-gk1');
    if (bg1) bg1.addEventListener('click', function () { var d = buildStandardExam('gk1'); startExamSession(d.title, d.minutes, d.questions); });
    var bh1 = document.getElementById('btn-start-hk1');
    if (bh1) bh1.addEventListener('click', function () { var d = buildStandardExam('hk1'); startExamSession(d.title, d.minutes, d.questions); });
    var bg2 = document.getElementById('btn-start-gk2');
    if (bg2) bg2.addEventListener('click', function () { var d = buildStandardExam('gk2'); startExamSession(d.title, d.minutes, d.questions); });
    var bh2 = document.getElementById('btn-start-hk2');
    if (bh2) bh2.addEventListener('click', function () { var d = buildStandardExam('hk2'); startExamSession(d.title, d.minutes, d.questions); });
    var aps = document.getElementById('auto-exam-preset');
    if (aps) aps.addEventListener('change', function () { state.autoExamPreset = aps.value; });
    var bAuto = document.getElementById('btn-auto-exam');
    if (bAuto) bAuto.addEventListener('click', function () {
      var ENG = global.MATH11_ENGINE;
      if (!ENG) return;
      var exm = ENG.composePreset(document.getElementById('auto-exam-preset').value);
      if (!exm.questions.length) { showToast('Chưa sinh được đề, hãy thử lại.'); return; }
      startExamSession(exm.title, exm.minutes, exm.questions, { examCode: exm.code });
    });
    var bAutoCode = document.getElementById('btn-auto-exam-code');
    if (bAutoCode) bAutoCode.addEventListener('click', function () {
      var ENG = global.MATH11_ENGINE;
      if (!ENG) return;
      var exm = ENG.composeFromCode(document.getElementById('auto-exam-code').value);
      if (!exm) { showToast('Mã đề không hợp lệ. Mã có dạng #T11-H8492A.'); return; }
      startExamSession(exm.title, exm.minutes, exm.questions, { examCode: exm.code });
    });
    var bc = document.getElementById('btn-start-custom');
    if (bc) bc.addEventListener('click', function () {
      var ENG = global.MATH11_ENGINE;
      var chs = Array.prototype.slice.call(main.querySelectorAll('[data-ce-ch]')).filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-ce-ch'); });
      if (chs.length === 0) { showToast('Hãy chọn ít nhất một chương.'); return; }
      var min = Number(document.getElementById('custom-exam-min').value) || 45;
      var nM = Number(document.getElementById('ce-mcq').value) || 0;
      var nT = Number(document.getElementById('ce-tf').value) || 0;
      var nS = Number(document.getElementById('ce-sa').value) || 0;
      var lv = document.getElementById('ce-lv').value;
      var src = document.getElementById('ce-src').value;
      var seedTxt = document.getElementById('ce-seed').value;
      if (ENG && src === 'gen') {
        var pc = seedTxt ? ENG.parseCode(seedTxt) : null;
        if (seedTxt && !pc) { showToast('Mã đề không hợp lệ. Mã có dạng #T11-Z8492A.'); return; }
        var cx = ENG.composeCustom({ chapters: chs, mcq: nM, tf: nT, sa: nS, lv: lv, minutes: min, seed: pc ? pc.seed : 0 });
        if (cx.questions.length === 0) { showToast('Hãy nhập số câu lớn hơn 0.'); return; }
        startExamSession(cx.title, min, cx.questions, { examCode: cx.code });
        return;
      }
      var pool = getAllQuestions().filter(function (q) { return chs.indexOf(q.chapterId) !== -1; });
      var gM = ENG ? Math.floor(nM / 2) : 0, gT = ENG ? Math.floor(nT / 2) : 0, gS = ENG ? Math.floor(nS / 2) : 0;
      var gx = ENG ? ENG.composeCustom({ chapters: chs, mcq: gM, tf: gT, sa: gS, lv: lv, minutes: min }).questions : [];
      function part(type, n, g) {
        return shuffle(pool.filter(function (q) { return q.type === type; })).slice(0, n - g)
          .concat(gx.filter(function (q) { return q.type === type; }));
      }
      var qs = part('mcq', nM, gM).concat(part('true_false', nT, gT)).concat(part('short_answer', nS, gS));
      if (qs.length === 0) { showToast('Không đủ câu hỏi trong chương đã chọn.'); return; }
      startExamSession('Đề tự tạo (' + qs.length + ' câu)', min, qs);
    });
    var esg = document.getElementById('btn-exam-sg');
    if (esg) esg.addEventListener('click', function () { navigate('home', 'study_guide'); });
    var ep = document.getElementById('btn-exam-prev');
    if (ep) ep.addEventListener('click', function () { state.examSession.currentIdx = Math.max(0, state.examSession.currentIdx - 1); saveExamDraft(); render(); });
    var en = document.getElementById('btn-exam-next');
    if (en) en.addEventListener('click', function () { state.examSession.currentIdx = Math.min(state.examSession.questions.length - 1, state.examSession.currentIdx + 1); saveExamDraft(); render(); });
    var fq = document.getElementById('btn-flag-q');
    if (fq) fq.addEventListener('click', function () {
      var curQ = state.examSession.questions[state.examSession.currentIdx];
      state.examSession.flags[curQ.id] = !state.examSession.flags[curQ.id];
      saveExamDraft();
      render();
    });
    main.querySelectorAll('[data-pal-idx]').forEach(function (b) {
      b.addEventListener('click', function () { state.examSession.currentIdx = Number(b.getAttribute('data-pal-idx')); saveExamDraft(); render(); });
    });
    var subEx = document.getElementById('btn-submit-exam');
    if (subEx) subEx.addEventListener('click', function () { if (global.confirm('Nộp bài và chấm điểm ngay?')) submitExam(); });
    var exitEx = document.getElementById('btn-exit-exam');
    if (exitEx) exitEx.addEventListener('click', function () { state.examSession = null; render(); });
    var prEx = document.getElementById('btn-print-exam');
    if (prEx && state.examSession && global.HUB11) prEx.addEventListener('click', function () {
      global.HUB11.printExamA4(state.examSession.title, state.examSession.questions, { minutes: state.examSession.minutes, examCode: state.examSession.examCode, includeKey: false });
    });
    var prExKey = document.getElementById('btn-print-exam-key');
    if (prExKey && state.examSession && global.HUB11) prExKey.addEventListener('click', function () {
      global.HUB11.printExamA4(state.examSession.title, state.examSession.questions, { minutes: state.examSession.minutes, examCode: state.examSession.examCode, includeKey: true });
    });
    main.querySelectorAll('[data-copy-code]').forEach(function (b) {
      b.addEventListener('click', function () {
        var code = b.getAttribute('data-copy-code');
        if (!code) return;
        function fallbackCopy() {
          try {
            var ta = document.createElement('textarea');
            ta.value = code;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (e) {}
          showToast('Đã sao chép mã đề ' + code);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () {
            showToast('Đã sao chép mã đề ' + code);
          }, fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    });

    // Formulas bindings
    var fSearch = document.getElementById('formula-search');
    if (fSearch) fSearch.addEventListener('input', function () {
      state.formulaQuery = fSearch.value;
      render();
      var el = document.getElementById('formula-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    main.querySelectorAll('[data-fm-ch]').forEach(function (b) {
      b.addEventListener('click', function () { state.formulaChapter = b.getAttribute('data-fm-ch'); render(); });
    });
    main.querySelectorAll('[data-star-fm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-star-fm');
        state.formulaStars[id] = !state.formulaStars[id];
        writeJson('formula_stars', state.formulaStars);
        render();
      });
    });
    var goFc = document.getElementById('btn-go-fc');
    if (goFc) goFc.addEventListener('click', function () { rebuildFcQueue(); navigate('home', 'flashcard'); });
    var fl2 = document.getElementById('btn-fc-lab2d');
    if (fl2) fl2.addEventListener('click', function () { state.learnSubTab = 'graph2d'; navigate('learn', null); });
    var fl3 = document.getElementById('btn-fc-lab3d');
    if (fl3) fl3.addEventListener('click', function () { state.learnSubTab = 'solid3d'; navigate('learn', null); });
    var fso = document.getElementById('btn-fc-staronly');
    if (fso) fso.addEventListener('click', function () { state.formulaOnlyStar = !state.formulaOnlyStar; render(); });

    // Flashcard bindings
    main.querySelectorAll('[data-fc-mode]').forEach(function (b) {
      b.addEventListener('click', function () { state.fcMode = b.getAttribute('data-fc-mode'); render(); });
    });
    var fcs = document.getElementById('fc-ch-sel');
    if (fcs) fcs.addEventListener('change', function () { state.fcChapter = fcs.value; rebuildFcQueue(); render(); });
    var fcf = document.getElementById('btn-fc-forgot-only');
    if (fcf) fcf.addEventListener('click', function () { state.fcFilter = state.fcFilter === 'forgotten' ? 'all' : 'forgotten'; rebuildFcQueue(); render(); });
    var fcsh = document.getElementById('btn-fc-shuffle');
    if (fcsh) fcsh.addEventListener('click', function () { state.fcQueue = shuffle(state.fcQueue); state.fcIndex = 0; state.fcFlipped = false; render(); });
    var cardEl = document.getElementById('fc-card-el');
    if (cardEl) cardEl.addEventListener('click', function () { state.fcFlipped = !state.fcFlipped; cardEl.classList.toggle('is-flipped', state.fcFlipped); renderMath(cardEl); });
    var markF = document.getElementById('btn-fc-mark-forgot');
    if (markF) markF.addEventListener('click', function () {
      var cur = state.fcQueue[state.fcIndex];
      if (!cur) return;
      state.fcStatus[cur.id] = 'forgot'; writeJson('fc_status', state.fcStatus); touchStreak();
      state.fcIndex = (state.fcIndex + 1) % state.fcQueue.length; state.fcFlipped = false; render();
    });
    var markK = document.getElementById('btn-fc-mark-known');
    if (markK) markK.addEventListener('click', function () {
      var cur = state.fcQueue[state.fcIndex];
      if (!cur) return;
      state.fcStatus[cur.id] = 'known'; writeJson('fc_status', state.fcStatus); touchStreak();
      state.fcIndex = (state.fcIndex + 1) % state.fcQueue.length; state.fcFlipped = false; render();
    });
    var rDyn = document.getElementById('btn-fc-regen');
    var nDyn = document.getElementById('btn-fc-nextdyn');
    if (rDyn) rDyn.addEventListener('click', function () {
      var engR = global.MATH11_ENGINE;
      var nextQ = engR && state.fcDynamicQ ? engR.reroll(state.fcDynamicQ) : null;
      state.fcDynamicQ = nextQ || generateParametricQuestion();
      state.fcDynamicAns = null;
      state.fcDynamicRes = null;
      render();
    });
    if (nDyn) nDyn.addEventListener('click', function () {
      var engN = global.MATH11_ENGINE;
      var fcTypesN = ['mcq', 'true_false', 'short_answer'];
      state.fcDynamicQ = (engN && engN.generate({ type: fcTypesN[randInt(0, 2)] })) || generateParametricQuestion();
      state.fcDynamicAns = null;
      state.fcDynamicRes = null;
      render();
    });

    // Sprint bindings
    main.querySelectorAll('[data-sp-ex]').forEach(function (b) { b.addEventListener('click', function () { state.sprintExam = b.getAttribute('data-sp-ex'); render(); }); });
    main.querySelectorAll('[data-sp-min]').forEach(function (b) { b.addEventListener('click', function () { state.sprintMinutes = Number(b.getAttribute('data-sp-min')); render(); }); });
    var gs = document.getElementById('btn-gen-sprint');
    if (gs) gs.addEventListener('click', function () { state.sprintPlan = generateSprintPlan(state.sprintExam, state.sprintMinutes); writeJson('sprint_plan', state.sprintPlan); render(); });
    main.querySelectorAll('[data-sp-chk]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        state.sprintPlan.completed[chk.getAttribute('data-sp-chk')] = chk.checked;
        writeJson('sprint_plan', state.sprintPlan);
        touchStreak();
        render();
      });
    });
    main.querySelectorAll('[data-sp-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-sp-go');
        if (t === 'flashcard') { rebuildFcQueue(); navigate('home', 'flashcard'); }
        else navigate(t, null);
      });
    });

    // Diagnostic bindings
    main.querySelectorAll('[data-dg-opt]').forEach(function (b) {
      b.addEventListener('click', function () {
        var items = global.MATH11_DIAGNOSTIC || [];
        state.diagAnswers[items[state.diagIdx].id] = Number(b.getAttribute('data-dg-opt'));
        if (state.diagIdx < items.length - 1) state.diagIdx++;
        else { state.diagDone = true; writeJson('diag_result', state.diagAnswers); touchStreak(); }
        render();
      });
    });
    var dgPrev = document.getElementById('btn-dg-prev');
    if (dgPrev) dgPrev.addEventListener('click', function () { state.diagIdx = Math.max(0, state.diagIdx - 1); render(); });
    var dgIdk = document.getElementById('btn-dg-idk');
    if (dgIdk) dgIdk.addEventListener('click', function () {
      var items = global.MATH11_DIAGNOSTIC || [];
      state.diagAnswers[items[state.diagIdx].id] = -1;
      if (state.diagIdx < items.length - 1) state.diagIdx++;
      else { state.diagDone = true; writeJson('diag_result', state.diagAnswers); }
      render();
    });
    var dgL = document.getElementById('btn-diag-learn');
    if (dgL) dgL.addEventListener('click', function () { state.learnSubTab = 'lessons'; state.learnChapter = 'all'; state.learnQuery = ''; navigate('learn', null); });
    var dgR = document.getElementById('btn-diag-retry');
    if (dgR) dgR.addEventListener('click', function () { state.diagIdx = 0; state.diagAnswers = {}; state.diagDone = false; render(); });

    // Study Guide bindings
    var sgDemo = document.getElementById('sg-btn-demo');
    if (sgDemo) sgDemo.addEventListener('click', function () {
      var url = createDemoMathSheetDataUrl();
      if (!url) return;
      var deck = {
        id: 'sg_' + Date.now(), title: 'Đề cương mẫu · Toán 11 (Ch.I & II)',
        pages: [{
          dataUrl: url, note: 'Nhớ: 180° = π rad, log_2(8) = 3.',
          items: [
            { id: 'sgi_1', label: 'Câu 1', kind: 'mc', userAnswer: '', answerKey: 'B' },
            { id: 'sgi_2', label: 'Câu 2', kind: 'mc', userAnswer: '', answerKey: 'A' },
            { id: 'sgi_3', label: 'Câu 3', kind: 'mc', userAnswer: '', answerKey: 'C' },
            { id: 'sgi_4', label: 'Câu 4', kind: 'mc', userAnswer: '', answerKey: 'D' }
          ]
        }]
      };
      state.sgDecks.unshift(deck); saveStudyDecks();
      state.sgActiveDeckId = deck.id; state.sgPageIdx = 0; state.sgShowGraded = false; state.sgRevealed = {};
      render();
    });
    var sgPaste = document.getElementById('sg-btn-paste');
    if (sgPaste) sgPaste.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.read) {
        navigator.clipboard.read().then(function (clipItems) {
          var blobs = [];
          var tasks = clipItems.map(function (ci) {
            var imgType = ci.types.find(function (t) { return t.indexOf('image/') === 0; });
            if (imgType) return ci.getType(imgType).then(function (b) { blobs.push(b); });
            return Promise.resolve();
          });
          return Promise.all(tasks).then(function () { return blobs; });
        }).then(function (blobs) {
          if (blobs.length === 0) { showToast('Chưa thấy ảnh trong bộ nhớ tạm — nhấn Ctrl+V để dán nhé.'); return; }
          Promise.all(blobs.map(compressImageFile)).then(function (urls) {
            state.sgStaged = state.sgStaged.concat(urls.filter(Boolean));
            showToast('Đã dán ' + urls.length + ' ảnh đề cương!');
            render();
          });
        }).catch(function () {
          showToast('Trình duyệt chưa cấp quyền clipboard — hãy nhấn Ctrl+V hoặc Chọn ảnh.');
        });
      } else {
        showToast('Nhấn Ctrl+V để dán ảnh chụp màn hình đề cương nhé.');
      }
    });
    ['sg-file-upload', 'sg-file-cam'].forEach(function (id) {
      var inp = document.getElementById(id);
      if (inp) inp.addEventListener('change', function () {
        var files = Array.prototype.slice.call(inp.files || []);
        inp.value = '';
        Promise.all(files.map(compressImageFile)).then(function (urls) {
          state.sgStaged = state.sgStaged.concat(urls.filter(Boolean));
          render();
        });
      });
    });
    var sgDt = document.getElementById('sg-draft-title');
    if (sgDt) sgDt.addEventListener('input', function () { state.sgDraftTitle = sgDt.value; });
    var sgSave = document.getElementById('sg-btn-save-deck');
    if (sgSave) sgSave.addEventListener('click', function () {
      var deck = {
        id: 'sg_' + Date.now(),
        title: (state.sgDraftTitle || '').trim() || ('Đề cương Toán 11 (' + new Date().toLocaleDateString('vi-VN') + ')'),
        pages: state.sgStaged.map(function (u) { return { dataUrl: u, note: '', items: [] }; })
      };
      state.sgDecks.unshift(deck); saveStudyDecks();
      state.sgStaged = []; state.sgDraftTitle = ''; state.sgActiveDeckId = deck.id; state.sgPageIdx = 0;
      render();
    });
    main.querySelectorAll('[data-sg-open]').forEach(function (b) {
      b.addEventListener('click', function () { state.sgActiveDeckId = b.getAttribute('data-sg-open'); state.sgPageIdx = 0; state.sgShowGraded = false; state.sgRevealed = {}; render(); });
    });
    main.querySelectorAll('[data-sg-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!global.confirm('Xóa bộ đề cương này?')) return;
        state.sgDecks = state.sgDecks.filter(function (d) { return d.id !== b.getAttribute('data-sg-del'); });
        saveStudyDecks(); render();
      });
    });
      var sgBack = document.getElementById('sg-back-list');
      if (sgBack) sgBack.addEventListener('click', function () { state.sgActiveDeckId = null; render(); });
      var activeDeck = state.sgDecks.find(function (d) { return d.id === state.sgActiveDeckId; });
      if (activeDeck) {
        var curPage = activeDeck.pages[state.sgPageIdx] || activeDeck.pages[0];
        var sgAddPg = document.getElementById('sg-add-page');
        if (sgAddPg) sgAddPg.addEventListener('change', function () {
          var files = Array.prototype.slice.call(sgAddPg.files || []);
          sgAddPg.value = '';
          Promise.all(files.map(compressImageFile)).then(function (urls) {
            urls.filter(Boolean).forEach(function (u) {
              activeDeck.pages.push({ dataUrl: u, note: '', items: [] });
            });
            saveStudyDecks();
            state.sgPageIdx = activeDeck.pages.length - 1;
            showToast('Đã thêm ' + urls.filter(Boolean).length + ' trang ảnh!');
            render();
          });
        });
        var sgMaster = document.getElementById('sg-mark-mastered');
        if (sgMaster) sgMaster.addEventListener('click', function () {
          curPage.mastered = !curPage.mastered;
          saveStudyDecks();
          render();
        });
        var sgTkVis = document.getElementById('sg-toggle-key-vis');
        if (sgTkVis) sgTkVis.addEventListener('click', function () {
          var inp = document.getElementById('sg-key-input');
          var keep = inp ? inp.value : '';
          state.sgShowKeyText = !state.sgShowKeyText;
          render();
          var inp2 = document.getElementById('sg-key-input');
          if (inp2) inp2.value = keep;
        });
      var sgp = document.getElementById('sg-pg-prev'); if (sgp) sgp.addEventListener('click', function () { state.sgPageIdx = Math.max(0, state.sgPageIdx - 1); state.sgShowGraded = false; render(); });
      var sgn = document.getElementById('sg-pg-next'); if (sgn) sgn.addEventListener('click', function () { state.sgPageIdx = Math.min(activeDeck.pages.length - 1, state.sgPageIdx + 1); state.sgShowGraded = false; render(); });
      var sgz = document.getElementById('sg-zoom-btn'); if (sgz) sgz.addEventListener('click', function () { state.sgZoom = state.sgZoom === 100 ? 150 : state.sgZoom === 150 ? 200 : 100; render(); });
      main.querySelectorAll('[data-sg-tab]').forEach(function (b) { b.addEventListener('click', function () { state.sgSubTab = b.getAttribute('data-sg-tab'); render(); }); });
      var sgNote = document.getElementById('sg-note-box');
      if (sgNote) sgNote.addEventListener('input', function () { curPage.note = sgNote.value; saveStudyDecks(); });
      main.querySelectorAll('[data-sg-add]').forEach(function (b) {
        b.addEventListener('click', function () {
          var parts = b.getAttribute('data-sg-add').split(':');
          var kind = parts[0], cnt = Number(parts[1]);
          for (var i = 0; i < cnt; i++) curPage.items.push({ id: 'sgi_' + Date.now() + '_' + i, label: 'Câu ' + (curPage.items.length + 1), kind: kind, userAnswer: kind === 'tf' ? '____' : '' });
          saveStudyDecks(); render();
        });
      });
      var sgTk = document.getElementById('sg-toggle-key'); if (sgTk) sgTk.addEventListener('click', function () { state.sgKeyOpen = !state.sgKeyOpen; render(); });
      var sgSk = document.getElementById('sg-save-key'); if (sgSk) sgSk.addEventListener('click', function () {
        var parsed = parseQuickKey(document.getElementById('sg-key-input').value);
        var keys = Object.keys(parsed);
        if (keys.length === 0) { showToast('Chưa đọc được đáp án. Thử gõ: 1A 2B 3C hoặc ABC.'); return; }
        keys.forEach(function (k) {
          var idx = Number(k) - 1;
          while (curPage.items.length <= idx) curPage.items.push({ id: 'sgi_' + Date.now() + '_' + curPage.items.length, label: 'Câu ' + (curPage.items.length + 1), kind: 'mc', userAnswer: '' });
          curPage.items[idx].answerKey = parsed[k];
        });
        saveStudyDecks(); state.sgKeyOpen = false; state.sgShowGraded = false; showToast('Đã khóa ẩn ' + keys.length + ' đáp án.'); render();
      });
      var sgGr = document.getElementById('sg-btn-grade'); if (sgGr) sgGr.addEventListener('click', function () { state.sgShowGraded = !state.sgShowGraded; if (!state.sgShowGraded) state.sgRevealed = {}; render(); });
      var sgOw = document.getElementById('sg-only-wrong'); if (sgOw) sgOw.addEventListener('click', function () { state.sgOnlyWrong = !state.sgOnlyWrong; render(); });
      main.querySelectorAll('[data-sg-rev]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-sg-rev'); state.sgRevealed[id] = !state.sgRevealed[id]; render(); }); });
      main.querySelectorAll('[data-sg-rm]').forEach(function (b) { b.addEventListener('click', function () { curPage.items = curPage.items.filter(function (x) { return x.id !== b.getAttribute('data-sg-rm'); }); saveStudyDecks(); render(); }); });
      main.querySelectorAll('[data-sg-mc]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-sg-mc').split(':'); var it = curPage.items.find(function (x) { return x.id === p[0]; }); if (it) { it.userAnswer = it.userAnswer === p[1] ? '' : p[1]; saveStudyDecks(); render(); } }); });
      main.querySelectorAll('[data-sg-tf]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-sg-tf').split(':'); var it = curPage.items.find(function (x) { return x.id === p[0]; }); if (it) { var arr = (it.userAnswer || '____').padEnd(4, '_').slice(0, 4).split(''); var si = Number(p[1]); arr[si] = arr[si] === 'Đ' ? 'S' : arr[si] === 'S' ? '_' : 'Đ'; it.userAnswer = arr.join(''); saveStudyDecks(); render(); } }); });
      main.querySelectorAll('[data-sg-txt]').forEach(function (inp) { inp.addEventListener('input', function () { var it = curPage.items.find(function (x) { return x.id === inp.getAttribute('data-sg-txt'); }); if (it) { it.userAnswer = inp.value; saveStudyDecks(); } }); });
    }

    // Profile bindings
    var pm = document.getElementById('btn-prof-mistakes');
    if (pm) pm.addEventListener('click', function () { state.practiceMode = 'mistakes'; navigate('practice', null); });
    if (global.HUB11 && state.tab === 'profile') global.HUB11.bindPomodoro(main, showToast);
    var exHub = document.getElementById('btn-export-hub-json');
    if (exHub && global.HUB11) exHub.addEventListener('click', function () {
      var blob = new Blob([global.HUB11.exportEcosystemJson()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'lop11-backup-4mon-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('Đã xuất file backup JSON cho cả 4 môn.');
    });
    var exJ = document.getElementById('btn-export-json');
    if (exJ) exJ.addEventListener('click', function () {
      var dump = {};
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(STORAGE_PREFIX) === 0) dump[k] = localStorage.getItem(k);
      }
      var blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'toan11-kntt-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    var imJ = document.getElementById('input-import-json');
    if (imJ) imJ.addEventListener('change', function () {
      var f = imJ.files && imJ.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var obj = JSON.parse(String(reader.result));
          Object.keys(obj).forEach(function (k) {
            if (k.indexOf(STORAGE_PREFIX) === 0) localStorage.setItem(k, obj[k]);
          });
          showToast('Đã khôi phục dữ liệu Toán 11! Đang tải lại...');
          setTimeout(function () { location.reload(); }, 600);
        } catch (e) { showToast('Tệp JSON không hợp lệ.'); }
      };
      reader.readAsText(f);
    });
    var rst = document.getElementById('btn-reset-all');
    if (rst) rst.addEventListener('click', function () {
      if (!global.confirm('Xóa toàn bộ tiến độ học Toán 11 trên thiết bị này? (Không ảnh hưởng Vật Lí/Anh/Hóa)')) return;
      var toDel = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(STORAGE_PREFIX) === 0) toDel.push(k);
      }
      toDel.forEach(function (k) { localStorage.removeItem(k); });
      location.reload();
    });
  }

  /* =========================================================
     Init Header Controls, Keyboard Shortcuts, Paste & Boot
     ========================================================= */
  function init() {
    loadStudyDecks();
    applyThemeIcon();
    renderFontGrid();
    renderNav();
    setupScratchpad();

    // Subject Switcher Dropdown
    var swBtn = document.getElementById('subject-switcher-btn');
    var swDrop = document.getElementById('subject-dropdown');
    swBtn.addEventListener('click', function () {
      var open = swDrop.classList.toggle('hidden') === false;
      swBtn.setAttribute('aria-expanded', String(open));
      document.getElementById('font-popover').classList.add('hidden');
    });
    document.getElementById('switch-to-math').addEventListener('click', function () {
      swDrop.classList.add('hidden'); swBtn.setAttribute('aria-expanded', 'false');
    });
    swDrop.querySelectorAll('[data-subject-link]').forEach(function (a) {
      a.addEventListener('click', function () {
        try { localStorage.setItem(LAST_SUBJECT_KEY, a.getAttribute('data-subject-link')); } catch (e) {}
      });
    });

    // Font popover
    var fBtn = document.getElementById('btn-font-menu');
    var fPop = document.getElementById('font-popover');
    fBtn.addEventListener('click', function () {
      var open = fPop.classList.toggle('hidden') === false;
      fBtn.setAttribute('aria-expanded', String(open));
      swDrop.classList.add('hidden');
    });
    document.getElementById('btn-font-dec').addEventListener('click', function () {
      var cur = getCurrentFontScale();
      var idx = FONT_OPTIONS.findIndex(function (o) { return Math.abs(o.value - cur) < 0.01; });
      if (idx > 0) setFontScale(FONT_OPTIONS[idx - 1].value);
    });
    document.getElementById('btn-font-inc').addEventListener('click', function () {
      var cur = getCurrentFontScale();
      var idx = FONT_OPTIONS.findIndex(function (o) { return Math.abs(o.value - cur) < 0.01; });
      if (idx >= 0 && idx < FONT_OPTIONS.length - 1) setFontScale(FONT_OPTIONS[idx + 1].value);
    });

    // Theme & Casio modal
    document.getElementById('btn-theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('btn-open-casio').addEventListener('click', openCasioModal);
    document.getElementById('btn-close-casio').addEventListener('click', closeCasioModal);
    document.getElementById('casio-modal').addEventListener('click', function (e) {
      if (e.target.id === 'casio-modal') closeCasioModal();
    });
    var cFab = document.getElementById('casio-fab');
    var cFloat = document.getElementById('casio-float');
    var cFloatBody = document.getElementById('casio-float-body');
    var cFloatHandle = document.getElementById('casio-float-handle');
    if (cFab && cFloat && cFloatBody) {
      cFab.addEventListener('click', function () {
        if (cFloat.classList.contains('hidden')) {
          cFloat.classList.remove('hidden');
          if (global.MATH11_CASIO) global.MATH11_CASIO.render(cFloatBody, casioCallbacks());
        } else {
          cFloat.classList.add('hidden');
        }
      });
    }
    var cFloatExp = document.getElementById('casio-float-expand');
    if (cFloatExp) cFloatExp.addEventListener('click', openCasioModal);
    var cFloatCls = document.getElementById('casio-float-close');
    if (cFloatCls && cFloat) cFloatCls.addEventListener('click', function () { cFloat.classList.add('hidden'); });
    if (cFloat && cFloatHandle && global.MATH11_CASIO) {
      global.MATH11_CASIO.setupFloatingDrag(cFloat, cFloatHandle);
    }

    // Close dropdowns on outside click
    document.addEventListener('click', function (e) {
      if (!document.getElementById('subject-switcher-wrap').contains(e.target)) {
        swDrop.classList.add('hidden'); swBtn.setAttribute('aria-expanded', 'false');
      }
      if (!document.getElementById('header-actions').contains(e.target)) {
        fPop.classList.add('hidden'); fBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Keyboard shortcuts (Flashcards Space/Arrows + Escape)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeCasioModal();
        swDrop.classList.add('hidden');
        fPop.classList.add('hidden');
        document.getElementById('scratchpad-overlay').classList.add('hidden');
      }
      if (state.subView === 'flashcard' && state.fcMode === 'cards' && document.activeElement.tagName !== 'INPUT') {
        if (e.key === ' ') {
          e.preventDefault();
          state.fcFlipped = !state.fcFlipped;
          var cEl = document.getElementById('fc-card-el');
          if (cEl) { cEl.classList.toggle('is-flipped', state.fcFlipped); renderMath(cEl); }
        } else if (e.key === 'ArrowRight' && state.fcQueue.length > 0) {
          state.fcIndex = (state.fcIndex + 1) % state.fcQueue.length; state.fcFlipped = false; render();
        } else if (e.key === 'ArrowLeft' && state.fcQueue.length > 0) {
          state.fcIndex = (state.fcIndex - 1 + state.fcQueue.length) % state.fcQueue.length; state.fcFlipped = false; render();
        }
      }
    });

    // Ctrl+V paste image in Study Guide view
    window.addEventListener('paste', function (e) {
      if (state.subView !== 'study_guide') return;
      var items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      var imgs = [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image/') === 0) {
          var f = items[i].getAsFile();
          if (f) imgs.push(f);
        }
      }
      if (imgs.length > 0) {
        e.preventDefault();
        Promise.all(imgs.map(compressImageFile)).then(function (urls) {
          state.sgStaged = state.sgStaged.concat(urls.filter(Boolean));
          showToast('Đã dán ' + urls.length + ' ảnh đề cương!');
          render();
        });
      }
    });

    // Render again once deferred KaTeX script finishes loading
    window.addEventListener('load', function () {
      var m = document.getElementById('app-main');
      renderMath(m);
    });

    // Handle hash shortcuts if linked externally
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);

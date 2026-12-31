/*
 * Hóa Học 11 · Kết nối tri thức (IUPAC) — Trạm Hóa Cụ Đa Năng
 * 5 tab: BTH | Tính M & k | Cân bằng | IR/MS & pH | Casio (dùng lại MATH11_CASIO).
 * Xuất ra global.CHEM11_TOOLS.
 */
(function (global) {
  'use strict';

  var ELEMENTS = [
    { z: 1, s: 'H', name: 'Hydrogen', m: 1, cfg: '1s1', en: 2.20, ox: '-1, +1', note: 'Khí nhẹ nhất, ít tan trong nước.' },
    { z: 2, s: 'He', name: 'Helium', m: 4, cfg: '1s2', en: 0, ox: '0', note: 'Khí hiếm.' },
    { z: 3, s: 'Li', name: 'Lithium', m: 7, cfg: '[He]2s1', en: 0.98, ox: '+1', note: 'Kim loại kiềm nhẹ nhất.' },
    { z: 4, s: 'Be', name: 'Beryllium', m: 9, cfg: '[He]2s2', en: 1.57, ox: '+2', note: 'Kim loại kiềm thổ.' },
    { z: 5, s: 'B', name: 'Boron', m: 11, cfg: '[He]2s2 2p1', en: 2.04, ox: '+3', note: 'Á kim.' },
    { z: 6, s: 'C', name: 'Carbon', m: 12, cfg: '[He]2s2 2p2', en: 2.55, ox: '-4, +2, +4', note: 'Nền tảng hợp chất hữu cơ.' },
    { z: 7, s: 'N', name: 'Nitrogen', m: 14, cfg: '[He]2s2 2p3', en: 3.04, ox: '-3, +1..+5', note: 'N2 có liên kết ba rất bền.' },
    { z: 8, s: 'O', name: 'Oxygen', m: 16, cfg: '[He]2s2 2p4', en: 3.44, ox: '-2 (-1)', note: 'Chất oxi hóa mạnh phổ biến.' },
    { z: 9, s: 'F', name: 'Fluorine', m: 19, cfg: '[He]2s2 2p5', en: 3.98, ox: '-1', note: 'Độ âm điện lớn nhất.' },
    { z: 10, s: 'Ne', name: 'Neon', m: 20, cfg: '[He]2s2 2p6', en: 0, ox: '0', note: 'Khí hiếm.' },
    { z: 11, s: 'Na', name: 'Sodium', m: 23, cfg: '[Ne]3s1', en: 0.93, ox: '+1', note: 'Phản ứng mãnh liệt với H2O, alcohol.' },
    { z: 12, s: 'Mg', name: 'Magnesium', m: 24, cfg: '[Ne]3s2', en: 1.31, ox: '+2', note: 'Mg(OH)2 kết tủa trắng.' },
    { z: 13, s: 'Al', name: 'Aluminium', m: 27, cfg: '[Ne]3s2 3p1', en: 1.61, ox: '+3', note: 'Thụ động trong HNO3/H2SO4 đặc nguội.' },
    { z: 14, s: 'Si', name: 'Silicon', m: 28, cfg: '[Ne]3s2 3p2', en: 1.90, ox: '-4, +4', note: 'Vật liệu bán dẫn.' },
    { z: 15, s: 'P', name: 'Phosphorus', m: 31, cfg: '[Ne]3s2 3p3', en: 2.19, ox: '-3, +3, +5', note: 'P2O5 hút ẩm làm khô SO2.' },
    { z: 16, s: 'S', name: 'Sulfur', m: 32, cfg: '[Ne]3s2 3p4', en: 2.58, ox: '-2, +4, +6', note: 'S8 rắn vàng, tan trong CS2.' },
    { z: 17, s: 'Cl', name: 'Chlorine', m: 35.5, cfg: '[Ne]3s2 3p5', en: 3.16, ox: '-1, +1..+7', note: 'AgCl kết tủa trắng.' },
    { z: 18, s: 'Ar', name: 'Argon', m: 40, cfg: '[Ne]3s2 3p6', en: 0, ox: '0', note: 'Khí hiếm.' },
    { z: 19, s: 'K', name: 'Potassium', m: 39, cfg: '[Ar]4s1', en: 0.82, ox: '+1', note: 'KMnO4 oxi hóa mạnh.' },
    { z: 20, s: 'Ca', name: 'Calcium', m: 40, cfg: '[Ar]4s2', en: 1.00, ox: '+2', note: 'CaCO3 trắng, CaSO4.2H2O thạch cao sống.' },
    { z: 24, s: 'Cr', name: 'Chromium', m: 52, cfg: '[Ar]3d5 4s1', en: 1.66, ox: '+2, +3, +6', note: 'Thụ động trong HNO3/H2SO4 đặc nguội.' },
    { z: 25, s: 'Mn', name: 'Manganese', m: 55, cfg: '[Ar]3d5 4s2', en: 1.55, ox: '+2, +4, +7', note: 'MnO2 kết tủa nâu đen.' },
    { z: 26, s: 'Fe', name: 'Iron', m: 56, cfg: '[Ar]3d6 4s2', en: 1.83, ox: '+2, +3', note: 'Thụ động trong HNO3/H2SO4 đặc nguội.' },
    { z: 29, s: 'Cu', name: 'Copper', m: 64, cfg: '[Ar]3d10 4s1', en: 1.90, ox: '+1, +2', note: 'Cu(OH)2 xanh lam; Cu2O đỏ gạch.' },
    { z: 30, s: 'Zn', name: 'Zinc', m: 65, cfg: '[Ar]3d10 4s2', en: 1.65, ox: '+2', note: 'Oxide/hydroxide lưỡng tính.' },
    { z: 35, s: 'Br', name: 'Bromine', m: 80, cfg: '[Ar]3d10 4s2 4p5', en: 2.96, ox: '-1, +1..+5', note: 'AgBr vàng nhạt; nước Br2 nâu đỏ.' },
    { z: 47, s: 'Ag', name: 'Silver', m: 108, cfg: '[Kr]4d10 5s1', en: 1.93, ox: '+1', note: 'AgI vàng đậm; tráng bạc Tollens.' },
    { z: 53, s: 'I', name: 'Iodine', m: 127, cfg: '[Kr]4d10 5s2 5p5', en: 2.66, ox: '-1, +1..+7', note: 'CHI3 kết tủa vàng (iodoform).' },
    { z: 56, s: 'Ba', name: 'Barium', m: 137, cfg: '[Xe]6s2', en: 0.89, ox: '+2', note: 'BaSO4 kết tủa trắng không tan.' },
    { z: 78, s: 'Pt', name: 'Platinum', m: 195, cfg: '[Xe]4f14 5d9 6s1', en: 2.28, ox: '+2, +4', note: 'Không tan trong HNO3/H2SO4 đặc.' },
    { z: 79, s: 'Au', name: 'Gold', m: 197, cfg: '[Xe]4f14 5d10 6s1', en: 2.54, ox: '+1, +3', note: 'Không tan trong HNO3/H2SO4 đặc.' }
  ];

  var MASS = {};
  ELEMENTS.forEach(function (el) { MASS[el.s] = el.m; });

  var IR_BANDS = [
    { lo: 3200, hi: 3600, group: '−OH (alcohol / phenol)', shape: 'Rộng, mạnh', note: 'Liên kết O−H tạo liên kết hydrogen.' },
    { lo: 2500, hi: 3300, group: '−OH (carboxylic acid)', shape: 'Rất rộng', note: 'Đặc trưng đi kèm peak C=O quanh 1710 cm⁻¹.' },
    { lo: 3300, hi: 3500, group: '−NH₂ / −NH− (amine, amide)', shape: 'Trung bình', note: 'Amine bậc 1 thường có 2 peak gần nhau.' },
    { lo: 2700, hi: 2850, group: 'C−H (nhóm −CHO)', shape: '2 peak yếu', note: 'Đi kèm peak C=O ở 1700–1740 cm⁻¹.' },
    { lo: 2100, hi: 2260, group: 'C≡C hoặc C≡N', shape: 'Nhọn, yếu–TB', note: 'Alkyne / nitrile.' },
    { lo: 1680, hi: 1750, group: 'C=O (aldehyde, ketone, acid, ester)', shape: 'Rất mạnh, nhọn', note: 'Peak dễ nhận diện nhất trên phổ IR.' },
    { lo: 1600, hi: 1680, group: 'C=C (alkene)', shape: 'Trung bình', note: 'Alkene liên hợp dịch chuyển về số sóng thấp hơn.' },
    { lo: 1450, hi: 1600, group: 'C=C (vòng thơm arene)', shape: '2–3 peak nhọn', note: 'Đặc trưng nhân benzene.' },
    { lo: 1000, hi: 1300, group: 'C−O (alcohol, ether, ester)', shape: 'Mạnh', note: 'Vùng vân tay phụ trợ nhận biết nhóm chứa O.' }
  ];

  // Recursive formula parser supporting nested () / [] and hydrates with '.' or '·'
  function parsePart(str) {
    var i = 0, len = str.length, stack = [{}];
    function add(map, el, n) { map[el] = (map[el] || 0) + n; }
    while (i < len) {
      var ch = str.charAt(i);
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '(' || ch === '[') { stack.push({}); i++; continue; }
      if (ch === ')' || ch === ']') {
        if (stack.length < 2) throw new Error('Ngoặc không khớp.');
        i++;
        var ns = '';
        while (i < len && /[0-9]/.test(str.charAt(i))) { ns += str.charAt(i); i++; }
        var mult = ns ? parseInt(ns, 10) : 1;
        var grp = stack.pop();
        var top = stack[stack.length - 1];
        Object.keys(grp).forEach(function (k) { add(top, k, grp[k] * mult); });
        continue;
      }
      if (/[A-Z]/.test(ch)) {
        var sym = ch; i++;
        while (i < len && /[a-z]/.test(str.charAt(i))) { sym += str.charAt(i); i++; }
        var cs = '';
        while (i < len && /[0-9]/.test(str.charAt(i))) { cs += str.charAt(i); i++; }
        var cnt = cs ? parseInt(cs, 10) : 1;
        add(stack[stack.length - 1], sym, cnt);
        continue;
      }
      throw new Error('Ký tự không hợp lệ: ' + ch);
    }
    if (stack.length !== 1) throw new Error('Thiếu dấu đóng ngoặc.');
    return stack[0];
  }

  function parseFormula(raw) {
    var s = String(raw || '').trim().replace(/\u00b7|\*/g, '.');
    if (!s) throw new Error('Nhập công thức hóa học.');
    var parts = s.split('.'), total = {};
    for (var p = 0; p < parts.length; p++) {
      var seg = parts[p].trim();
      if (!seg) continue;
      var m = seg.match(/^(\d+)(.*)$/);
      var mult = m ? parseInt(m[1], 10) : 1;
      var body = m ? m[2] : seg;
      var map = parsePart(body);
      Object.keys(map).forEach(function (el) {
        total[el] = (total[el] || 0) + map[el] * mult;
      });
    }
    return total;
  }

  function analyzeFormula(raw) {
    var counts;
    try { counts = parseFormula(raw); } catch (e) { return { ok: false, message: e.message }; }
    var els = Object.keys(counts);
    if (!els.length) return { ok: false, message: 'Không tìm thấy nguyên tố.' };
    var M = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!MASS[el]) return { ok: false, message: 'Chưa hỗ trợ nguyên tố "' + el + '".' };
      M += MASS[el] * counts[el];
    }
    var percents = els.map(function (el) {
      return { el: el, count: counts[el], mass: MASS[el] * counts[el], pct: ((MASS[el] * counts[el]) / M) * 100 };
    });
    var k = null;
    if (counts.C) {
      var H = counts.H || 0, N = counts.N || 0;
      var X = (counts.F || 0) + (counts.Cl || 0) + (counts.Br || 0) + (counts.I || 0);
      k = (2 * counts.C + 2 + N - H - X) / 2;
    }
    return { ok: true, formula: raw.trim(), M: Math.round(M * 1000) / 1000, counts: counts, percents: percents, k: k };
  }

  // Exact BigInt rational arithmetic for chemical equation balancer
  function bgAbs(a) { return a < 0n ? -a : a; }
  function bgGcd(a, b) {
    a = bgAbs(a); b = bgAbs(b);
    while (b !== 0n) { var t = a % b; a = b; b = t; }
    return a || 1n;
  }
  function rMake(n, d) {
    if (d === 0n) return { n: 0n, d: 1n };
    if (d < 0n) { n = -n; d = -d; }
    var g = bgGcd(n, d);
    return { n: n / g, d: d / g };
  }
  function rAdd(a, b) { return rMake(a.n * b.d + b.n * a.d, a.d * b.d); }
  function rSub(a, b) { return rMake(a.n * b.d - b.n * a.d, a.d * b.d); }
  function rMul(a, b) { return rMake(a.n * b.n, a.d * b.d); }
  function rDiv(a, b) { return rMake(a.n * b.d, a.d * b.n); }
  function rNeg(a) { return { n: -a.n, d: a.d }; }
  function bgLcm(a, b) { return (bgAbs(a) / bgGcd(a, b)) * bgAbs(b); }

  function balanceEquation(raw) {
    var s = String(raw || '').trim();
    var parts = s.split(/->|=>|\u2192|\u21cc|=/);
    if (parts.length !== 2) return { ok: false, message: 'Dùng dấu "->" hoặc "=" giữa chất tham gia và sản phẩm.' };
    var lhsRaw = parts[0].split('+').map(function (x) { return x.trim(); }).filter(Boolean);
    var rhsRaw = parts[1].split('+').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!lhsRaw.length || !rhsRaw.length) return { ok: false, message: 'Thiếu chất tham gia hoặc sản phẩm.' };

    var species = [], elSet = {};
    try {
      lhsRaw.forEach(function (sp) {
        var clean = sp.replace(/^\d+/, '').trim();
        var map = parseFormula(clean);
        species.push({ raw: clean, map: map, side: 1 });
        Object.keys(map).forEach(function (e) { elSet[e] = 1; });
      });
      rhsRaw.forEach(function (sp) {
        var clean = sp.replace(/^\d+/, '').trim();
        var map = parseFormula(clean);
        species.push({ raw: clean, map: map, side: -1 });
        Object.keys(map).forEach(function (e) { elSet[e] = 1; });
      });
    } catch (e) {
      return { ok: false, message: e.message };
    }

    var els = Object.keys(elSet), m = els.length, n = species.length;
    var mat = els.map(function (el) {
      return species.map(function (sp) {
        return rMake(BigInt((sp.map[el] || 0) * sp.side), 1n);
      });
    });

    // RREF
    var pivotCols = [], row = 0;
    for (var col = 0; col < n && row < m; col++) {
      var piv = -1;
      for (var r = row; r < m; r++) if (mat[r][col].n !== 0n) { piv = r; break; }
      if (piv === -1) continue;
      var tmp = mat[row]; mat[row] = mat[piv]; mat[piv] = tmp;
      var pv = mat[row][col];
      for (var c = col; c < n; c++) mat[row][c] = rDiv(mat[row][c], pv);
      for (var r2 = 0; r2 < m; r2++) {
        if (r2 !== row && mat[r2][col].n !== 0n) {
          var f = mat[r2][col];
          for (var c2 = col; c2 < n; c2++) mat[r2][c2] = rSub(mat[r2][c2], rMul(f, mat[row][c2]));
        }
      }
      pivotCols.push(col);
      row++;
    }

    var freeCols = [];
    for (var c3 = 0; c3 < n; c3++) if (pivotCols.indexOf(c3) === -1) freeCols.push(c3);
    if (freeCols.length === 0) return { ok: false, message: 'Phương trình không có nghiệm hệ số dương.' };

    // Choose last free variable = 1 (if multiple, sum free basis)
    var sol = [];
    for (var k = 0; k < n; k++) sol.push(rMake(0n, 1n));
    freeCols.forEach(function (fc) { sol[fc] = rMake(1n, 1n); });
    for (var pr = pivotCols.length - 1; pr >= 0; pr--) {
      var pc = pivotCols[pr];
      var val = rMake(0n, 1n);
      for (var c4 = pc + 1; c4 < n; c4++) {
        if (mat[pr][c4].n !== 0n && sol[c4].n !== 0n) val = rSub(val, rMul(mat[pr][c4], sol[c4]));
      }
      sol[pc] = val;
    }

    var lcm = 1n;
    sol.forEach(function (x) { lcm = bgLcm(lcm, x.d); });
    var ints = sol.map(function (x) { return (x.n * (lcm / x.d)); });
    if (ints.every(function (v) { return v < 0n; })) ints = ints.map(function (v) { return -v; });
    if (ints.some(function (v) { return v <= 0n; })) return { ok: false, message: 'Không tìm được bộ hệ số dương — kiểm tra lại chất phản ứng/sản phẩm.' };
    var g = ints.reduce(function (a, b) { return bgGcd(a, b); });
    var coeffs = ints.map(function (v) { return Number(v / g); });

    // Format clean HTML equation
    function fmtSide(arr, offset) {
      return arr.map(function (sp, idx) {
        var co = coeffs[offset + idx];
        var f = sp.raw.replace(/(\d+)/g, '<sub>$1</sub>');
        return (co > 1 ? '<b>' + co + '</b>' : '') + f;
      }).join(' + ');
    }
    var eqHtml = fmtSide(species.slice(0, lhsRaw.length), 0) + ' &rarr; ' + fmtSide(species.slice(lhsRaw.length), lhsRaw.length);
    return { ok: true, coeffs: coeffs, html: eqHtml };
  }

  function lookupIR(wn) {
    var v = Number(wn);
    if (!isFinite(v) || v <= 0) return [];
    return IR_BANDS.filter(function (b) { return v >= b.lo && v <= b.hi; });
  }

  function solveMS(pC, pH, pO, pN, M) {
    if (!isFinite(M) || M <= 0 || pC <= 0 || pH <= 0) return { ok: false, message: 'Nhập %C, %H > 0 và M > 0.' };
    var x = Math.round((pC * M) / 1200);
    var y = Math.round((pH * M) / 100);
    var z = pO > 0 ? Math.round((pO * M) / 1600) : 0;
    var t = pN > 0 ? Math.round((pN * M) / 1400) : 0;
    var k = (2 * x + 2 + t - y) / 2;
    var mCheck = 12 * x + y + 16 * z + 14 * t;
    var f = 'C<sub>' + x + '</sub>H<sub>' + y + '</sub>' + (z ? 'O' + (z > 1 ? '<sub>' + z + '</sub>' : '') : '') + (t ? 'N' + (t > 1 ? '<sub>' + t + '</sub>' : '') : '');
    return { ok: true, C: x, H: y, O: z, N: t, M_check: mCheck, k: k, html: f };
  }

  function solvePHMix(vaMl, ca, vbMl, cb) {
    if (vaMl < 0 || vbMl < 0 || ca < 0 || cb < 0 || (vaMl + vbMl) === 0) return { ok: false, message: 'Thể tích & nồng độ phải hợp lệ.' };
    var nH = (vaMl / 1000) * ca;
    var nOH = (vbMl / 1000) * cb;
    var vTot = (vaMl + vbMl) / 1000;
    var diff = nH - nOH;
    var pH = 7, env = 'Trung tính';
    if (Math.abs(diff) < 1e-12) { pH = 7; env = 'Trung tính (tương đương)'; }
    else if (diff > 0) { pH = -Math.log10(diff / vTot); env = 'Acid dư'; }
    else { pH = 14 + Math.log10((-diff) / vTot); env = 'Base dư'; }
    return { ok: true, nH: nH, nOH: nOH, pH: Math.round(pH * 100) / 100, env: env };
  }

  function solveKC(eqType, c0, hPct) {
    if (c0 <= 0 || hPct <= 0 || hPct >= 100) return { ok: false, message: 'C₀ > 0 và 0 < H < 100.' };
    var h = hPct / 100;
    if (eqType === 'HI') {
      // H2 + I2 <=> 2HI (initially [H2]=[I2]=c0)
      var dx = c0 * h;
      var kc = (2 * dx) * (2 * dx) / ((c0 - dx) * (c0 - dx));
      return { ok: true, label: 'H₂(g) + I₂(g) ⇌ 2HI(g)', eq: '[H₂] = [I₂] = ' + fmt(c0 - dx, 3) + ' M, [HI] = ' + fmt(2 * dx, 3) + ' M', kc: kc };
    }
    // N2 + 3H2 <=> 2NH3 (initially [N2]=c0, [H2]=3c0)
    var x = c0 * h;
    var kc2 = Math.pow(2 * x, 2) / ((c0 - x) * Math.pow(3 * (c0 - x), 3));
    return { ok: true, label: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', eq: '[N₂] = ' + fmt(c0 - x, 3) + ' M, [H₂] = ' + fmt(3 * (c0 - x), 3) + ' M, [NH₃] = ' + fmt(2 * x, 3) + ' M', kc: kc2 };
  }

  function fmt(v, dp) {
    if (!isFinite(v)) return '—';
    var m = Math.pow(10, dp == null ? 2 : dp);
    return String(Math.round(v * m) / m).replace('.', ',');
  }

  var state = {
    tab: 'bth', // bth | mass | balance | irph | casio
    selEl: 'N',
    formula: 'CuSO4.5H2O',
    eqIn: 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O',
    irVal: 1715,
    pC: 40, pH: 6.67, pO: 53.33, pN: 0, msM: 60,
    va: 100, ca: 0.1, vb: 100, cb: 0.08,
    kcEq: 'HI', kcC0: 1, kcH: 50
  };
  var cb = {};

  function render(container, callbacks) {
    if (!container) return;
    if (callbacks) cb = callbacks;
    var isFloat = container.id === 'chem-float-body';
    var topTabs =
      (!isFloat && cb.onDockFloat ? '<div class="row-between" style="justify-content:flex-end;"><button type="button" class="btn btn-subtle btn-sm" id="ct-btn-dock">Thu gọn nổi</button></div>' : '') +
      '<div class="segmented" style="grid-template-columns:repeat(5, minmax(0, 1fr)); width:100%;">' +
        '<button type="button" class="seg-btn ' + (state.tab === 'bth' ? 'is-active' : '') + '" data-ct-tab="bth" style="font-size:0.72rem; padding:6px 2px;">BTH</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'mass' ? 'is-active' : '') + '" data-ct-tab="mass" style="font-size:0.72rem; padding:6px 2px;">M &amp; k</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'balance' ? 'is-active' : '') + '" data-ct-tab="balance" style="font-size:0.72rem; padding:6px 2px;">Cân bằng</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'irph' ? 'is-active' : '') + '" data-ct-tab="irph" style="font-size:0.72rem; padding:6px 2px;">IR/pH</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'casio' ? 'is-active' : '') + '" data-ct-tab="casio" style="font-size:0.72rem; padding:6px 2px;">Casio</button>' +
      '</div>';

    if (state.tab === 'casio' && global.MATH11_CASIO) {
      container.innerHTML = '<div class="stack-sm">' + topTabs + '<div id="ct-casio-host"></div></div>';
      bindCommon(container);
      global.MATH11_CASIO.render(container.querySelector('#ct-casio-host'), { renderMath: cb.renderMath, showToast: cb.showToast });
      return;
    }

    var body = '';
    if (state.tab === 'bth') {
      var cur = ELEMENTS.find(function (e) { return e.s === state.selEl; }) || ELEMENTS[6];
      body =
        '<div class="card stack-xs" style="padding:0.75rem;">' +
          '<strong class="text-sm">Bảng tuần hoàn chuẩn thi THPT (' + ELEMENTS.length + ' nguyên tố)</strong>' +
          '<div style="display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:4px;">' +
            ELEMENTS.map(function (e) {
              return '<button type="button" class="chip ' + (e.s === state.selEl ? 'is-active' : '') + '" data-el="' + e.s + '" style="padding:4px 2px; justify-content:center; flex-direction:column; gap:0; line-height:1.15;">' +
                '<span style="font-size:0.65rem; opacity:0.8;">' + e.z + '</span><strong>' + e.s + '</strong></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="solution-box stack-xs text-xs">' +
          '<div class="row-between"><strong>' + cur.name + ' (' + cur.s + ') · Z = ' + cur.z + '</strong><span class="badge badge-brand tabular-nums">M = ' + String(cur.m).replace('.', ',') + '</span></div>' +
          '<div>Cấu hình e: <strong>' + cur.cfg + '</strong> · Độ âm điện: <strong>' + (cur.en ? String(cur.en).replace('.', ',') : '—') + '</strong></div>' +
          '<div>Số oxi hóa hay gặp: <strong>' + cur.ox + '</strong></div>' +
          '<div>Lưu ý thi: ' + cur.note + '</div>' +
        '</div>';
    } else if (state.tab === 'mass') {
      var res = analyzeFormula(state.formula);
      body =
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Tính phân tử khối M, %m &amp; độ bất bão hòa k</strong>' +
          '<input id="ct-f-in" class="input" value="' + state.formula.replace(/"/g, '&quot;') + '" placeholder="VD: Fe2(SO4)3, CuSO4.5H2O, C6H4(OH)CHO">' +
          '<div class="row-wrap">' + ['Fe2(SO4)3', 'CuSO4.5H2O', 'CH3COONH4', 'C6H4(OH)CHO'].map(function (f) {
            return '<button type="button" class="chip" data-f-pre="' + f + '">' + f + '</button>';
          }).join('') + '</div>' +
          (res.ok
            ? '<div class="solution-box text-xs stack-xs tabular-nums">' +
                '<div><strong>M = ' + fmt(res.M, 2) + ' g/mol</strong>' + (res.k !== null ? ' · <strong>k = ' + fmt(res.k, 1) + '</strong>' : '') + '</div>' +
                '<div>' + res.percents.map(function (p) { return p.el + ' (' + p.count + '): <strong>' + fmt(p.pct, 2) + '%</strong>'; }).join(' · ') + '</div>' +
              '</div>'
            : '<div class="trap-box text-xs">' + res.message + '</div>') +
        '</div>';
    } else if (state.tab === 'balance') {
      var bres = balanceEquation(state.eqIn);
      body =
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Cân bằng PTHH tự động (Đại số chính xác)</strong>' +
          '<input id="ct-eq-in" class="input" value="' + state.eqIn.replace(/"/g, '&quot;') + '" placeholder="Cu + HNO3 -> Cu(NO3)2 + NO + H2O">' +
          '<div class="row-wrap">' + [
            'Cu + HNO3 -> Cu(NO3)2 + NO + H2O',
            'FeS2 + O2 -> Fe2O3 + SO2',
            'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O',
            'C2H5OH + O2 -> CO2 + H2O'
          ].map(function (eq) {
            return '<button type="button" class="chip" data-eq-pre="' + eq + '">' + eq.split('->')[0].trim() + '...</button>';
          }).join('') + '</div>' +
          (bres.ok
            ? '<div class="solution-box text-sm">' + bres.html + '</div>'
            : '<div class="trap-box text-xs">' + bres.message + '</div>') +
        '</div>';
    } else if (state.tab === 'irph') {
      var irs = lookupIR(state.irVal);
      var ms = solveMS(state.pC, state.pH, state.pO, state.pN, state.msM);
      var ph = solvePHMix(state.va, state.ca, state.vb, state.cb);
      var kc = solveKC(state.kcEq, state.kcC0, state.kcH);
      body =
        '<div class="card stack-xs" style="padding:0.75rem;">' +
          '<strong class="text-sm">Tra đỉnh phổ IR (cm⁻¹)</strong>' +
          '<input id="ct-ir-v" type="number" class="input" value="' + state.irVal + '">' +
          '<div class="solution-box text-xs stack-xs">' +
            (irs.length ? irs.map(function (b) { return '<div><strong>' + b.group + '</strong> (' + b.lo + '–' + b.hi + ' cm⁻¹ · ' + b.shape + '): ' + b.note + '</div>'; }).join('') : 'Không khớp dải nhóm chức đặc trưng.') +
          '</div>' +
        '</div>' +
        '<div class="card stack-xs" style="padding:0.75rem;">' +
          '<strong class="text-sm">Giải phổ MS lập CTPT</strong>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">%C<input id="ct-pc" type="number" step="any" class="input" value="' + state.pC + '"></label>' +
            '<label class="text-xs">%H<input id="ct-ph" type="number" step="any" class="input" value="' + state.pH + '"></label>' +
            '<label class="text-xs">%O<input id="ct-po" type="number" step="any" class="input" value="' + state.pO + '"></label>' +
            '<label class="text-xs">%N<input id="ct-pn" type="number" step="any" class="input" value="' + state.pN + '"></label>' +
            '<label class="text-xs">M (m/z)<input id="ct-mm" type="number" step="any" class="input" value="' + state.msM + '"></label>' +
          '</div>' +
          (ms.ok ? '<div class="solution-box text-xs">CTPT: <strong>' + ms.html + '</strong> (M = ' + ms.M_check + ', k = ' + fmt(ms.k, 1) + ')</div>' : '<div class="trap-box text-xs">' + ms.message + '</div>') +
        '</div>' +
        '<div class="card stack-xs" style="padding:0.75rem;">' +
          '<strong class="text-sm">Trộn Acid – Base tính pH</strong>' +
          '<div class="calc-grid-2">' +
            '<label class="text-xs">V_H⁺ (mL)<input id="ct-va" type="number" class="input" value="' + state.va + '"></label>' +
            '<label class="text-xs">C_H⁺ (M)<input id="ct-ca" type="number" step="any" class="input" value="' + state.ca + '"></label>' +
            '<label class="text-xs">V_OH⁻ (mL)<input id="ct-vb" type="number" class="input" value="' + state.vb + '"></label>' +
            '<label class="text-xs">C_OH⁻ (M)<input id="ct-cb" type="number" step="any" class="input" value="' + state.cb + '"></label>' +
          '</div>' +
          (ph.ok ? '<div class="solution-box text-xs tabular-nums"><strong>pH = ' + fmt(ph.pH, 2) + '</strong> · ' + ph.env + '</div>' : '<div class="trap-box text-xs">' + ph.message + '</div>') +
        '</div>' +
        '<div class="card stack-xs" style="padding:0.75rem;">' +
          '<strong class="text-sm">Tính K_C từ hiệu suất H (%)</strong>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">Phản ứng<select id="ct-kceq" class="select"><option value="HI"' + (state.kcEq === 'HI' ? ' selected' : '') + '>H₂ + I₂ ⇌ 2HI</option><option value="NH3"' + (state.kcEq === 'NH3' ? ' selected' : '') + '>N₂ + 3H₂ ⇌ 2NH₃</option></select></label>' +
            '<label class="text-xs">C₀ (M)<input id="ct-kcc0" type="number" step="any" class="input" value="' + state.kcC0 + '"></label>' +
            '<label class="text-xs">H (%)<input id="ct-kch" type="number" step="any" class="input" value="' + state.kcH + '"></label>' +
          '</div>' +
          (kc.ok ? '<div class="solution-box text-xs tabular-nums">' + kc.eq + ' · <strong>K_C = ' + fmt(kc.kc, 3) + '</strong></div>' : '<div class="trap-box text-xs">' + kc.message + '</div>') +
        '</div>';
    }

    container.innerHTML = '<div class="stack-sm">' + topTabs + body + '</div>';
    bindCommon(container);
    container.querySelectorAll('[data-el]').forEach(function (b) {
      b.addEventListener('click', function () { state.selEl = b.getAttribute('data-el'); render(container); });
    });
    container.querySelectorAll('[data-f-pre]').forEach(function (b) {
      b.addEventListener('click', function () { state.formula = b.getAttribute('data-f-pre'); render(container); });
    });
    container.querySelectorAll('[data-eq-pre]').forEach(function (b) {
      b.addEventListener('click', function () { state.eqIn = b.getAttribute('data-eq-pre'); render(container); });
    });
    [['ct-f-in', 'formula', false], ['ct-eq-in', 'eqIn', false], ['ct-ir-v', 'irVal', true],
     ['ct-pc', 'pC', true], ['ct-ph', 'pH', true], ['ct-po', 'pO', true], ['ct-pn', 'pN', true], ['ct-mm', 'msM', true],
     ['ct-va', 'va', true], ['ct-ca', 'ca', true], ['ct-vb', 'vb', true], ['ct-cb', 'cb', true],
     ['ct-kceq', 'kcEq', false], ['ct-kcc0', 'kcC0', true], ['ct-kch', 'kcH', true]
    ].forEach(function (it) {
      var el = container.querySelector('#' + it[0]);
      if (el) el.addEventListener('change', function () { state[it[1]] = it[2] ? Number(el.value) : el.value; render(container); });
    });
    if (cb.renderMath) cb.renderMath(container);
  }

  function bindCommon(container) {
    container.querySelectorAll('[data-ct-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-ct-tab'); render(container); });
    });
    var dBtn = container.querySelector('#ct-btn-dock');
    if (dBtn && cb.onDockFloat) dBtn.addEventListener('click', function () { cb.onDockFloat(); });
  }

  global.CHEM11_TOOLS = {
    ELEMENTS: ELEMENTS,
    IR_BANDS: IR_BANDS,
    parseFormula: parseFormula,
    analyzeFormula: analyzeFormula,
    balanceEquation: balanceEquation,
    lookupIR: lookupIR,
    solveMS: solveMS,
    solvePHMix: solvePHMix,
    solveKC: solveKC,
    render: render
  };
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * Vật Lí 11 · Kết nối tri thức — Trạm Công Cụ Vật Lí
 * 4 tab: Hằng số & SI | DĐĐH & Sóng | Mạch & Tụ | Casio 580 (nhúng trực tiếp MATH11_CASIO).
 * Xuất ra global.PHYS11_TOOLS.
 */
(function (global) {
  'use strict';

  var CONSTANTS = [
    { name: 'Tốc độ ánh sáng chân không', sym: 'c', val: '3\\cdot 10^8', unit: 'm/s' },
    { name: 'Hằng số Planck', sym: 'h', val: '6{,}625\\cdot 10^{-34}', unit: 'J·s' },
    { name: 'Điện tích nguyên tố', sym: 'e', val: '1{,}6\\cdot 10^{-19}', unit: 'C' },
    { name: 'Hằng số Coulomb', sym: 'k', val: '9\\cdot 10^9', unit: 'N·m²/C²' },
    { name: 'Hằng số điện môi chân không', sym: '\\varepsilon_0', val: '8{,}85\\cdot 10^{-12}', unit: 'F/m' },
    { name: 'Gia tốc trọng trường', sym: 'g', val: '9{,}8 \\approx 10', unit: 'm/s²' },
    { name: 'Khối lượng electron', sym: 'm_e', val: '9{,}1\\cdot 10^{-31}', unit: 'kg' },
    { name: 'Khối lượng proton', sym: 'm_p', val: '1{,}67\\cdot 10^{-27}', unit: 'kg' }
  ];

  var SI_PREFIXES = [
    { id: 'p', label: 'p (10⁻¹²)', mult: 1e-12 },
    { id: 'n', label: 'n (10⁻⁹)', mult: 1e-9 },
    { id: 'u', label: 'μ (10⁻⁶)', mult: 1e-6 },
    { id: 'm', label: 'm (10⁻³)', mult: 1e-3 },
    { id: 'c', label: 'c (10⁻²)', mult: 1e-2 },
    { id: '1', label: 'SI (1)', mult: 1 },
    { id: 'k', label: 'k (10³)', mult: 1e3 },
    { id: 'M', label: 'M (10⁶)', mult: 1e6 },
    { id: 'G', label: 'G (10⁹)', mult: 1e9 }
  ];

  function convertSI(val, fromId, toId) {
    var f = SI_PREFIXES.find(function (p) { return p.id === fromId; });
    var t = SI_PREFIXES.find(function (p) { return p.id === toId; });
    if (!f || !t || !isFinite(val)) return NaN;
    return (val * f.mult) / t.mult;
  }

  function solveSHM(A_cm, w, m_kg, x_cm) {
    if (!isFinite(A_cm) || !isFinite(w) || A_cm <= 0 || w <= 0 || m_kg <= 0) {
      return { ok: false, message: 'A, ω, m phải dương.' };
    }
    var A_m = A_cm / 100, x_m = x_cm / 100;
    var T = (2 * Math.PI) / w, f = 1 / T;
    var vmax = w * A_cm, amax = w * w * A_cm;
    var v = Math.abs(x_cm) <= A_cm ? w * Math.sqrt(Math.max(0, A_cm * A_cm - x_cm * x_cm)) : 0;
    var a = -w * w * x_cm;
    var W = 0.5 * m_kg * w * w * A_m * A_m;
    var Wt = 0.5 * m_kg * w * w * x_m * x_m;
    var Wd = Math.max(0, W - Wt);
    return { ok: true, T: T, f: f, vmax: vmax, amax: amax, v: v, a: a, W: W, Wt: Wt, Wd: Wd };
  }

  function spectralName(nm) {
    if (nm < 380 || nm > 760) return 'Ngoài vùng nhìn thấy';
    if (nm < 440) return 'Tím';
    if (nm < 490) return 'Lam';
    if (nm < 510) return 'Lục lam';
    if (nm < 570) return 'Lục';
    if (nm < 590) return 'Vàng';
    if (nm < 620) return 'Cam';
    return 'Đỏ';
  }

  function solveYoung(lamNm, aMm, D_m, xMm) {
    if (lamNm <= 0 || aMm <= 0 || D_m <= 0) return { ok: false, message: 'λ, a, D phải dương.' };
    var iMm = ((lamNm / 1000) * D_m) / aMm;
    var k = xMm / iMm;
    return { ok: true, iMm: iMm, k: k, color: spectralName(lamNm) };
  }

  function combineRC(kind, mode, listStr) {
    var vals = String(listStr || '').split(/[\s,;]+/).map(Number).filter(function (v) { return isFinite(v) && v > 0; });
    if (vals.length === 0) return { ok: false, message: 'Nhập ít nhất 1 giá trị dương, cách nhau bởi dấu phẩy.' };
    var sum = vals.reduce(function (s, v) { return s + v; }, 0);
    var inv = vals.reduce(function (s, v) { return s + 1 / v; }, 0);
    var eq = kind === 'R' ? (mode === 'series' ? sum : 1 / inv) : (mode === 'series' ? 1 / inv : sum);
    return { ok: true, count: vals.length, eq: eq, unit: kind === 'R' ? 'Ω' : 'μF' };
  }

  function solveCircuit(E, r, R) {
    if (E <= 0 || r < 0 || R < 0 || (R + r) === 0) return { ok: false, message: 'E > 0, R >= 0, r >= 0.' };
    var I = E / (R + r);
    var UN = I * R;
    var PN = UN * I;
    var H = (R / (R + r)) * 100;
    var Pmax = r > 0 ? (E * E) / (4 * r) : null;
    return { ok: true, I: I, UN: UN, PN: PN, H: H, Pmax: Pmax };
  }

  function fmt(v, dp) {
    if (!isFinite(v)) return '—';
    if (Math.abs(v) !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4)) return v.toExponential(3).replace('.', ',');
    var m = Math.pow(10, dp == null ? 3 : dp);
    return String(Math.round(v * m) / m).replace('.', ',');
  }

  var state = {
    tab: 'si', // si | shm | circuit | casio
    siVal: 500, siFrom: 'n', siTo: 'u',
    A: 5, w: 4, m: 0.2, x: 3,
    lam: 600, a: 1, D: 2, xY: 3.6,
    rcKind: 'R', rcMode: 'parallel', rcVals: '6, 12, 4',
    E: 12, r: 2, R: 4
  };
  var cb = {};

  function render(container, callbacks) {
    if (!container) return;
    if (callbacks) cb = callbacks;
    var isFloat = container.id === 'phys-float-body';
    var topTabs =
      '<div class="row-between" style="gap:6px;">' +
        '<div class="segmented segmented-4" style="flex:1;">' +
          '<button type="button" class="seg-btn ' + (state.tab === 'si' ? 'is-active' : '') + '" data-pt-main="si">SI</button>' +
          '<button type="button" class="seg-btn ' + (state.tab === 'shm' ? 'is-active' : '') + '" data-pt-main="shm">DĐ &amp; Sóng</button>' +
          '<button type="button" class="seg-btn ' + (state.tab === 'circuit' ? 'is-active' : '') + '" data-pt-main="circuit">Mạch &amp; Tụ</button>' +
          '<button type="button" class="seg-btn ' + (state.tab === 'casio' ? 'is-active' : '') + '" data-pt-main="casio">Casio</button>' +
        '</div>' +
        (!isFloat && cb.onDockFloat ? '<button type="button" class="btn btn-subtle btn-sm" id="pt-btn-dock">Thu gọn nổi</button>' : '') +
      '</div>';

    if (state.tab === 'casio' && global.MATH11_CASIO) {
      container.innerHTML = '<div class="stack-sm">' + topTabs + '<div id="pt-casio-host"></div></div>';
      container.querySelectorAll('[data-pt-main]').forEach(function (b) {
        b.addEventListener('click', function () { state.tab = b.getAttribute('data-pt-main'); render(container); });
      });
      var dBtn = container.querySelector('#pt-btn-dock');
      if (dBtn && cb.onDockFloat) dBtn.addEventListener('click', function () { cb.onDockFloat(); });
      global.MATH11_CASIO.render(container.querySelector('#pt-casio-host'), { renderMath: cb.renderMath, showToast: cb.showToast });
      return;
    }

    var body = '';
    if (state.tab === 'si') {
      var siOut = convertSI(state.siVal, state.siFrom, state.siTo);
      body =
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Đổi tiếp đầu ngữ SI</strong>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">Giá trị<input id="pt-si-v" type="number" step="any" class="input" value="' + state.siVal + '"></label>' +
            '<label class="text-xs">Từ<select id="pt-si-f" class="select">' + SI_PREFIXES.map(function (p) { return '<option value="' + p.id + '"' + (p.id === state.siFrom ? ' selected' : '') + '>' + p.label + '</option>'; }).join('') + '</select></label>' +
            '<label class="text-xs">Sang<select id="pt-si-t" class="select">' + SI_PREFIXES.map(function (p) { return '<option value="' + p.id + '"' + (p.id === state.siTo ? ' selected' : '') + '>' + p.label + '</option>'; }).join('') + '</select></label>' +
          '</div>' +
          '<div class="solution-box text-sm tabular-nums">Kết quả: <strong>' + fmt(siOut, 6) + '</strong></div>' +
        '</div>' +
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Bảng hằng số Vật lí chuẩn</strong>' +
          CONSTANTS.map(function (c) {
            return '<div class="row-between text-xs" style="padding:4px 0; border-top:1px dashed var(--border-subtle);"><span>' + c.name + ' ($' + c.sym + '$)</span><strong class="tabular-nums">$' + c.val + '$ ' + c.unit + '</strong></div>';
          }).join('') +
        '</div>';
    } else if (state.tab === 'shm') {
      var sh = solveSHM(state.A, state.w, state.m, state.x);
      var yg = solveYoung(state.lam, state.a, state.D, state.xY);
      body =
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Giải nhanh Dao động điều hòa</strong>' +
          '<div class="calc-grid-4">' +
            '<label class="text-xs">A (cm)<input id="pt-A" type="number" step="any" class="input" value="' + state.A + '"></label>' +
            '<label class="text-xs">ω<input id="pt-w" type="number" step="any" class="input" value="' + state.w + '"></label>' +
            '<label class="text-xs">m (kg)<input id="pt-m" type="number" step="any" class="input" value="' + state.m + '"></label>' +
            '<label class="text-xs">x (cm)<input id="pt-x" type="number" step="any" class="input" value="' + state.x + '"></label>' +
          '</div>' +
          (sh.ok ? '<div class="solution-box text-xs stack-xs tabular-nums">' +
            '<div>T = <strong>' + fmt(sh.T, 3) + ' s</strong> · f = <strong>' + fmt(sh.f, 3) + ' Hz</strong></div>' +
            '<div>v_max = <strong>' + fmt(sh.vmax, 2) + ' cm/s</strong> · a_max = <strong>' + fmt(sh.amax, 2) + ' cm/s²</strong></div>' +
            '<div>Tại x: |v| = <strong>' + fmt(sh.v, 2) + ' cm/s</strong> · a = <strong>' + fmt(sh.a, 2) + ' cm/s²</strong></div>' +
            '<div>W = <strong>' + fmt(sh.W, 4) + ' J</strong> · Wt = <strong>' + fmt(sh.Wt, 4) + ' J</strong> · Wđ = <strong>' + fmt(sh.Wd, 4) + ' J</strong></div>' +
          '</div>' : '<div class="trap-box text-xs">' + sh.message + '</div>') +
        '</div>' +
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Giao thoa ánh sáng khe Young</strong>' +
          '<div class="calc-grid-4">' +
            '<label class="text-xs">λ (nm)<input id="pt-lam" type="number" step="any" class="input" value="' + state.lam + '"></label>' +
            '<label class="text-xs">a (mm)<input id="pt-a" type="number" step="any" class="input" value="' + state.a + '"></label>' +
            '<label class="text-xs">D (m)<input id="pt-D" type="number" step="any" class="input" value="' + state.D + '"></label>' +
            '<label class="text-xs">x (mm)<input id="pt-xy" type="number" step="any" class="input" value="' + state.xY + '"></label>' +
          '</div>' +
          (yg.ok ? '<div class="solution-box text-xs tabular-nums">i = <strong>' + fmt(yg.iMm, 3) + ' mm</strong> · Màu: <strong>' + yg.color + '</strong> · k = x/i = <strong>' + fmt(yg.k, 2) + '</strong></div>' : '<div class="trap-box text-xs">' + yg.message + '</div>') +
        '</div>';
    } else {
      var rc = combineRC(state.rcKind, state.rcMode, state.rcVals);
      var cc = solveCircuit(state.E, state.r, state.R);
      body =
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Ghép nối tiếp / song song R hoặc C</strong>' +
          '<div class="row-wrap">' +
            '<select id="pt-rc-k" class="select" style="width:120px;"><option value="R"' + (state.rcKind === 'R' ? ' selected' : '') + '>Điện trở (Ω)</option><option value="C"' + (state.rcKind === 'C' ? ' selected' : '') + '>Tụ điện (μF)</option></select>' +
            '<select id="pt-rc-m" class="select" style="flex:1;"><option value="series"' + (state.rcMode === 'series' ? ' selected' : '') + '>Nối tiếp</option><option value="parallel"' + (state.rcMode === 'parallel' ? ' selected' : '') + '>Song song</option></select>' +
          '</div>' +
          '<input id="pt-rc-v" class="input" value="' + state.rcVals + '" placeholder="VD: 6, 12, 4">' +
          (rc.ok ? '<div class="solution-box text-sm tabular-nums">' + (state.rcKind === 'R' ? 'R_tđ' : 'C_b') + ' = <strong>' + fmt(rc.eq, 3) + ' ' + rc.unit + '</strong> (' + rc.count + ' phần tử)</div>' : '<div class="trap-box text-xs">' + rc.message + '</div>') +
        '</div>' +
        '<div class="card stack-xs" style="padding:0.85rem;">' +
          '<strong class="text-sm">Mạch điện kín (E, r, R)</strong>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">E (V)<input id="pt-E" type="number" step="any" class="input" value="' + state.E + '"></label>' +
            '<label class="text-xs">r (Ω)<input id="pt-r" type="number" step="any" class="input" value="' + state.r + '"></label>' +
            '<label class="text-xs">R (Ω)<input id="pt-R" type="number" step="any" class="input" value="' + state.R + '"></label>' +
          '</div>' +
          (cc.ok ? '<div class="solution-box text-xs stack-xs tabular-nums">' +
            '<div>I = <strong>' + fmt(cc.I, 3) + ' A</strong> · U_N = <strong>' + fmt(cc.UN, 2) + ' V</strong></div>' +
            '<div>P_N = <strong>' + fmt(cc.PN, 2) + ' W</strong> · H = <strong>' + fmt(cc.H, 1) + '%</strong>' + (cc.Pmax !== null ? ' · P_max (R=r) = <strong>' + fmt(cc.Pmax, 2) + ' W</strong>' : '') + '</div>' +
          '</div>' : '<div class="trap-box text-xs">' + cc.message + '</div>') +
        '</div>';
    }

    container.innerHTML = '<div class="stack-sm">' + topTabs + body + '</div>';
    container.querySelectorAll('[data-pt-main]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-pt-main'); render(container); });
    });
    var dBtn2 = container.querySelector('#pt-btn-dock');
    if (dBtn2 && cb.onDockFloat) dBtn2.addEventListener('click', function () { cb.onDockFloat(); });

    [['pt-si-v', 'siVal', true], ['pt-si-f', 'siFrom', false], ['pt-si-t', 'siTo', false],
     ['pt-A', 'A', true], ['pt-w', 'w', true], ['pt-m', 'm', true], ['pt-x', 'x', true],
     ['pt-lam', 'lam', true], ['pt-a', 'a', true], ['pt-D', 'D', true], ['pt-xy', 'xY', true],
     ['pt-rc-k', 'rcKind', false], ['pt-rc-m', 'rcMode', false], ['pt-rc-v', 'rcVals', false],
     ['pt-E', 'E', true], ['pt-r', 'r', true], ['pt-R', 'R', true]
    ].forEach(function (it) {
      var el = container.querySelector('#' + it[0]);
      if (el) el.addEventListener('change', function () {
        state[it[1]] = it[2] ? Number(el.value) : el.value;
        render(container);
      });
    });

    if (cb.renderMath) cb.renderMath(container);
  }

  global.PHYS11_TOOLS = {
    CONSTANTS: CONSTANTS,
    SI_PREFIXES: SI_PREFIXES,
    convertSI: convertSI,
    solveSHM: solveSHM,
    spectralName: spectralName,
    solveYoung: solveYoung,
    combineRC: combineRC,
    solveCircuit: solveCircuit,
    render: render
  };
})(typeof window !== 'undefined' ? window : globalThis);

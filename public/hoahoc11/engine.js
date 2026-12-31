/*
 * Hóa Học 11 · Kết nối tri thức (IUPAC, GDPT 2018) — Engine Tự Sinh Vô Hạn Offline
 * 16 lõi sinh câu hỏi phủ đủ ch1–ch6 (mcq, true_false, short_answer <= 4 ký tự).
 * PRNG Mulberry32 + Mã đề 6 ký tự tái lập #HH11-XXXXXX.
 * Xuất ra global.CHEM11_ENGINE.
 */
(function (global) {
  'use strict';

  var ALPHA = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var MAX_SEED = 1679616; // 36^4
  var LETTERS = ['A', 'B', 'C', 'D'];
  var LV_LABEL = ['Nhận biết', 'Thông hiểu', 'Vận dụng'];
  var ALL_CH = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'];

  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    function next() {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next: next,
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; },
      shuffle: function (arr) {
        var o = arr.slice();
        for (var i = o.length - 1; i > 0; i--) {
          var j = Math.floor(next() * (i + 1)), tmp = o[i];
          o[i] = o[j]; o[j] = tmp;
        }
        return o;
      }
    };
  }

  function newSeed() {
    var s = 0;
    if (global.crypto && global.crypto.getRandomValues) {
      var u = new Uint32Array(1); global.crypto.getRandomValues(u); s = u[0];
    } else {
      s = Math.floor(Math.random() * MAX_SEED) ^ (Date.now() & 0xfffffff);
    }
    return (s % (MAX_SEED - 1)) + 1;
  }

  function enc36(n, len) {
    var s = '', x = Math.max(0, Math.floor(n));
    for (var i = 0; i < len; i++) { s = ALPHA.charAt(x % ALPHA.length) + s; x = Math.floor(x / ALPHA.length); }
    return s;
  }
  function dec36(str) {
    var n = 0;
    for (var i = 0; i < str.length; i++) {
      var k = ALPHA.indexOf(str.charAt(i)); if (k < 0) return -1;
      n = n * ALPHA.length + k;
    }
    return n;
  }
  function sumCh(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 13 + s.charCodeAt(i)) % ALPHA.length;
    return ALPHA.charAt(h);
  }
  function makeCode(preset, seed) {
    var body = String(preset || 'E').charAt(0).toUpperCase() + enc36(seed % MAX_SEED, 4);
    return '#HH11-' + body + sumCh(body);
  }
  function parseCode(raw) {
    var m = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^(?:HH11)?([A-Z])([0-9A-Z]{4})([0-9A-Z])$/);
    if (!m) return null;
    var body = m[1] + m[2];
    if (sumCh(body) !== m[3]) return null;
    var seed = dec36(m[2]);
    return seed > 0 ? { preset: m[1], seed: seed } : null;
  }

  function rnd(v, dp) {
    var m = Math.pow(10, dp || 0);
    var x = Math.round(v * m) / m;
    return Math.abs(x) < 1e-12 ? 0 : x;
  }
  function texNum(v, dp) {
    var x = dp == null ? v : rnd(v, dp);
    return String(x).replace('.', '{,}');
  }
  function unitTex(u) {
    if (!u) return '';
    if (u === '%') return '\\%';
    return '\\text{ ' + u + '}';
  }
  function D(v, dp) {
    var x = rnd(v, dp);
    return { v: x, tex: texNum(x) };
  }
  function tr(x, why) { x.why = why; return x; }

  var CORES = [];
  function def(id, ch, lv, build) { CORES.push({ id: id, ch: ch, lv: lv, build: build }); }
  function getDef(id) {
    for (var i = 0; i < CORES.length; i++) if (CORES[i].id === id) return CORES[i];
    return null;
  }

  /* ===== Chương 1: Cân bằng hóa học & pH ===== */
  def('c1_kc', 'ch1', 2, function (r) {
    var h2 = r.pick([0.1, 0.2, 0.5]), i2 = r.pick([0.2, 0.4, 0.5]);
    var hi = r.pick([0.4, 0.6, 0.8, 1.0, 1.2]);
    var kc = rnd((hi * hi) / (h2 * i2), 1);
    if (kc <= 0 || kc > 999) return null;
    return {
      label: 'K_C', unit: '', dec: 1,
      context: 'Cho cân bằng $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$. Tại cân bằng có $[\\text{H}_2] = ' + texNum(h2) + '$ M, $[\\text{I}_2] = ' + texNum(i2) + '$ M, $[\\text{HI}] = ' + texNum(hi) + '$ M.',
      ask: 'Tính hằng số cân bằng $K_C$ của phản ứng.',
      hint: 'Dùng $K_C = \\frac{[\\text{HI}]^2}{[\\text{H}_2][\\text{I}_2]}$.',
      ans: D(kc, 1),
      traps: [
        tr(D(hi / (h2 * i2), 1), 'quên bình phương $[\\text{HI}]$'),
        tr(D((2 * hi) / (h2 * i2), 1), 'nhân $2$ thay vì bình phương $[\\text{HI}]$'),
        tr(D((h2 * i2) / (hi * hi), 2), 'viết nghịch đảo biểu thức $K_C$')
      ],
      explanation: '$K_C = \\frac{' + texNum(hi) + '^2}{' + texNum(h2) + ' \\cdot ' + texNum(i2) + '} = ' + texNum(kc, 1) + '$.'
    };
  });

  def('c1_ph_mix', 'ch1', 2, function (r) {
    var exp = r.pick([1, 2, 3]);
    var isBase = r.chance(0.5);
    var c = Math.pow(10, -exp);
    var ph = isBase ? 14 - exp : exp;
    var sub = isBase ? '\\text{NaOH}' : '\\text{HCl}';
    return {
      label: '\\text{pH}', unit: '', dec: 0,
      context: 'Tính giá trị pH của dung dịch $' + sub + '$ nồng độ $' + texNum(c, exp) + '$ M ở $25^\\circ$C.',
      ask: 'Giá trị pH của dung dịch là bao nhiêu?',
      hint: isBase ? 'Tính $\\text{pOH} = -\\lg[\\text{OH}^-]$, sau đó $\\text{pH} = 14 - \\text{pOH}$.' : 'Dùng $\\text{pH} = -\\lg[\\text{H}^+]$.',
      ans: D(ph, 0),
      traps: [
        tr(D(isBase ? exp : 14 - exp, 0), isBase ? 'quên lấy $14 - \\text{pOH}$' : 'nhầm $\\text{pH}$ với $\\text{pOH}$'),
        tr(D(ph + 1, 0), 'đọc lệch $1$ bậc lũy thừa của $10$'),
        tr(D(Math.max(0, ph - 1), 0), 'đọc lệch $1$ bậc lũy thừa của $10$')
      ],
      explanation: (isBase
        ? '$[\\text{OH}^-] = 10^{-' + exp + '} \\Rightarrow \\text{pOH} = ' + exp + ' \\Rightarrow \\text{pH} = 14 - ' + exp + ' = ' + ph + '$.'
        : '$[\\text{H}^+] = 10^{-' + exp + '} \\Rightarrow \\text{pH} = ' + ph + '$.')
    };
  });

  def('c1_titration', 'ch1', 1, function (r) {
    var va = r.pick([10, 20, 25, 40]);
    var ca = r.pick([0.05, 0.1, 0.15, 0.2]);
    var vb = r.pick([10, 20, 25, 40, 50]);
    var cb = rnd((va * ca) / vb, 2);
    if (cb <= 0 || cb > 2 || Math.abs(cb * 100 - Math.round(cb * 100)) > 1e-6) return null;
    return {
      label: 'C_{\\text{NaOH}}', unit: 'M', dec: 2,
      context: 'Chuẩn độ $' + va + '$ mL dung dịch HCl $' + texNum(ca, 2) + '$ M vừa đủ hết $' + vb + '$ mL dung dịch NaOH (chỉ thị phenolphthalein).',
      ask: 'Tính nồng độ mol $C_{\\text{NaOH}}$ (M).',
      hint: 'Tại điểm tương đương: $V_a C_a = V_b C_b$.',
      ans: D(cb, 2),
      traps: [
        tr(D(rnd((vb * ca) / va, 2), 2), 'đổi chỗ $V_a$ và $V_b$'),
        tr(D(rnd(cb * 2, 2), 2), 'nhân đôi hệ số tỉ lệ phản ứng $1:1$'),
        tr(D(rnd(cb / 2, 2), 2), 'chia đôi không đúng tỉ lệ $1:1$')
      ],
      explanation: '$C_{\\text{NaOH}} = \\frac{V_a C_a}{V_b} = \\frac{' + va + '\\cdot ' + texNum(ca, 2) + '}{' + vb + '} = ' + texNum(cb, 2) + '$ M.'
    };
  });

  /* ===== Chương 2: Nitrogen – Sulfur ===== */
  def('c2_nh3_yield', 'ch2', 2, function (r) {
    var nN2 = r.pick([1, 2, 3, 4, 5]);
    var h = r.pick([20, 25, 30, 40, 50, 60]);
    var nNH3 = rnd(2 * nN2 * (h / 100), 1);
    return {
      label: 'n_{\\text{NH}_3}', unit: 'mol', dec: 1,
      context: 'Tổng hợp ammonia từ $' + nN2 + '$ mol $\\text{N}_2$ và lượng dư $\\text{H}_2$ theo phản ứng $\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3$ với hiệu suất $H = ' + h + '\\%$.',
      ask: 'Tính số mol $\\text{NH}_3$ thu được (mol).',
      hint: '$n_{\\text{NH}_3} = 2 n_{\\text{N}_2} \\cdot H$.',
      ans: D(nNH3, 1),
      traps: [
        tr(D(nN2 * (h / 100), 1), 'quên nhân hệ số $2$ của $\\text{NH}_3$'),
        tr(D(2 * nN2, 1), 'quên nhân hiệu suất $' + h + '\\%$'),
        tr(D(rnd((2 * nN2) / (h / 100), 1), 1), 'chia hiệu suất thay vì nhân')
      ],
      explanation: '$n_{\\text{NH}_3} = 2 \\cdot ' + nN2 + ' \\cdot ' + texNum(h / 100, 2) + ' = ' + texNum(nNH3, 1) + '$ mol.'
    };
  });

  def('c2_redox_e', 'ch2', 2, function (r) {
    var nCu = r.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3]);
    var isConc = r.chance(0.5);
    var nGas = isConc ? rnd(2 * nCu, 2) : rnd((2 * nCu) / 3, 2);
    if (!isConc && Math.abs(nGas * 100 - Math.round(nGas * 100)) > 1e-6) return null;
    var gas = isConc ? '\\text{NO}_2' : '\\text{NO}';
    var ePerGas = isConc ? 1 : 3;
    return {
      label: 'n_{' + gas + '}', unit: 'mol', dec: 2,
      context: 'Hòa tan hoàn toàn $' + texNum(rnd(nCu * 64, 1)) + '$ g Cu ($M = 64$) trong $\\text{HNO}_3$ ' + (isConc ? 'đặc, nóng' : 'loãng') + ' dư thu được sản phẩm khử duy nhất là $' + gas + '$.',
      ask: 'Tính số mol khí $' + gas + '$ tạo thành (mol).',
      hint: 'Bảo toàn electron: $2 n_{\\text{Cu}} = ' + ePerGas + ' n_{' + gas + '}$.',
      ans: D(nGas, 2),
      traps: [
        tr(D(nCu, 2), 'dùng tỉ lệ $1:1$ sai bảo toàn electron'),
        tr(D(isConc ? rnd(nCu / 2, 2) : rnd(2 * nCu, 2), 2), 'nhầm hệ số giữa $\\text{NO}$ và $\\text{NO}_2$'),
        tr(D(rnd(nGas + 0.1, 2), 2), 'tính sai số mol electron nhường/nhận')
      ],
      explanation: '$n_{\\text{Cu}} = ' + texNum(nCu, 2) + '$ mol. Bảo toàn e: $2 \\cdot ' + texNum(nCu, 2) + ' = ' + ePerGas + ' n_{' + gas + '} \\Rightarrow n_{' + gas + '} = ' + texNum(nGas, 2) + '$ mol.'
    };
  });

  def('c2_baso4', 'ch2', 1, function (r) {
    var n = r.pick([0.05, 0.1, 0.15, 0.2, 0.3, 0.4]);
    var m = rnd(n * 233, 2);
    return {
      label: 'm_{\\downarrow}', unit: 'g', dec: 2,
      context: 'Cho dung dịch chứa $' + texNum(n, 2) + '$ mol $\\text{Na}_2\\text{SO}_4$ tác dụng hoàn toàn với dung dịch $\\text{BaCl}_2$ dư.',
      ask: 'Tính khối lượng kết tủa trắng $\\text{BaSO}_4$ ($M = 233$) thu được (g).',
      hint: '$n_{\\text{BaSO}_4} = n_{\\text{SO}_4^{2-}}$.',
      ans: D(m, 2),
      traps: [
        tr(D(rnd(n * 142, 2), 2), 'lấy nhầm $M(\\text{Na}_2\\text{SO}_4) = 142$'),
        tr(D(rnd(n * 208, 2), 2), 'lấy nhầm $M(\\text{BaCl}_2) = 208$'),
        tr(D(rnd(n * 233 * 2, 2), 2), 'nhân đôi số mol kết tủa')
      ],
      explanation: '$m_{\\text{BaSO}_4} = ' + texNum(n, 2) + ' \\cdot 233 = ' + texNum(m, 2) + '$ g.'
    };
  });

  /* ===== Chương 3: Đại cương hữu cơ ===== */
  def('c3_ms_ctpt', 'ch3', 2, function (r) {
    var emp = r.pick([
      { f: '\\text{CH}_2\\text{O}', m: 30, c: 1 },
      { f: '\\text{CH}_2', m: 14, c: 1 },
      { f: '\\text{C}_2\\text{H}_3\\text{O}', m: 43, c: 2 },
      { f: '\\text{CH}_3\\text{O}', m: 31, c: 1 }
    ]);
    var k = r.pick([2, 3, 4]);
    var M = emp.m * k;
    var numC = emp.c * k;
    return {
      label: 'C', unit: '', dec: 0,
      context: 'Hợp chất hữu cơ X có công thức đơn giản nhất là $' + emp.f + '$. Trên phổ khối lượng (MS), peak ion phân tử $[M^+]$ có giá trị $m/z = ' + M + '$.',
      ask: 'Số nguyên tử carbon (C) trong một phân tử X là bao nhiêu?',
      hint: 'Tìm hệ số $n = M / M_{\\text{CTĐGN}}$.',
      ans: D(numC, 0),
      traps: [
        tr(D(emp.c, 0), 'quên nhân hệ số $n = ' + k + '$'),
        tr(D(numC + 1, 0), 'tính sai thương $' + M + '/' + emp.m + '$'),
        tr(D(Math.max(1, numC - 1), 0), 'nhầm khối lượng mol CTĐGN')
      ],
      explanation: '$M_{\\text{CTĐGN}} = ' + emp.m + ' \\Rightarrow n = \\frac{' + M + '}{' + emp.m + '} = ' + k + ' \\Rightarrow$ số C $= ' + emp.c + '\\cdot ' + k + ' = ' + numC + '$.'
    };
  });

  def('c3_unsat_k', 'ch3', 1, function (r) {
    var c = r.int(2, 8);
    var k = r.int(0, 4);
    var h = 2 * c + 2 - 2 * k;
    if (h < 2) return null;
    var o = r.pick([0, 1, 2]);
    var formula = '\\text{C}_' + c + '\\text{H}_{' + h + '}' + (o ? '\\text{O}' + (o > 1 ? '_' + o : '') : '');
    return {
      label: 'k', unit: '', dec: 0,
      context: 'Xét hợp chất hữu cơ có công thức phân tử $' + formula + '$.',
      ask: 'Tính độ bất bão hòa $k$ (tổng số vòng và liên kết $\\pi$) của phân tử.',
      hint: 'Dùng $k = \\frac{2C + 2 - H}{2}$ (oxygen không ảnh hưởng $k$).',
      ans: D(k, 0),
      traps: [
        tr(D(k + 1, 0), 'quên trừ đúng số H hoặc cộng nhầm O'),
        tr(D(2 * k + 1, 0), 'quên chia $2$'),
        tr(D(Math.max(0, k - 1), 0), 'nhầm công thức độ bất bão hòa')
      ],
      explanation: '$k = \\frac{2\\cdot ' + c + ' + 2 - ' + h + '}{2} = ' + k + '$.'
    };
  });

  /* ===== Chương 4: Hydrocarbon ===== */
  def('c4_alkane_burn', 'ch4', 2, function (r) {
    var nC = r.int(1, 5);
    var nMol = r.pick([0.1, 0.2, 0.3, 0.4]);
    var nCO2 = rnd(nMol * nC, 1);
    var nH2O = rnd(nMol * (nC + 1), 1);
    return {
      label: 'n_C', unit: '', dec: 0,
      context: 'Đốt cháy hoàn toàn một alkane mạch hở X thu được $' + texNum(nCO2, 1) + '$ mol $\\text{CO}_2$ và $' + texNum(nH2O, 1) + '$ mol $\\text{H}_2\\text{O}$.',
      ask: 'Số nguyên tử carbon của alkane X là bao nhiêu?',
      hint: '$n_X = n_{\\text{H}_2\\text{O}} - n_{\\text{CO}_2}$, sau đó $C = n_{\\text{CO}_2} / n_X$.',
      ans: D(nC, 0),
      traps: [
        tr(D(nC + 1, 0), 'lấy $n_{\\text{H}_2\\text{O}}/n_X$ thay vì $n_{\\text{CO}_2}/n_X$'),
        tr(D(nC + 2, 0), 'tính sai số mol alkane $n_X$'),
        tr(D(Math.max(1, nC - 1), 0), 'trừ sai $n_{\\text{CO}_2} - n_X$')
      ],
      explanation: '$n_X = ' + texNum(nH2O, 1) + ' - ' + texNum(nCO2, 1) + ' = ' + texNum(nMol, 1) + '$ mol $\\Rightarrow$ số C $= ' + texNum(nCO2, 1) + '/' + texNum(nMol, 1) + ' = ' + nC + '$.'
    };
  });

  def('c4_alkene_br2', 'ch4', 1, function (r) {
    var n = r.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5]);
    var mBr2 = rnd(n * 160, 0);
    return {
      label: 'm_{\\text{Br}_2}', unit: 'g', dec: 0,
      context: 'Dẫn $' + texNum(n, 2) + '$ mol alkene X (chỉ có $1$ liên kết đôi C=C) qua dung dịch $\\text{Br}_2$ dư đến phản ứng hoàn toàn.',
      ask: 'Tính khối lượng $\\text{Br}_2$ ($M = 160$) đã phản ứng (g).',
      hint: 'Alkene cộng $\\text{Br}_2$ theo tỉ lệ mol $1:1$.',
      ans: D(mBr2, 0),
      traps: [
        tr(D(rnd(n * 80, 0), 0), 'dùng $M(\\text{Br}) = 80$ thay vì $M(\\text{Br}_2) = 160$'),
        tr(D(rnd(n * 320, 0), 0), 'nhầm với alkyne (cộng $2$ mol $\\text{Br}_2$)'),
        tr(D(rnd(n * 160 + 16, 0), 0), 'tính sai phép nhân $n \\cdot 160$')
      ],
      explanation: '$n_{\\text{Br}_2} = n_X = ' + texNum(n, 2) + '$ mol $\\Rightarrow m_{\\text{Br}_2} = ' + texNum(n, 2) + ' \\cdot 160 = ' + mBr2 + '$ g.'
    };
  });

  def('c4_alkyne_ag', 'ch4', 2, function (r) {
    var n = r.pick([0.05, 0.1, 0.15, 0.2]);
    var m = rnd(n * 240, 0);
    return {
      label: 'm_{\\downarrow}', unit: 'g', dec: 0,
      context: 'Cho $' + texNum(n, 2) + '$ mol acetylene ($\\text{HC}\\equiv\\text{CH}$) phản ứng hoàn toàn với dung dịch $\\text{AgNO}_3/\\text{NH}_3$ dư.',
      ask: 'Tính khối lượng kết tủa vàng nhạt $\\text{AgC}\\equiv\\text{CAg}$ ($M = 240$) thu được (g).',
      hint: 'Tỉ lệ $1$ acetylene : $1$ $\\text{Ag}_2\\text{C}_2$.',
      ans: D(m, 0),
      traps: [
        tr(D(rnd(n * 133, 0), 0), 'nhầm chỉ thế $1$ nguyên tử H ($M = 133$)'),
        tr(D(rnd(n * 216, 0), 0), 'nhầm với phản ứng tráng bạc tạo $2$ Ag ($M = 216$)'),
        tr(D(rnd(n * 108, 0), 0), 'chỉ tính khối lượng $1$ nguyên tử Ag')
      ],
      explanation: '$m_{\\text{Ag}_2\\text{C}_2} = ' + texNum(n, 2) + ' \\cdot 240 = ' + m + '$ g.'
    };
  });

  /* ===== Chương 5: Dẫn xuất halogen – Alcohol – Phenol ===== */
  def('c5_alcohol_na', 'ch5', 2, function (r) {
    var n = r.pick([0.1, 0.2, 0.3, 0.4, 0.5]);
    var isEthanol = r.chance(0.5);
    var M = isEthanol ? 46 : 32;
    var name = isEthanol ? 'ethanol ($\\text{C}_2\\text{H}_5\\text{OH}$, $M = 46$)' : 'methanol ($\\text{CH}_3\\text{OH}$, $M = 32$)';
    var mAlc = rnd(n * M, 1);
    var nH2 = rnd(n / 2, 2);
    return {
      label: 'n_{\\text{H}_2}', unit: 'mol', dec: 2,
      context: 'Cho $' + texNum(mAlc, 1) + '$ g ' + name + ' tác dụng hoàn toàn với kim loại Na dư.',
      ask: 'Tính số mol khí $\\text{H}_2$ bay ra (mol).',
      hint: 'Alcohol đơn chức: $n_{\\text{H}_2} = \\frac{1}{2} n_{\\text{alcohol}}$.',
      ans: D(nH2, 2),
      traps: [
        tr(D(n, 2), 'quên chia $2$ (tỉ lệ $1$ alcohol : $0{,}5$ $\\text{H}_2$)'),
        tr(D(rnd(n * 2, 2), 2), 'nhân đôi số mol alcohol'),
        tr(D(rnd(nH2 + 0.1, 2), 2), 'tính sai số mol ban đầu')
      ],
      explanation: '$n_{\\text{alcohol}} = ' + texNum(mAlc, 1) + '/' + M + ' = ' + texNum(n, 1) + '$ mol $\\Rightarrow n_{\\text{H}_2} = ' + texNum(nH2, 2) + '$ mol.'
    };
  });

  def('c5_phenol_br2', 'ch5', 2, function (r) {
    var n = r.pick([0.05, 0.1, 0.2, 0.3]);
    var mPh = rnd(n * 94, 1);
    var mBr2 = rnd(3 * n * 160, 0);
    return {
      label: 'm_{\\text{Br}_2}', unit: 'g', dec: 0,
      context: 'Cho $' + texNum(mPh, 1) + '$ g phenol ($\\text{C}_6\\text{H}_5\\text{OH}$, $M = 94$) phản ứng vừa đủ với nước bromine tạo kết tủa trắng 2,4,6-tribromophenol.',
      ask: 'Tính khối lượng $\\text{Br}_2$ ($M = 160$) đã phản ứng (g).',
      hint: 'Phenol phản ứng với $\\text{Br}_2$ theo tỉ lệ mol $1:3$.',
      ans: D(mBr2, 0),
      traps: [
        tr(D(rnd(n * 160, 0), 0), 'nhầm tỉ lệ $1:1$ như alkene'),
        tr(D(rnd(2 * n * 160, 0), 0), 'nhầm tỉ lệ $1:2$ như alkyne'),
        tr(D(rnd(n * 331, 0), 0), 'tính nhầm sang khối lượng kết tủa 2,4,6-tribromophenol')
      ],
      explanation: '$n_{\\text{phenol}} = ' + texNum(mPh, 1) + '/94 = ' + texNum(n, 2) + '$ mol $\\Rightarrow n_{\\text{Br}_2} = 3n \\Rightarrow m_{\\text{Br}_2} = ' + mBr2 + '$ g.'
    };
  });

  /* ===== Chương 6: Carbonyl – Carboxylic acid ===== */
  def('c6_tollens', 'ch6', 2, function (r) {
    var n = r.pick([0.05, 0.1, 0.15, 0.2, 0.25]);
    var isHcho = r.chance(0.4);
    var mult = isHcho ? 4 : 2;
    var mAg = rnd(n * mult * 108, 1);
    var name = isHcho ? 'methanal ($\\text{HCHO}$)' : 'ethanal ($\\text{CH}_3\\text{CHO}$)';
    return {
      label: 'm_{\\text{Ag}}', unit: 'g', dec: 1,
      context: 'Cho $' + texNum(n, 2) + '$ mol ' + name + ' phản ứng hoàn toàn với thuốc thử Tollens dư.',
      ask: 'Tính khối lượng Ag ($M = 108$) kết tủa (g).',
      hint: isHcho ? 'Riêng HCHO tráng bạc cho $4$ Ag!' : 'Aldehyde đơn chức (khác HCHO) cho $2$ Ag.',
      ans: D(mAg, 1),
      traps: [
        tr(D(rnd(n * (isHcho ? 2 : 4) * 108, 1), 1), isHcho ? 'quên ngoại lệ HCHO tạo $4$ Ag' : 'nhầm hệ số $4$ Ag của HCHO'),
        tr(D(rnd(n * 108, 1), 1), 'nhầm tỉ lệ $1:1$'),
        tr(D(rnd(mAg + 10.8, 1), 1), 'nhân sai khối lượng mol Ag')
      ],
      explanation: '$n_{\\text{Ag}} = ' + mult + ' \\cdot ' + texNum(n, 2) + ' \\Rightarrow m_{\\text{Ag}} = ' + texNum(mAg, 1) + '$ g.'
    };
  });

  def('c6_iodoform', 'ch6', 2, function (r) {
    var n = r.pick([0.02, 0.05, 0.1, 0.2]);
    var m = rnd(n * 394, 1);
    return {
      label: 'm_{\\text{CHI}_3}', unit: 'g', dec: 1,
      context: 'Thực hiện phản ứng iodoform hoàn toàn với $' + texNum(n, 2) + '$ mol acetone ($\\text{CH}_3\\text{COCH}_3$) bằng $\\text{I}_2/\\text{NaOH}$ dư.',
      ask: 'Tính khối lượng kết tủa vàng $\\text{CHI}_3$ ($M = 394$) thu được (g).',
      hint: 'Tỉ lệ $1$ acetone : $1$ $\\text{CHI}_3$.',
      ans: D(m, 1),
      traps: [
        tr(D(rnd(2 * n * 394, 1), 1), 'nhầm cả $2$ nhóm $\\text{CH}_3-$ đều tách thành $\\text{CHI}_3$'),
        tr(D(rnd(n * 254, 1), 1), 'nhầm với khối lượng $\\text{I}_2$ ($M = 254$)'),
        tr(D(rnd(n * 127, 1), 1), 'dùng $M(\\text{I}) = 127$')
      ],
      explanation: '$m_{\\text{CHI}_3} = ' + texNum(n, 2) + ' \\cdot 394 = ' + texNum(m, 1) + '$ g.'
    };
  });

  def('c6_ester', 'ch6', 2, function (r) {
    var n = r.pick([0.1, 0.2, 0.25, 0.5]);
    var h = r.pick([60, 75, 80, 90]);
    var mAcid = rnd(n * 60, 1);
    var mEst = rnd(n * 88 * (h / 100), 2);
    return {
      label: 'm_{\\text{ester}}', unit: 'g', dec: 2,
      context: 'Đun nóng $' + texNum(mAcid, 1) + '$ g acetic acid ($M = 60$) với ethanol dư (xt $\\text{H}_2\\text{SO}_4$ đặc, $t^\\circ$), hiệu suất $H = ' + h + '\\%$.',
      ask: 'Tính khối lượng ethyl acetate ($M = 88$) thu được (g).',
      hint: '$m_{\\text{ester}} = n_{\\text{acid}} \\cdot 88 \\cdot H$.',
      ans: D(mEst, 2),
      traps: [
        tr(D(rnd(n * 88, 2), 2), 'quên nhân hiệu suất $' + h + '\\%$'),
        tr(D(rnd((n * 88) / (h / 100), 2), 2), 'chia hiệu suất thay vì nhân'),
        tr(D(rnd(n * 60 * (h / 100), 2), 2), 'lấy nhầm $M(\\text{acid}) = 60$ thay vì $88$')
      ],
      explanation: '$n_{\\text{acid}} = ' + texNum(n, 2) + '$ mol $\\Rightarrow m = ' + texNum(n, 2) + ' \\cdot 88 \\cdot ' + texNum(h / 100, 2) + ' = ' + texNum(mEst, 2) + '$ g.'
    };
  });

  function isValidQuestion(q) {
    if (!q || !q.stem || !q.explanation) return false;
    if (q.type === 'mcq') {
      if (!q.options || q.options.length !== 4 || q.answer < 0 || q.answer > 3) return false;
      var s = {};
      for (var i = 0; i < 4; i++) {
        if (!q.options[i] || s[q.options[i]]) return false;
        s[q.options[i]] = 1;
      }
      return true;
    }
    if (q.type === 'short_answer') {
      return isFinite(Number(q.answer)) && String(q.answer).length <= 4;
    }
    if (q.type === 'true_false') {
      if (!q.statements || q.statements.length !== 4) return false;
      var t = 0;
      for (var k = 0; k < 4; k++) if (q.statements[k].answer) t++;
      return t >= 1 && t <= 3;
    }
    return false;
  }

  function distinctValues(core) {
    var vs = [core.ans].concat(core.traps), texs = {};
    for (var i = 0; i < vs.length; i++) {
      if (!isFinite(vs[i].v) || texs[vs[i].tex]) return false;
      texs[vs[i].tex] = 1;
      for (var j = i + 1; j < vs.length; j++) if (Math.abs(vs[i].v - vs[j].v) < 1e-9) return false;
    }
    return core.traps.length === 3;
  }

  function wrapMcq(core, r) {
    var opts = [{ tex: core.ans.tex, ok: true }];
    core.traps.forEach(function (t) { opts.push({ tex: t.tex, why: t.why }); });
    opts = r.shuffle(opts);
    var idx = -1, bad = [];
    opts.forEach(function (o, i) { if (o.ok) idx = i; else bad.push(LETTERS[i] + ': ' + o.why); });
    return {
      stem: core.context + ' ' + core.ask,
      options: opts.map(function (o) { return '$' + o.tex + unitTex(core.unit) + '$'; }),
      answer: idx,
      explanation: core.explanation + ' Chọn đáp án ' + LETTERS[idx] + '.',
      trap: 'Phương án nhiễu — ' + bad.join('; ') + '.'
    };
  }

  function wrapSa(core) {
    var v = rnd(core.ans.v, core.dec || 0);
    return {
      stem: core.context + ' ' + core.ask,
      unit: core.unit || '',
      answer: v,
      tolerance: Math.max(0.01, Math.abs(v) * 0.01),
      explanation: core.explanation + ' Đáp số: $' + texNum(v) + unitTex(core.unit) + '$.',
      trap: 'Lỗi hay gặp — ' + core.traps.map(function (t) { return t.why; }).join('; ') + '.'
    };
  }

  function wrapTf(core, r) {
    var v = core.ans.v, L = core.label, fl = Math.floor(v), ce = Math.ceil(v);
    var sts = [
      { text: '$' + L + ' = ' + core.ans.tex + '$', answer: true, explain: 'Đúng — kết quả tính chuẩn là $' + L + ' = ' + core.ans.tex + '$.' },
      { text: '$' + L + ' = ' + core.traps[0].tex + '$', answer: false, explain: 'Sai — kết quả này do ' + core.traps[0].why + '.' }
    ];
    if (r.chance(0.5)) sts.push({ text: '$' + L + ' \\gt ' + texNum(fl - 1) + '$', answer: true, explain: 'Đúng — vì $' + core.ans.tex + ' \\gt ' + texNum(fl - 1) + '$.' });
    else sts.push({ text: '$' + L + ' \\gt ' + texNum(ce + 1) + '$', answer: false, explain: 'Sai — vì $' + core.ans.tex + ' \\lt ' + texNum(ce + 1) + '$.' });
    if (r.chance(0.5)) sts.push({ text: '$' + L + ' \\lt ' + texNum(ce + 1) + '$', answer: true, explain: 'Đúng — vì $' + core.ans.tex + ' \\lt ' + texNum(ce + 1) + '$.' });
    else sts.push({ text: '$' + L + ' \\lt ' + texNum(fl) + '$', answer: false, explain: 'Sai — vì $' + core.ans.tex + ' \\ge ' + texNum(fl) + '$.' });
    sts = r.shuffle(sts);
    sts.forEach(function (s, i) { s.label = 'abcd'.charAt(i); });
    return {
      stem: core.context + ' Xét tính đúng sai của các mệnh đề sau' + (core.unit ? ' (đơn vị: ' + core.unit + ')' : '') + ':',
      statements: sts,
      explanation: core.explanation,
      trap: 'Lỗi hay gặp — ' + core.traps.map(function (t) { return t.why; }).join('; ') + '.'
    };
  }

  var TYPE_CODE = { mcq: 'm', true_false: 't', short_answer: 's' };
  function makeQuestion(d, type, seed, tag) {
    var r = makeRng(seed);
    for (var attempt = 0; attempt < 80; attempt++) {
      var core;
      try { core = d.build(r); } catch (e) { core = null; }
      if (!core || !core.ans || !isFinite(core.ans.v) || !distinctValues(core)) continue;
      var body = type === 'mcq' ? wrapMcq(core, r) : type === 'short_answer' ? wrapSa(core) : wrapTf(core, r);
      var q = {
        id: 'hv_' + d.id + '_' + TYPE_CODE[type] + '_' + seed.toString(36) + (tag ? '_' + tag : ''),
        chapterId: d.ch, type: type, difficulty: LV_LABEL[d.lv - 1],
        isGenerated: true, genKind: d.id, genSeed: seed,
        hint: core.hint || ''
      };
      Object.keys(body).forEach(function (k) { q[k] = body[k]; });
      if (isValidQuestion(q)) return q;
    }
    return null;
  }

  function generate(spec) {
    spec = spec || {};
    var type = spec.type || 'mcq';
    for (var i = 0; i < 40; i++) {
      var seed = spec.seed && i === 0 ? spec.seed : newSeed();
      var r = makeRng(seed ^ 0x9e3779b9);
      var pool = spec.ch ? CORES.filter(function (c) { return c.ch === spec.ch; }) : CORES;
      var d = spec.kind ? getDef(spec.kind) : r.pick(pool);
      var q = d && makeQuestion(d, type, seed, spec.tag);
      if (q) return q;
    }
    return null;
  }

  function reroll(q) {
    var type = q.type === 'essay' ? 'short_answer' : q.type;
    if (q.genKind) return generate({ type: type, kind: q.genKind });
    return generate({ type: type, ch: q.chapterId });
  }

  function adaptiveBatch(n, stats) {
    var w = ALL_CH.map(function (ch) {
      var s = (stats && stats[ch]) || { ok: 0, total: 0 };
      return s.total < 3 ? 1.5 : 1 + 4 * (1 - s.ok / s.total);
    });
    var sum = w.reduce(function (a, b) { return a + b; }, 0);
    var r = makeRng(newSeed()), types = ['mcq', 'true_false', 'short_answer', 'mcq', 'short_answer'], out = [];
    for (var i = 0; i < n; i++) {
      var x = r.next() * sum, ci = ALL_CH.length - 1;
      for (var k = 0; k < w.length; k++) { x -= w[k]; if (x <= 0) { ci = k; break; } }
      var q = generate({ type: types[i % types.length], ch: ALL_CH[ci], tag: String(i) });
      if (q) out.push(q);
    }
    return out;
  }

  function chapterBatch(ch, n) {
    var types = ['mcq', 'mcq', 'true_false', 'short_answer', 'short_answer'], out = [];
    for (var i = 0; i < n; i++) {
      var q = generate({ type: types[i % types.length], ch: ch, tag: String(i) });
      if (q) out.push(q);
    }
    return out;
  }

  var PRESETS = {
    A: { title: 'Đề 15 phút Hóa 11 (10 câu)', minutes: 15, chapters: ALL_CH, mcq: 6, tf: 1, sa: 3 },
    B: { title: 'Đề 50 phút · Giữa kì I (Ch.1–2)', minutes: 50, chapters: ['ch1', 'ch2'], mcq: 18, tf: 4, sa: 6 },
    C: { title: 'Đề 50 phút · Cuối kì I (Ch.1–3)', minutes: 50, chapters: ['ch1', 'ch2', 'ch3'], mcq: 18, tf: 4, sa: 6 },
    D: { title: 'Đề 50 phút · Giữa kì II (Ch.4–5)', minutes: 50, chapters: ['ch4', 'ch5'], mcq: 18, tf: 4, sa: 6 },
    E: { title: 'Đề 50 phút · Cuối kì II (Ch.1–6)', minutes: 50, chapters: ALL_CH, mcq: 18, tf: 4, sa: 6 },
    Z: { title: 'Đề tự thiết kế Hóa 11', minutes: 50, chapters: ALL_CH, mcq: 10, tf: 2, sa: 4 }
  };

  function composeQuestions(cfg, seed) {
    var r = makeRng(seed), qs = [], ctr = 0;
    [['mcq', cfg.mcq], ['true_false', cfg.tf], ['short_answer', cfg.sa]].forEach(function (pt) {
      var type = pt[0], n = pt[1], seq = [];
      while (seq.length < n) seq = seq.concat(r.shuffle(cfg.chapters));
      for (var i = 0; i < n; i++) {
        var pool = CORES.filter(function (c) { return c.ch === seq[i]; });
        var d = r.pick(pool.length ? pool : CORES);
        var q = makeQuestion(d, type, r.int(1, MAX_SEED - 1), 'e' + (ctr++));
        if (q) qs.push(q);
      }
    });
    return qs;
  }

  function composePreset(letter, seed) {
    var p = PRESETS[letter];
    if (!p) return null;
    seed = seed || newSeed();
    var code = makeCode(letter, seed);
    return { code: code, seed: seed, preset: letter, minutes: p.minutes, title: p.title + ' · ' + code, questions: composeQuestions(p, seed) };
  }

  function composeFromCode(codeStr) {
    var c = parseCode(codeStr);
    if (!c || !PRESETS[c.preset] || c.preset === 'Z') return null;
    return composePreset(c.preset, c.seed);
  }

  function composeCustom(spec) {
    var seed = spec.seed || newSeed();
    var code = makeCode('Z', seed);
    var cfg = { chapters: spec.chapters && spec.chapters.length ? spec.chapters : ALL_CH, mcq: spec.mcq || 0, tf: spec.tf || 0, sa: spec.sa || 0 };
    var qs = composeQuestions(cfg, seed);
    return { code: code, seed: seed, preset: 'Z', minutes: spec.minutes || 50, title: 'Đề tự tạo (' + qs.length + ' câu) · ' + code, questions: qs };
  }

  global.CHEM11_ENGINE = {
    MAX_SEED: MAX_SEED, cores: CORES, PRESETS: PRESETS,
    makeRng: makeRng, makeCode: makeCode, parseCode: parseCode,
    isValidQuestion: isValidQuestion, makeQuestion: makeQuestion,
    generate: generate, reroll: reroll,
    adaptiveBatch: adaptiveBatch, chapterBatch: chapterBatch,
    composePreset: composePreset, composeFromCode: composeFromCode, composeCustom: composeCustom
  };
})(typeof window !== 'undefined' ? window : globalThis);

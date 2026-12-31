/*
 * Vật Lí 11 · Kết nối tri thức — Engine tự sinh câu hỏi & đề thi vô hạn (100% client-side, offline).
 * 16 mẫu phủ 4 chương, PRNG Mulberry32 + mã đề #VL11-XXXXXX, đáp án nhiễu từ lỗi sai thật.
 * Xuất ra global.PHYS11_ENGINE.
 */
(function (global) {
  'use strict';

  var MAX_SEED = 60466176;
  var LETTERS = ['A', 'B', 'C', 'D'];
  var LV_LABEL = ['Nhận biết', 'Thông hiểu', 'Vận dụng'];
  var ALL_CH = ['ch1', 'ch2', 'ch3', 'ch4'];

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    var f = mulberry32(seed);
    return {
      next: f,
      int: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      chance: function (p) { return f() < p; },
      shuffle: function (arr) {
        var c = arr.slice();
        for (var i = c.length - 1; i > 0; i--) {
          var j = Math.floor(f() * (i + 1));
          var t = c[i]; c[i] = c[j]; c[j] = t;
        }
        return c;
      }
    };
  }

  function newSeed() { return 1 + Math.floor(Math.random() * (MAX_SEED - 1)); }
  function pad5(s) { while (s.length < 5) s = '0' + s; return s; }
  function makeCode(p, seed) { return '#VL11-' + p + pad5(seed.toString(36).toUpperCase()); }
  function parseCode(str) {
    var s = String(str || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.indexOf('VL11') === 0) s = s.slice(4);
    if (s.length !== 6) return null;
    var seed = parseInt(s.slice(1), 36);
    if (!isFinite(seed) || seed < 1 || seed >= MAX_SEED) return null;
    return { preset: s.charAt(0), seed: seed };
  }

  function rnd(v, dp) { var m = Math.pow(10, dp); return Math.round(v * m) / m; }
  function texNum(v, dp) {
    var x = dp == null ? v : rnd(v, dp);
    return String(x).replace('.', '{,}');
  }
  function unitTex(u) {
    if (!u) return '';
    if (u === 'cm/s^2') return '\\text{ cm/s}^2';
    if (u === '\\mu C') return '\\,\\mu\\text{C}';
    return '\\text{ ' + u + '}';
  }
  function D(v, dp, unit) {
    var x = rnd(v, dp);
    return { v: x, tex: texNum(x) + unitTex(unit) };
  }
  function tr(x, why) { x.why = why; return x; }

  var CORES = [];
  function def(id, ch, lv, build) { CORES.push({ id: id, ch: ch, lv: lv, build: build }); }
  function getDef(id) {
    for (var i = 0; i < CORES.length; i++) if (CORES[i].id === id) return CORES[i];
    return null;
  }

  /* ===== Chương 1: Dao động ===== */
  def('p1_vmax', 'ch1', 1, function (r) {
    var A = r.pick([2, 4, 5, 6, 8, 10]), w = r.pick([2, 4, 5, 10]);
    var vmax = w * A;
    return {
      label: 'v_{\\max}', unit: 'cm/s', dec: 0,
      context: 'Một vật dao động điều hòa với biên độ $A = ' + A + '$ cm và tần số góc $\\omega = ' + w + '$ rad/s.',
      ask: 'Tính tốc độ cực đại $v_{\\max}$ của vật (cm/s).',
      hint: 'Dùng $v_{\\max} = \\omega A$.',
      ans: D(vmax, 0),
      traps: [
        tr(D(w * w * A, 0), 'nhầm với gia tốc cực đại $a_{\\max} = \\omega^2 A$'),
        tr(D(2 * w * A, 0), 'nhầm biên độ với quỹ đạo $L = 2A$'),
        tr(D(w * A / 2, 1), 'chia đôi biên độ không cần thiết')
      ],
      explanation: '$v_{\\max} = \\omega A = ' + w + '\\cdot ' + A + ' = ' + vmax + '$ cm/s.'
    };
  });

  def('p1_amax', 'ch1', 2, function (r) {
    var A = r.pick([2, 4, 5, 8]), w = r.pick([2, 3, 4, 5]);
    var amax = w * w * A;
    return {
      label: 'a_{\\max}', unit: 'cm/s^2', dec: 0,
      context: 'Vật dao động điều hòa có $A = ' + A + '$ cm, tần số góc $\\omega = ' + w + '$ rad/s.',
      ask: 'Tính độ lớn gia tốc cực đại $a_{\\max}$ (cm/s$^2$).',
      hint: 'Dùng $a_{\\max} = \\omega^2 A$.',
      ans: D(amax, 0),
      traps: [
        tr(D(w * A, 0), 'quên bình phương $\\omega$ (tính nhầm $v_{\\max}$)'),
        tr(D(w * w * A / 2, 0), 'chia $2$ nhầm với công thức năng lượng'),
        tr(D(2 * w * A, 0), 'nhân $2\\omega A$ thay vì $\\omega^2 A$')
      ],
      explanation: '$a_{\\max} = \\omega^2 A = ' + w + '^2 \\cdot ' + A + ' = ' + amax + '$ cm/s$^2$.'
    };
  });

  def('p1_omega_T', 'ch1', 1, function (r) {
    var f = r.pick([0.5, 1, 2, 2.5, 4, 5]);
    var T = rnd(1 / f, 2);
    return {
      label: 'T', unit: 's', dec: 2,
      context: 'Một con lắc thực hiện dao động điều hòa với tần số $f = ' + texNum(f) + '$ Hz.',
      ask: 'Tính chu kì dao động $T$ (s).',
      hint: 'Chu kì và tần số nghịch đảo nhau: $T = \\frac{1}{f}$.',
      ans: D(T, 2),
      traps: [
        tr(D(f, 2), 'nhầm chu kì $T$ bằng tần số $f$'),
        tr(D(rnd(2 * Math.PI * f, 2), 2), 'nhầm chu kì với tần số góc $\\omega = 2\\pi f$'),
        tr(D(rnd(f / 2, 2), 2), 'chia đôi tần số')
      ],
      explanation: '$T = \\frac{1}{f} = \\frac{1}{' + texNum(f) + '} = ' + texNum(T) + '$ s.'
    };
  });

  def('p1_indep', 'ch1', 2, function (r) {
    var pp = r.pick([[3, 4, 5], [6, 8, 10]]);
    var x = pp[0], rV = pp[1], A = pp[2], w = r.pick([2, 4, 5]);
    var v = w * rV;
    return {
      label: '|v|', unit: 'cm/s', dec: 0,
      context: 'Vật dao động điều hòa với $A = ' + A + '$ cm, $\\omega = ' + w + '$ rad/s. Xét thời điểm vật có li độ $x = ' + x + '$ cm.',
      ask: 'Tính tốc độ $|v|$ của vật tại thời điểm đó (cm/s).',
      hint: 'Dùng hệ thức độc lập $A^2 = x^2 + \\frac{v^2}{\\omega^2}$.',
      ans: D(v, 0),
      traps: [
        tr(D(w * A, 0), 'lấy luôn tốc độ cực đại $v_{\\max} = \\omega A$'),
        tr(D(w * (A - x), 0), 'lấy $A - x$ thay vì $\\sqrt{A^2 - x^2}$'),
        tr(D(rV, 0), 'quên nhân với tần số góc $\\omega$')
      ],
      explanation: '$|v| = \\omega\\sqrt{A^2 - x^2} = ' + w + '\\sqrt{' + A + '^2 - ' + x + '^2} = ' + w + '\\cdot ' + rV + ' = ' + v + '$ cm/s.'
    };
  });

  def('p1_spring_W', 'ch1', 2, function (r) {
    var k = r.pick([20, 40, 50, 80, 100]), Acm = r.pick([2, 4, 5, 10]);
    var A = Acm / 100;
    var W = rnd(0.5 * k * A * A, 3);
    if (String(W).replace('.', ',').length > 4) return null;
    return {
      label: 'W', unit: 'J', dec: 3,
      context: 'Con lắc lò xo có độ cứng $k = ' + k + '$ N/m dao động với biên độ $A = ' + Acm + '$ cm.',
      ask: 'Tính cơ năng $W$ của con lắc (J).',
      hint: 'Đổi $A$ sang mét rồi dùng $W = \\frac{1}{2}kA^2$.',
      ans: D(W, 3),
      traps: [
        tr(D(k * A * A, 3), 'quên hệ số $\\frac{1}{2}$ trong $W = \\frac{1}{2}kA^2$'),
        tr(D(0.5 * k * A, 3), 'quên bình phương biên độ $A$'),
        tr(D(0.5 * k * Acm, 1), 'quên đổi cm sang m và quên bình phương')
      ],
      explanation: 'Đổi $A = ' + texNum(A) + '$ m. $W = \\frac{1}{2}kA^2 = \\frac{1}{2}\\cdot ' + k + '\\cdot ' + texNum(A) + '^2 = ' + texNum(W) + '$ J.'
    };
  });

  def('p1_cllx_T', 'ch1', 3, function (r) {
    // Chọn m/k = n^2/100 với pi^2 ≈ 10 => T = 2*sqrt(10)*(n/10) -> thay bằng chọn k = 40*m để w = 2*sqrt(10) -> tốt hơn dùng k = pi^2 * 4 * m
    var k = r.pick([40, 80, 100, 160]), m = r.pick([0.1, 0.25, 0.4, 0.5, 1]);
    var ratio = k / m;
    var w = Math.sqrt(ratio);
    if (Math.abs(w - Math.round(w)) > 1e-6) return null;
    return {
      label: '\\omega', unit: 'rad/s', dec: 0,
      context: 'Con lắc lò xo gồm vật nặng khối lượng $m = ' + texNum(m) + '$ kg gắn vào lò xo có độ cứng $k = ' + k + '$ N/m.',
      ask: 'Tính tần số góc $\\omega$ của dao động (rad/s).',
      hint: 'Dùng $\\omega = \\sqrt{\\frac{k}{m}}$ (kiểm tra $m$ theo kg).',
      ans: D(w, 0),
      traps: [
        tr(D(ratio, 0), 'quên lấy căn bậc hai'),
        tr(D(rnd(Math.sqrt(m / k), 2), 2), 'đảo ngược $\\sqrt{m/k}$'),
        tr(D(w * 2, 0), 'nhân thêm hệ số $2$')
      ],
      explanation: '$\\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{\\frac{' + k + '}{' + texNum(m) + '}} = ' + w + '$ rad/s.'
    };
  });

  /* ===== Chương 2: Sóng ===== */
  def('p2_lambda', 'ch2', 1, function (r) {
    var v = r.pick([12, 20, 30, 40, 60, 80]), f = r.pick([2, 4, 5, 10]);
    var lam = rnd(v / f, 2);
    return {
      label: '\\lambda', unit: 'cm', dec: 2,
      context: 'Một sóng cơ truyền với tốc độ $v = ' + v + '$ cm/s và tần số $f = ' + f + '$ Hz.',
      ask: 'Tính bước sóng $\\lambda$ (cm).',
      hint: 'Dùng $\\lambda = \\frac{v}{f}$.',
      ans: D(lam, 2),
      traps: [
        tr(D(v * f, 0), 'nhân $v\\cdot f$ thay vì chia $v/f$'),
        tr(D(rnd(f / v, 2), 2), 'đảo ngược $f/v$'),
        tr(D(rnd(v / (2 * f), 2), 2), 'chia thêm $2$')
      ],
      explanation: '$\\lambda = \\frac{v}{f} = \\frac{' + v + '}{' + f + '} = ' + texNum(lam) + '$ cm.'
    };
  });

  def('p2_interf_max', 'ch2', 2, function (r) {
    var lam = r.pick([2, 3, 4]), k = r.int(2, 5);
    var d = k * lam + r.pick([0.5, 1, 1.5]);
    if (d % lam === 0) return null;
    var nMax = 2 * Math.floor(d / lam) + 1;
    return {
      label: 'N', unit: 'vân', dec: 0,
      context: 'Trên mặt nước có hai nguồn sóng kết hợp cùng pha $S_1, S_2$ cách nhau $' + texNum(d) + '$ cm, bước sóng $\\lambda = ' + lam + '$ cm.',
      ask: 'Có bao nhiêu điểm cực đại giao thoa trên đoạn $S_1 S_2$?',
      hint: 'Điều kiện cực đại cùng pha: $-S_1S_2 < k\\lambda < S_1S_2$ với $k \\in \\mathbb{Z}$.',
      ans: D(nMax, 0),
      traps: [
        tr(D(nMax - 1, 0), 'bỏ sót vân cực đại trung tâm ($k = 0$)'),
        tr(D(Math.floor(d / lam), 0), 'chỉ đếm một nửa bên phải đường trung trực'),
        tr(D(nMax + 2, 0), 'đếm vượt thêm một cặp vân ngoài đoạn')
      ],
      explanation: 'Ta có $-\\frac{' + texNum(d) + '}{' + lam + '} < k < \\frac{' + texNum(d) + '}{' + lam + '}$, suy ra có $' + Math.floor(d / lam) + '$ vân mỗi bên và 1 vân trung tâm: $N = 2\\cdot ' + Math.floor(d / lam) + ' + 1 = ' + nMax + '$.'
    };
  });

  def('p2_young', 'ch2', 2, function (r) {
    var lamNm = r.pick([400, 480, 500, 600, 640, 720]); // um = lamNm/1000
    var D_m = r.pick([1, 1.5, 2, 2.5]);
    var a_mm = r.pick([1, 1.2, 1.5, 2]);
    var i_mm = rnd((lamNm / 1000) * D_m / a_mm, 2);
    if (String(i_mm).replace('.', ',').length > 4) return null;
    return {
      label: 'i', unit: 'mm', dec: 2,
      context: 'Thí nghiệm khe Young có $\\lambda = ' + lamNm + '$ nm, khoảng cách hai khe $a = ' + texNum(a_mm) + '$ mm, khoảng cách từ khe đến màn $D = ' + texNum(D_m) + '$ m.',
      ask: 'Tính khoảng vân $i$ trên màn (mm).',
      hint: 'Dùng $i = \\frac{\\lambda D}{a}$ (nhớ đổi $\\lambda$ ra $\\mu$m thì $i$ ra mm).',
      ans: D(i_mm, 2),
      traps: [
        tr(D(rnd((lamNm / 1000) * a_mm / D_m, 2), 2), 'đảo ngược vị trí $a$ và $D$'),
        tr(D(rnd(i_mm * 10, 2), 2), 'sai bậc lũy thừa đơn vị'),
        tr(D(rnd(i_mm / 2, 2), 2), 'nhầm khoảng vân với khoảng cách giữa 1 vân sáng và 1 vân tối kề')
      ],
      explanation: 'Đổi $\\lambda = ' + texNum(lamNm / 1000) + '\\,\\mu$m. $i = \\frac{\\lambda D}{a} = \\frac{' + texNum(lamNm / 1000) + '\\cdot ' + texNum(D_m) + '}{' + texNum(a_mm) + '} = ' + texNum(i_mm) + '$ mm.'
    };
  });

  def('p2_standing', 'ch2', 2, function (r) {
    var k = r.int(2, 6), lam = r.pick([10, 20, 30, 40]);
    var L = (k * lam) / 2;
    return {
      label: 'L', unit: 'cm', dec: 0,
      context: 'Một sợi dây hai đầu cố định có sóng dừng với $' + k + '$ bụng sóng, bước sóng $\\lambda = ' + lam + '$ cm.',
      ask: 'Tính chiều dài dây $L$ (cm).',
      hint: 'Hai đầu cố định: $L = k\\frac{\\lambda}{2}$ với $k$ là số bụng sóng.',
      ans: D(L, 0),
      traps: [
        tr(D(k * lam, 0), 'quên chia $2$ trong $L = k\\frac{\\lambda}{2}$'),
        tr(D((k - 1) * lam / 2, 0), 'nhầm số bụng với số bó trừ 1'),
        tr(D((k + 1) * lam / 2, 0), 'nhầm sang công thức nút sóng')
      ],
      explanation: 'Hai đầu cố định có $' + k + '$ bụng $\\Rightarrow L = ' + k + '\\cdot\\frac{' + lam + '}{2} = ' + L + '$ cm.'
    };
  });

  /* ===== Chương 3: Điện trường ===== */
  def('p3_coulomb', 'ch3', 2, function (r) {
    var q1 = r.pick([1, 2, 4]), q2 = r.pick([1, 2, 4]), rCm = r.pick([3, 6, 10, 30]);
    var rM = rCm / 100;
    var F = 9e9 * (q1 * 1e-6) * (q2 * 1e-6) / (rM * rM);
    var fr = rnd(F, 2);
    if (!isFinite(fr) || fr > 999 || String(fr).replace('.', ',').length > 4) return null;
    return {
      label: 'F', unit: 'N', dec: 2,
      context: 'Hai điện tích điểm $q_1 = ' + q1 + '\\,\\mu$C và $q_2 = ' + q2 + '\\,\\mu$C đặt trong chân không cách nhau $r = ' + rCm + '$ cm (lấy $k = 9\\cdot 10^9$).',
      ask: 'Tính độ lớn lực tương tác Coulomb $F$ (N).',
      hint: 'Đổi $\\mu$C $\\to 10^{-6}$ C, cm $\\to$ m rồi dùng $F = k\\frac{|q_1 q_2|}{r^2}$.',
      ans: D(fr, 2),
      traps: [
        tr(D(rnd(F * rM, 2), 2), 'quên bình phương khoảng cách $r$'),
        tr(D(rnd(F / 2, 2), 2), 'chia $2$ nhầm'),
        tr(D(rnd(F * 2, 2), 2), 'nhân đôi lực tác dụng')
      ],
      explanation: '$F = 9\\cdot 10^9\\cdot\\frac{' + q1 + '\\cdot 10^{-6}\\cdot ' + q2 + '\\cdot 10^{-6}}{' + texNum(rM) + '^2} = ' + texNum(fr) + '$ N.'
    };
  });

  def('p3_E_uniform', 'ch3', 1, function (r) {
    var U = r.pick([100, 200, 300, 400, 500]), dCm = r.pick([2, 4, 5, 10]);
    var E = U / (dCm / 100);
    if (E > 9999) return null;
    return {
      label: 'E', unit: 'V/m', dec: 0,
      context: 'Hai bản kim loại phẳng song song cách nhau $d = ' + dCm + '$ cm có hiệu điện thế $U = ' + U + '$ V.',
      ask: 'Tính cường độ điện trường đều $E$ giữa hai bản (V/m).',
      hint: 'Đổi $d$ sang mét rồi tính $E = \\frac{U}{d}$.',
      ans: D(E, 0),
      traps: [
        tr(D(U / dCm, 0), 'quên đổi khoảng cách $d$ từ cm sang m'),
        tr(D(U * (dCm / 100), 0), 'nhân $U\\cdot d$ thay vì chia'),
        tr(D(E / 2, 0), 'chia $2$ nhầm')
      ],
      explanation: 'Đổi $d = ' + texNum(dCm / 100) + '$ m. $E = \\frac{U}{d} = \\frac{' + U + '}{' + texNum(dCm / 100) + '} = ' + E + '$ V/m.'
    };
  });

  def('p3_cap_Q', 'ch3', 1, function (r) {
    var C = r.pick([2, 4, 5, 10, 20]), U = r.pick([10, 12, 20, 50, 100]);
    var Q = C * U;
    if (Q > 9999) return null;
    return {
      label: 'Q', unit: '\\mu C', dec: 0,
      context: 'Một tụ điện có điện dung $C = ' + C + '\\,\\mu$F được tích điện dưới hiệu điện thế $U = ' + U + '$ V.',
      ask: 'Tính điện tích $Q$ của tụ điện ($\\mu$C).',
      hint: 'Dùng $Q = CU$ (giữ $C$ theo $\\mu$F thì $Q$ ra $\\mu$C).',
      ans: D(Q, 0),
      traps: [
        tr(D(rnd(U / C, 2), 2), 'chia $U/C$ thay vì nhân'),
        tr(D(Q / 2, 0), 'nhầm với công thức năng lượng $\\frac{1}{2}CU^2$'),
        tr(D(rnd(C / U, 2), 2), 'chia $C/U$ thay vì nhân')
      ],
      explanation: '$Q = CU = ' + C + '\\cdot ' + U + ' = ' + Q + '\\,\\mu$C.'
    };
  });

  /* ===== Chương 4: Dòng điện & Mạch điện ===== */
  def('p4_ohm', 'ch4', 1, function (r) {
    var E = r.pick([6, 9, 12, 18, 24]), rt = r.pick([1, 2, 3]), R = r.pick([2, 3, 4, 5, 6, 9]);
    var I = E / (R + rt);
    var Ir = rnd(I, 2);
    if (String(Ir).replace('.', ',').length > 4) return null;
    return {
      label: 'I', unit: 'A', dec: 2,
      context: 'Một nguồn điện có suất điện động $\\mathcal{E} = ' + E + '$ V, điện trở trong $r = ' + rt + '\\,\\Omega$ mắc với điện trở ngoài $R = ' + R + '\\,\\Omega$.',
      ask: 'Tính cường độ dòng điện $I$ chạy trong mạch kín (A).',
      hint: 'Dùng định luật Ohm cho toàn mạch: $I = \\frac{\\mathcal{E}}{R + r}$.',
      ans: D(Ir, 2),
      traps: [
        tr(D(rnd(E / R, 2), 2), 'quên cộng điện trở trong $r$ của nguồn'),
        tr(D(rnd(E / (R - rt || 1), 2), 2), 'trừ $r$ thay vì cộng $r$'),
        tr(D(rnd((R + rt) / E, 2), 2), 'đảo ngược tử và mẫu')
      ],
      explanation: '$I = \\frac{\\mathcal{E}}{R + r} = \\frac{' + E + '}{' + R + ' + ' + rt + '} = ' + texNum(Ir) + '$ A.'
    };
  });

  def('p4_UN', 'ch4', 2, function (r) {
    var E = r.pick([12, 15, 18, 24]), rt = r.pick([1, 2]), I = r.pick([2, 3, 4]);
    var UN = E - I * rt;
    if (UN <= 0) return null;
    return {
      label: 'U_N', unit: 'V', dec: 0,
      context: 'Nguồn điện có $\\mathcal{E} = ' + E + '$ V, điện trở trong $r = ' + rt + '\\,\\Omega$ đang phát dòng điện $I = ' + I + '$ A ra mạch ngoài.',
      ask: 'Tính hiệu điện thế $U_N$ giữa hai cực của nguồn (V).',
      hint: 'Dùng $U_N = \\mathcal{E} - I\\cdot r$.',
      ans: D(UN, 0),
      traps: [
        tr(D(E + I * rt, 0), 'cộng $Ir$ thay vì trừ $Ir$'),
        tr(D(E, 0), 'bỏ qua độ giảm thế $Ir$ trong nguồn'),
        tr(D(I * rt, 0), 'chỉ tính độ giảm thế bên trong nguồn')
      ],
      explanation: '$U_N = \\mathcal{E} - Ir = ' + E + ' - ' + I + '\\cdot ' + rt + ' = ' + UN + '$ V.'
    };
  });

  def('p4_Pmax', 'ch4', 3, function (r) {
    var E = r.pick([6, 12, 18, 24]), rt = r.pick([1, 2, 3, 4]);
    var Pmax = (E * E) / (4 * rt);
    if (Math.abs(Pmax - Math.round(Pmax)) > 1e-6) return null;
    return {
      label: 'P_{\\max}', unit: 'W', dec: 0,
      context: 'Nguồn điện có suất điện động $\\mathcal{E} = ' + E + '$ V, điện trở trong $r = ' + rt + '\\,\\Omega$ mắc với biến trở $R$.',
      ask: 'Tính công suất tiêu thụ cực đại $P_{\\max}$ của mạch ngoài khi thay đổi $R$ (W).',
      hint: 'Công suất mạch ngoài đạt cực đại khi $R = r$, khi đó $P_{\\max} = \\frac{\\mathcal{E}^2}{4r}$.',
      ans: D(Pmax, 0),
      traps: [
        tr(D((E * E) / rt, 0), 'quên hệ số $4$ ở mẫu (tính công suất toàn phần khi đoản mạch)'),
        tr(D((E * E) / (2 * rt), 0), 'dùng $2r$ thay vì $4r$ ở mẫu'),
        tr(D(E / (2 * rt), 0), 'tính nhầm cường độ dòng điện cực đại thay vì công suất')
      ],
      explanation: 'Khi $R = r = ' + rt + '\\,\\Omega$: $P_{\\max} = \\frac{\\mathcal{E}^2}{4r} = \\frac{' + E + '^2}{4\\cdot ' + rt + '} = ' + Pmax + '$ W.'
    };
  });

  /* ---------- Validation & Packaging ---------- */
  var BAD = /NaN|undefined|Infinity|null|\+ -|- -|\+ \+/;
  function collect(o, out) {
    if (typeof o === 'string') out.push(o);
    else if (Array.isArray(o)) o.forEach(function (x) { collect(x, out); });
    else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { collect(o[k], out); });
    return out;
  }

  function isValidQuestion(q) {
    if (!q || !q.stem || !q.explanation) return false;
    var strs = collect(q, []);
    for (var i = 0; i < strs.length; i++) if (BAD.test(strs[i])) return false;
    if (q.type === 'mcq') {
      if (!q.options || q.options.length !== 4) return false;
      var seen = {};
      for (var j = 0; j < 4; j++) { if (seen[q.options[j]]) return false; seen[q.options[j]] = 1; }
      return q.answer >= 0 && q.answer < 4;
    }
    if (q.type === 'short_answer') {
      if (typeof q.answer !== 'number' || !isFinite(q.answer) || Math.abs(q.answer) > 9999) return false;
      return String(q.answer).replace('.', ',').length <= 4;
    }
    if (q.type === 'true_false') {
      if (!q.statements || q.statements.length !== 4) return false;
      var t = 0;
      for (var s = 0; s < 4; s++) if (q.statements[s].answer) t++;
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
    if (r.chance(0.5)) sts.push({ text: '$' + L + ' > ' + texNum(fl - 1) + '$', answer: true, explain: 'Đúng — vì $' + core.ans.tex + ' > ' + texNum(fl - 1) + '$.' });
    else sts.push({ text: '$' + L + ' > ' + texNum(ce + 1) + '$', answer: false, explain: 'Sai — vì $' + core.ans.tex + ' < ' + texNum(ce + 1) + '$.' });
    if (r.chance(0.5)) sts.push({ text: '$' + L + ' < ' + texNum(ce + 1) + '$', answer: true, explain: 'Đúng — vì $' + core.ans.tex + ' < ' + texNum(ce + 1) + '$.' });
    else sts.push({ text: '$' + L + ' < ' + texNum(fl) + '$', answer: false, explain: 'Sai — vì $' + core.ans.tex + ' \\ge ' + texNum(fl) + '$.' });
    sts = r.shuffle(sts);
    sts.forEach(function (s, i) { s.label = 'abcd'.charAt(i); });
    return {
      stem: core.context + ' Xét tính đúng sai của các mệnh đề sau (đơn vị: ' + (core.unit || 'SI') + '):',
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
        id: 'pv_' + d.id + '_' + TYPE_CODE[type] + '_' + seed.toString(36) + (tag ? '_' + tag : ''),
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
    A: { title: 'Đề 15 phút Vật Lí (10 câu)', minutes: 15, chapters: ALL_CH, mcq: 6, tf: 1, sa: 3 },
    B: { title: 'Đề 50 phút · Giữa kì I (Ch.1)', minutes: 50, chapters: ['ch1'], mcq: 12, tf: 4, sa: 6 },
    C: { title: 'Đề 50 phút · Cuối kì I (Ch.1–2)', minutes: 50, chapters: ['ch1', 'ch2'], mcq: 12, tf: 4, sa: 6 },
    D: { title: 'Đề 50 phút · Giữa kì II (Ch.3)', minutes: 50, chapters: ['ch3'], mcq: 12, tf: 4, sa: 6 },
    E: { title: 'Đề 50 phút · Cuối kì II (Ch.1–4)', minutes: 50, chapters: ALL_CH, mcq: 12, tf: 4, sa: 6 },
    Z: { title: 'Đề tự thiết kế Vật Lí', minutes: 45, chapters: ALL_CH, mcq: 6, tf: 2, sa: 4 }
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
    return { code: code, seed: seed, preset: 'Z', minutes: spec.minutes || 45, title: 'Đề tự tạo (' + qs.length + ' câu) · ' + code, questions: qs };
  }

  global.PHYS11_ENGINE = {
    MAX_SEED: MAX_SEED, cores: CORES, PRESETS: PRESETS,
    makeRng: makeRng, makeCode: makeCode, parseCode: parseCode,
    isValidQuestion: isValidQuestion, makeQuestion: makeQuestion,
    generate: generate, reroll: reroll,
    adaptiveBatch: adaptiveBatch, chapterBatch: chapterBatch,
    composePreset: composePreset, composeFromCode: composeFromCode, composeCustom: composeCustom
  };
})(typeof window !== 'undefined' ? window : globalThis);

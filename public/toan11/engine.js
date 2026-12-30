/*
 * Toán 11 KNTT — Lõi sinh câu hỏi & đề thi vô hạn (100% client-side, offline, không AI/API).
 * Xuất ra global.MATH11_ENGINE. Mọi câu sinh ra đều có số liệu, đáp án nhiễu và lời giải khớp nhau.
 */
(function (global) {
  'use strict';

  var MAX_SEED = 60466176; // 36^5
  var LETTERS = ['A', 'B', 'C', 'D'];
  var LV_LABEL = ['Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
  var ALL_CH = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'];

  /* ---------- PRNG & mã đề ---------- */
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

  function makeCode(presetChar, seed) {
    return '#T11-' + presetChar + pad5(seed.toString(36).toUpperCase());
  }

  function parseCode(str) {
    var s = String(str || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.indexOf('T11') === 0) s = s.slice(3);
    if (s.length !== 6) return null;
    var seed = parseInt(s.slice(1), 36);
    if (!isFinite(seed) || seed < 1 || seed >= MAX_SEED) return null;
    return { preset: s.charAt(0), seed: seed };
  }

  /* ---------- Thư viện biểu thức ---------- */
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  function simplifyFraction(n, d) {
    if (d === 0 || !isFinite(n) || !isFinite(d)) return 'NaN';
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    n /= g; d /= g;
    if (n === 0) return '0';
    if (d === 1) return String(n);
    return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}';
  }

  function simplifySqrt(n) {
    if (n < 0 || !isFinite(n)) return 'NaN';
    if (n === 0) return '0';
    var a = 1, b = n;
    for (var f = 2; f * f <= b; f++) {
      while (b % (f * f) === 0) { a *= f; b /= f * f; }
    }
    if (b === 1) return String(a);
    return (a === 1 ? '' : String(a)) + '\\sqrt{' + b + '}';
  }

  function co(k) { return k === 1 ? '' : k === -1 ? '-' : String(k); }

  // coeffs từ bậc cao xuống thấp: formatPoly([1,-3,0],'x') -> "x^{2} - 3x"
  function formatPoly(c, v) {
    v = v || 'x';
    var deg = c.length - 1, out = '';
    for (var i = 0; i < c.length; i++) {
      var k = c[i], p = deg - i;
      if (!k) continue;
      var abs = Math.abs(k), body;
      if (p === 0) body = String(abs);
      else body = (abs === 1 ? '' : String(abs)) + v + (p > 1 ? '^{' + p + '}' : '');
      if (out === '') out = (k < 0 ? '-' : '') + body;
      else out += (k < 0 ? ' - ' : ' + ') + body;
    }
    return out || '0';
  }

  // a s1 + b s2 (a khác 0)
  function lc(a, s1, b, s2) {
    var out = co(a) + s1;
    if (b > 0) out += ' + ' + (b === 1 ? '' : b) + s2;
    else if (b < 0) out += ' - ' + (b === -1 ? '' : -b) + s2;
    return out;
  }

  function par(n) { return n < 0 ? '(' + n + ')' : String(n); }
  function rnd(v, dp) { var m = Math.pow(10, dp); return Math.round(v * m) / m; }
  function texNum(v, dp) {
    var x = dp == null ? v : rnd(v, dp);
    return String(x).replace('.', '{,}');
  }

  // Giá trị có sẵn tex: F = phân số tối giản, D = số thập phân làm tròn
  function F(n, d) {
    if (d === 0) return { v: NaN, tex: 'NaN' };
    return { v: n / d, tex: simplifyFraction(n, d) };
  }
  function D(v, dp) {
    var x = rnd(v, dp);
    return { v: x, tex: texNum(x) };
  }
  function tr(x, why) { x.why = why; return x; }

  /* ---------- Đăng ký generator ---------- */
  var CORES = [];
  function def(id, ch, lv, build) { CORES.push({ id: id, ch: ch, lv: lv, build: build }); }
  function getDef(id) {
    for (var i = 0; i < CORES.length; i++) if (CORES[i].id === id) return CORES[i];
    return null;
  }

  /* ===== Chương I ===== */
  def('c1_tan_ratio', 'ch1', 2, function (r) {
    var t = r.pick([-4, -3, -2, 2, 3, 4]);
    var a = r.int(1, 4), b = r.int(-4, 4), c = r.int(1, 3), d = r.int(-3, 3);
    if (!b || !d) return null;
    var num = a * t + b, den = c * t + d;
    if (den === 0 || num === 0) return null;
    var ex = '\\frac{' + lc(a, '\\sin\\alpha', b, '\\cos\\alpha') + '}{' + lc(c, '\\sin\\alpha', d, '\\cos\\alpha') + '}';
    var ans = F(num, den);
    return {
      label: 'A', dec: 2,
      context: 'Cho $\\tan\\alpha = ' + t + '$ và biểu thức $A = ' + ex + '$.',
      ask: 'Tính giá trị của $A$.',
      hint: 'Chia cả tử và mẫu cho $\\cos\\alpha \\ne 0$ để đưa về $\\tan\\alpha$.',
      ans: ans,
      traps: [
        tr(F(a * t - b, den), 'đổi dấu hạng tử chứa $\\cos\\alpha$ ở tử'),
        tr(F(a + b, c + d), 'thay $\\tan\\alpha = 1$ thay vì giá trị đã cho'),
        tr(F(num, c * t - d), 'đổi dấu hạng tử chứa $\\cos\\alpha$ ở mẫu')
      ],
      explanation: 'Chia tử và mẫu cho $\\cos\\alpha$: $A = \\frac{' + a + '\\tan\\alpha ' + (b < 0 ? '- ' : '+ ') + Math.abs(b) + '}{' + c + '\\tan\\alpha ' + (d < 0 ? '- ' : '+ ') + Math.abs(d) + '} = \\frac{' + a + '\\cdot ' + par(t) + (b < 0 ? ' - ' : ' + ') + Math.abs(b) + '}{' + c + '\\cdot ' + par(t) + (d < 0 ? ' - ' : ' + ') + Math.abs(d) + '} = \\frac{' + num + '}{' + den + '} = ' + ans.tex + '$.',
      trap: ''
    };
  });

  def('c1_range', 'ch1', 1, function (r) {
    var a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = r.int(-3, 3), w = r.int(2, 4);
    var ph = r.pick(['\\frac{\\pi}{3}', '\\frac{\\pi}{6}', '\\frac{\\pi}{4}']);
    var A = Math.abs(a);
    var fx = co(a) + '\\sin\\left(' + w + 'x + ' + ph + '\\right)' + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + (-b) : '');
    return {
      label: 'M', dec: 0,
      context: 'Cho hàm số $y = ' + fx + '$. Gọi $M$ là giá trị lớn nhất của hàm số.',
      ask: 'Tính $M$.',
      hint: 'Dùng $-1 \\le \\sin(\\cdot) \\le 1$ và chú ý hệ số $a$ có thể âm.',
      ans: D(A + b, 0),
      traps: [
        tr(D(A, 0), 'quên cộng hằng số $' + b + '$'),
        tr(D(b - A, 0), 'nhầm với giá trị nhỏ nhất'),
        tr(D(2 * A + b, 0), 'nhầm biên độ thành $2|a|$')
      ],
      explanation: 'Vì $-1 \\le \\sin\\left(' + w + 'x + ' + ph + '\\right) \\le 1$ nên $y_{\\max} = |' + a + '| + ' + par(b) + ' = ' + (A + b) + '$.'
    };
  });

  def('c1_period_k', 'ch1', 1, function (r) {
    var w = r.pick([3, 4, 5, 6]);
    var fn = r.pick(['\\sin', '\\cos']);
    return {
      label: 'k', dec: 2,
      context: 'Hàm số $y = ' + fn + '\\left(' + w + 'x - \\frac{\\pi}{3}\\right)$ tuần hoàn với chu kì $T = k\\pi$.',
      ask: 'Tìm $k$.',
      hint: 'Chu kì của $y = \\sin(\\omega x + \\varphi)$ là $T = \\frac{2\\pi}{|\\omega|}$.',
      ans: F(2, w),
      traps: [
        tr(F(1, w), 'quên hệ số $2$ trong $T = \\frac{2\\pi}{\\omega}$'),
        tr(F(2 * w, 1), 'viết nhầm $T = 2\\pi\\omega$'),
        tr(F(w, 2), 'đảo ngược tử và mẫu')
      ],
      explanation: '$T = \\frac{2\\pi}{' + w + '} = ' + simplifyFraction(2, w) + '\\pi$ nên $k = ' + simplifyFraction(2, w) + '$.'
    };
  });

  def('c1_count_sin', 'ch1', 2, function (r) {
    var m = r.pick([
      { tex: '\\frac{1}{2}', z: false }, { tex: '-\\frac{1}{2}', z: false },
      { tex: '\\frac{\\sqrt{3}}{2}', z: false }, { tex: '-\\frac{\\sqrt{2}}{2}', z: false },
      { tex: '0', z: true }
    ]);
    var n = r.int(1, 4);
    var ans = m.z ? 2 * n + 1 : 2 * n;
    var traps = m.z
      ? [tr(D(2 * n, 0), 'bỏ sót một trong hai đầu mút của đoạn'), tr(D(4 * n + 1, 0), 'đếm gấp đôi số nghiệm'), tr(D(n, 0), 'chỉ đếm một nghiệm mỗi chu kì')]
      : [tr(D(2 * n + 1, 0), 'cộng thêm một nghiệm ở biên'), tr(D(n, 0), 'chỉ đếm một nghiệm mỗi chu kì'), tr(D(4 * n, 0), 'đếm gấp đôi số nghiệm')];
    return {
      label: 'N', dec: 0,
      context: 'Gọi $N$ là số nghiệm của phương trình $\\sin x = ' + m.tex + '$ trên đoạn $[0; ' + (2 * n) + '\\pi]$.',
      ask: 'Tính $N$.',
      hint: 'Trong mỗi chu kì $2\\pi$, đường $y = m$ cắt đồ thị $y = \\sin x$ tại mấy điểm?',
      ans: D(ans, 0),
      traps: traps,
      explanation: 'Đoạn $[0; ' + (2 * n) + '\\pi]$ gồm ' + n + ' chu kì. ' + (m.z ? 'Mỗi chu kì có 2 nghiệm và nghiệm $x = 0$, $x = ' + (2 * n) + '\\pi$ đều thuộc đoạn nên $N = 2\\cdot ' + n + ' + 1 = ' + ans + '$.' : 'Mỗi chu kì có đúng 2 nghiệm phân biệt nên $N = 2\\cdot ' + n + ' = ' + ans + '$.')
    };
  });

  /* ===== Chương II ===== */
  def('c2_csc_find', 'ch2', 2, function (r) {
    var u1 = r.int(-6, 8), d = r.pick([-4, -3, -2, -1, 2, 3, 4, 5]);
    var a = r.int(2, 5), b = r.int(6, 9), p = r.int(10, 15);
    var ua = u1 + (a - 1) * d, ub = u1 + (b - 1) * d;
    var up = u1 + (p - 1) * d;
    var dWrong = (ub - ua) / (b - a + 1);
    return {
      label: 'u_{' + p + '}', dec: 2,
      context: 'Cho cấp số cộng $(u_n)$ có $u_{' + a + '} = ' + ua + '$ và $u_{' + b + '} = ' + ub + '$.',
      ask: 'Tính $u_{' + p + '}$.',
      hint: 'Lập hệ từ $u_n = u_1 + (n-1)d$ rồi tìm $d$ trước.',
      ans: D(up, 0),
      traps: [
        tr(D(u1 + p * d, 2), 'dùng $u_n = u_1 + nd$ thay vì $(n-1)d$'),
        tr(D(u1 + (p - 2) * d, 2), 'dùng $(n-2)d$ thay vì $(n-1)d$'),
        tr(D(ua + (p - a) * dWrong, 2), 'chia sai công sai cho $' + (b - a + 1) + '$ thay vì $' + (b - a) + '$')
      ],
      explanation: 'Ta có $u_{' + b + '} - u_{' + a + '} = ' + (b - a) + 'd$ nên $d = \\frac{' + ub + ' - ' + par(ua) + '}{' + (b - a) + '} = ' + d + '$. Suy ra $u_1 = ' + ua + ' - ' + (a - 1) + '\\cdot ' + par(d) + ' = ' + u1 + '$. Vậy $u_{' + p + '} = ' + u1 + ' + ' + (p - 1) + '\\cdot ' + par(d) + ' = ' + up + '$.'
    };
  });

  def('c2_csn_sum', 'ch2', 2, function (r) {
    var u1 = r.int(1, 4), q = r.pick([-2, 2, 3]), n = r.int(4, 6);
    var qn = Math.pow(q, n);
    var s = u1 * (qn - 1) / (q - 1);
    return {
      label: 'S_{' + n + '}', dec: 0,
      context: 'Cho cấp số nhân $(u_n)$ có $u_1 = ' + u1 + '$ và công bội $q = ' + q + '$. Gọi $S_{' + n + '}$ là tổng ' + n + ' số hạng đầu tiên.',
      ask: 'Tính $S_{' + n + '}$.',
      hint: 'Dùng $S_n = u_1\\cdot\\frac{q^n - 1}{q - 1}$ với $q \\ne 1$.',
      ans: D(s, 0),
      traps: [
        tr(D(u1 * qn, 0), 'lấy $u_1 q^n$ (số hạng thứ $n+1$) thay vì tổng'),
        tr(D(u1 * (qn - 1), 0), 'quên chia cho $q - 1$'),
        tr(D(u1 * (Math.pow(q, n - 1) - 1) / (q - 1), 2), 'dùng $q^{n-1}$ thay vì $q^n$ trong tử')
      ],
      explanation: '$S_{' + n + '} = u_1\\cdot\\frac{q^{' + n + '} - 1}{q - 1} = ' + u1 + '\\cdot\\frac{' + par(q) + '^{' + n + '} - 1}{' + par(q) + ' - 1} = ' + u1 + '\\cdot\\frac{' + (qn - 1) + '}{' + (q - 1) + '} = ' + s + '$.'
    };
  });

  def('c2_csn_inf', 'ch2', 2, function (r) {
    var u1 = r.pick([2, 3, 4, 6, 8, 9, 12]), k = r.pick([2, 3, 4]), s = r.pick([-1, 1]);
    var qTex = (s < 0 ? '-' : '') + '\\frac{1}{' + k + '}';
    return {
      label: 'S', dec: 2,
      context: 'Cho cấp số nhân lùi vô hạn có số hạng đầu $u_1 = ' + u1 + '$ và công bội $q = ' + qTex + '$. Đặt $S = u_1 + u_2 + u_3 + \\cdots$.',
      ask: 'Tính $S$.',
      hint: 'Vì $|q| < 1$ nên $S = \\frac{u_1}{1 - q}$.',
      ans: F(u1 * k, k - s),
      traps: [
        tr(F(u1 * k, k + s), 'dùng $1 + q$ thay vì $1 - q$ ở mẫu'),
        tr(F(u1 * (k - s), k), 'nhân với $1 - q$ thay vì chia'),
        tr(F(-u1 * k, k - s), 'dùng $\\frac{u_1}{q - 1}$ làm sai dấu')
      ],
      explanation: '$S = \\frac{u_1}{1 - q} = \\frac{' + u1 + '}{1 - ' + par2(qTex) + '} = ' + simplifyFraction(u1 * k, k - s) + '$.'
    };
  });
  function par2(t) { return t.charAt(0) === '-' ? '\\left(' + t + '\\right)' : t; }

  def('c2_seats', 'ch2', 2, function (r) {
    var a = r.int(10, 20), d = r.pick([2, 3, 4]), n = r.pick([8, 10, 12, 15]);
    var s = n * (2 * a + (n - 1) * d) / 2;
    return {
      label: 'S', dec: 0,
      context: 'Một hội trường có hàng ghế đầu tiên gồm ' + a + ' ghế, mỗi hàng phía sau nhiều hơn hàng liền trước ' + d + ' ghế. Hội trường có ' + n + ' hàng ghế. Gọi $S$ là tổng số ghế.',
      ask: 'Tính $S$.',
      hint: 'Số ghế mỗi hàng lập thành cấp số cộng với $u_1 = ' + a + '$, $d = ' + d + '$.',
      ans: D(s, 0),
      traps: [
        tr(D(n * (2 * a + (n - 1) * d), 0), 'quên chia cho $2$ trong $S_n = \\frac{n[2u_1 + (n-1)d]}{2}$'),
        tr(D(n * (2 * a + n * d) / 2, 1), 'dùng $nd$ thay vì $(n-1)d$'),
        tr(D(a + (n - 1) * d, 0), 'chỉ tính số ghế của hàng cuối')
      ],
      explanation: '$S_{' + n + '} = \\frac{' + n + '\\left[2\\cdot ' + a + ' + ' + (n - 1) + '\\cdot ' + d + '\\right]}{2} = ' + s + '$ (ghế).'
    };
  });

  /* ===== Chương III ===== */
  var STAT_SCEN = [
    { t: 'thời gian tự học ở nhà mỗi ngày (đơn vị: phút) của các học sinh lớp 11', a0: [0, 10, 20], h: [10] },
    { t: 'điểm bài kiểm tra định kì của một khối học sinh (thang 100)', a0: [50], h: [10] },
    { t: 'quãng đường chạy buổi sáng (đơn vị: km) trong một tháng của một nhóm người', a0: [2, 4], h: [1, 2] },
    { t: 'mức lương tháng (đơn vị: triệu đồng) của nhân viên một công ty', a0: [6, 8, 10], h: [2, 3] },
    { t: 'cân nặng (đơn vị: kg) của học sinh một lớp', a0: [40, 45], h: [5] },
    { t: 'thời gian chờ xe buýt (đơn vị: phút) tại một bến xe', a0: [0, 5], h: [4, 5] }
  ];

  function splitFreq(r, n, k) {
    var w = [], s = 0, i;
    for (i = 0; i < k; i++) { w[i] = r.int(2, 9); s += w[i]; }
    var f = [], t = 0;
    for (i = 0; i < k; i++) { f[i] = Math.max(1, Math.floor(n * w[i] / s)); t += f[i]; }
    var j = 0;
    while (t < n) { f[j % k]++; t++; j += 2; }
    while (t > n) {
      var mi = 0;
      for (i = 1; i < k; i++) if (f[i] > f[mi]) mi = i;
      f[mi]--; t--;
    }
    return f;
  }

  function freqTable(groups) {
    var head = '<th>Nhóm</th>', row = '<td class="row-head">Tần số</td>';
    groups.forEach(function (g) {
      head += '<th>$[' + g.a + '; ' + g.b + ')$</th>';
      row += '<td>$' + g.n + '$</td>';
    });
    return '<table class="stats-table"><thead><tr>' + head + '</tr></thead><tbody><tr>' + row + '</tr></tbody></table>';
  }

  def('c3_stats', 'ch3', 3, function (r) {
    var sc = r.pick(STAT_SCEN), a0 = r.pick(sc.a0), h = r.pick(sc.h);
    var n = r.pick([20, 40, 50, 60, 80, 100]);
    var f = splitFreq(r, n, 5), groups = [], i;
    for (i = 0; i < 5; i++) groups.push({ a: a0 + i * h, b: a0 + (i + 1) * h, n: f[i], h: h, mid: a0 + (i + 0.5) * h });
    var mx = 0;
    for (i = 1; i < 5; i++) if (f[i] > f[mx]) mx = i;
    for (i = 0; i < 5; i++) if (i !== mx && f[i] === f[mx]) return null;

    function quant(rr) {
      var target = rr * n / 4, cum = 0;
      for (var j = 0; j < 5; j++) {
        if (cum + groups[j].n >= target) {
          var g = groups[j];
          return { g: g, C: cum, target: target, val: g.a + (target - cum) / g.n * h };
        }
        cum += groups[j].n;
      }
      return null;
    }
    var ask = r.pick(['mean', 'median', 'q1', 'q3', 'mode']);
    var label, nameVi, ans, traps, expl;
    var sum = 0;
    groups.forEach(function (g) { sum += g.n * g.mid; });
    var mean = sum / n;

    if (ask === 'mean') {
      label = '\\bar{x}'; nameVi = 'số trung bình cộng $\\bar{x}$';
      var lo = 0, up = 0, un = 0;
      groups.forEach(function (g) { lo += g.n * g.a; up += g.n * g.b; un += g.mid; });
      ans = D(mean, 1);
      traps = [
        tr(D(lo / n, 1), 'dùng đầu mút trái làm giá trị đại diện'),
        tr(D(up / n, 1), 'dùng đầu mút phải làm giá trị đại diện'),
        tr(D(un / 5, 1), 'lấy trung bình các giá trị đại diện mà quên nhân tần số')
      ];
      expl = 'Giá trị đại diện các nhóm: ' + groups.map(function (g) { return '$' + texNum(g.mid) + '$'; }).join('; ') + '. $\\bar{x} = \\frac{' + groups.map(function (g) { return g.n + '\\cdot ' + texNum(g.mid); }).join(' + ') + '}{' + n + '} = \\frac{' + texNum(sum) + '}{' + n + '} \\approx ' + ans.tex + '$.';
    } else if (ask === 'mode') {
      label = 'M_o'; nameVi = 'mốt $M_o$';
      var g0 = groups[mx], np = mx > 0 ? groups[mx - 1].n : 0, nn = mx < 4 ? groups[mx + 1].n : 0;
      var den = (g0.n - np) + (g0.n - nn);
      if (den <= 0) return null;
      var mo = g0.a + (g0.n - np) / den * h;
      ans = D(mo, 1);
      traps = [
        tr(D(g0.mid, 1), 'lấy giá trị đại diện của nhóm có tần số lớn nhất'),
        tr(D(g0.a + (g0.n - nn) / den * h, 1), 'đổi chỗ $n_{m-1}$ và $n_{m+1}$ trong công thức'),
        tr(D(g0.a, 1), 'lấy đầu mút trái của nhóm chứa mốt')
      ];
      expl = 'Nhóm có tần số lớn nhất là $[' + g0.a + '; ' + g0.b + ')$ với $n_m = ' + g0.n + '$, $n_{m-1} = ' + np + '$, $n_{m+1} = ' + nn + '$. $M_o = ' + g0.a + ' + \\frac{' + g0.n + ' - ' + np + '}{(' + g0.n + ' - ' + np + ') + (' + g0.n + ' - ' + nn + ')}\\cdot ' + h + ' \\approx ' + ans.tex + '$.';
    } else {
      var rr = ask === 'median' ? 2 : ask === 'q1' ? 1 : 3;
      var Q = quant(rr), Qm = quant(2);
      if (!Q || !Qm) return null;
      label = ask === 'median' ? 'M_e' : ask === 'q1' ? 'Q_1' : 'Q_3';
      nameVi = ask === 'median' ? 'trung vị $M_e$' : ask === 'q1' ? 'tứ phân vị thứ nhất $Q_1$' : 'tứ phân vị thứ ba $Q_3$';
      ans = D(Q.val, 1);
      traps = [
        tr(D(Q.g.a + (Q.target - Q.C - Q.g.n) / Q.g.n * h, 1), 'lấy $C$ là tần số tích lũy đến hết nhóm chứa giá trị cần tìm'),
        ask === 'median' ? tr(D(Q.g.mid, 1), 'lấy giá trị đại diện của nhóm chứa trung vị') : tr(D(Qm.val, 1), 'dùng công thức của trung vị cho tứ phân vị'),
        tr(D(Q.g.a, 1), 'lấy đầu mút trái của nhóm chứa giá trị cần tìm')
      ];
      expl = 'Cỡ mẫu $n = ' + n + '$ nên $' + (rr === 2 ? '\\frac{n}{2}' : '\\frac{' + rr + 'n}{4}') + ' = ' + texNum(Q.target) + '$. Nhóm chứa giá trị cần tìm là $[' + Q.g.a + '; ' + Q.g.b + ')$ với $C = ' + Q.C + '$, $n_p = ' + Q.g.n + '$. $' + label + ' = ' + Q.g.a + ' + \\frac{' + texNum(Q.target) + ' - ' + Q.C + '}{' + Q.g.n + '}\\cdot ' + h + ' \\approx ' + ans.tex + '$.';
    }
    if (ans.v >= 100 || ans.v < 0) return null;
    return {
      label: label, dec: 1,
      context: 'Bảng sau thống kê ' + sc.t + ' (cỡ mẫu $n = ' + n + '$).',
      tableHtml: freqTable(groups),
      ask: 'Tính ' + nameVi + ' của mẫu số liệu ghép nhóm trên.',
      hint: 'Xác định nhóm chứa giá trị cần tìm, chú ý $C$ là tần số tích lũy của các nhóm đứng trước nhóm đó.',
      ans: ans, traps: traps, explanation: expl
    };
  });

  /* ===== Chương IV ===== */
  def('c4_section_area', 'ch4', 2, function (r) {
    var kp = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), p = kp[0], q = kp[1];
    var m = r.int(1, 6), s0 = q * q * m;
    return {
      label: 'S', dec: 0,
      context: 'Cho hình chóp $S.ABCD$ có diện tích đáy $ABCD$ bằng $' + s0 + '$ cm$^2$. Mặt phẳng $(\\alpha)$ song song với đáy và cắt cạnh $SA$ tại $M$ sao cho $SM = \\frac{' + p + '}{' + q + '}SA$. Gọi $S$ là diện tích thiết diện của hình chóp cắt bởi $(\\alpha)$ (đơn vị cm$^2$).',
      ask: 'Tính $S$.',
      hint: 'Thiết diện đồng dạng với đáy theo tỉ số $k = \\frac{SM}{SA}$, nên diện tích tỉ lệ $k^2$.',
      ans: D(p * p * m, 0),
      traps: [
        tr(D(p * q * m, 0), 'dùng tỉ số $k$ thay vì $k^2$ cho diện tích'),
        tr(D((q - p) * (q - p) * m, 0), 'lấy tỉ số $\\frac{MA}{SA}$ thay vì $\\frac{SM}{SA}$'),
        tr(D(s0, 0), 'cho thiết diện bằng diện tích đáy')
      ],
      explanation: 'Thiết diện đồng dạng với đáy theo tỉ số $k = \\frac{' + p + '}{' + q + '}$ nên $S = k^2 S_{ABCD} = \\frac{' + (p * p) + '}{' + (q * q) + '}\\cdot ' + s0 + ' = ' + (p * p * m) + '$ (cm$^2$).'
    };
  });

  def('c4_midline', 'ch4', 1, function (r) {
    var kp = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), p = kp[0], q = kp[1];
    var m = r.int(1, 5), bc = q * q * m;
    return {
      label: 'MN', dec: 0,
      context: 'Cho tứ diện $ABCD$ có $BC = ' + bc + '$ cm. Lấy $M \\in AB$, $N \\in AC$ sao cho $\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{' + p + '}{' + q + '}$. Gọi $MN$ là độ dài đoạn thẳng $MN$ (cm).',
      ask: 'Tính $MN$.',
      hint: 'Từ $\\frac{AM}{AB} = \\frac{AN}{AC}$ suy ra $MN \\parallel BC$ theo định lý Thales đảo.',
      ans: D(p * q * m, 0),
      traps: [
        tr(D((q - p) * q * m, 0), 'lấy tỉ số $\\frac{MB}{AB}$ thay vì $\\frac{AM}{AB}$'),
        tr(D(p * p * m, 0), 'dùng bình phương tỉ số cho độ dài'),
        tr(D(bc, 0), 'cho $MN = BC$')
      ],
      explanation: 'Do $\\frac{AM}{AB} = \\frac{AN}{AC}$ nên $MN \\parallel BC$ và $\\frac{MN}{BC} = \\frac{' + p + '}{' + q + '}$. Vậy $MN = \\frac{' + p + '}{' + q + '}\\cdot ' + bc + ' = ' + (p * q * m) + '$ (cm).'
    };
  });

  def('c4_trapezoid', 'ch4', 2, function (r) {
    var k = r.int(2, 4), m = r.int(1, 4), ac = (k + 1) * k * m;
    return {
      label: 'OA', dec: 1,
      context: 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang với $AB \\parallel CD$ và $AB = ' + k + 'CD$. Gọi $O = AC \\cap BD$ và biết $AC = ' + ac + '$ cm. Gọi $OA$ là độ dài đoạn $OA$ (cm).',
      ask: 'Tính $OA$.',
      hint: 'Hai tam giác $OAB$ và $OCD$ đồng dạng nên $\\frac{OA}{OC} = \\frac{AB}{CD}$.',
      ans: D(k * k * m, 1),
      traps: [
        tr(D(k * m, 1), 'tính nhầm thành $OC$'),
        tr(D(ac / k, 1), 'dùng $\\frac{OA}{AC} = \\frac{1}{k}$ thay vì $\\frac{k}{k+1}$'),
        tr(D(ac / 2, 1), 'cho $O$ là trung điểm của $AC$')
      ],
      explanation: 'Vì $AB \\parallel CD$ nên $\\frac{OA}{OC} = \\frac{AB}{CD} = ' + k + '$, suy ra $OA = \\frac{' + k + '}{' + (k + 1) + '}AC = \\frac{' + k + '}{' + (k + 1) + '}\\cdot ' + ac + ' = ' + (k * k * m) + '$ (cm).'
    };
  });

  /* ===== Chương V ===== */
  def('c5_lim_seq', 'ch5', 1, function (r) {
    var a = r.int(1, 6), d = r.int(1, 6);
    if (a === d) return null;
    var b = r.int(-5, 5), c = r.int(-5, 5), e = r.int(-5, 5), f = r.int(-5, 5);
    if (!e) return null;
    return {
      label: 'L', dec: 2,
      context: 'Cho $L = \\lim\\frac{' + formatPoly([a, b, c], 'n') + '}{' + formatPoly([d, e, f], 'n') + '}$.',
      ask: 'Tính $L$.',
      hint: 'Chia cả tử và mẫu cho $n^2$ (luỹ thừa bậc cao nhất).',
      ans: F(a, d),
      traps: [
        tr(F(d, a), 'đảo ngược tỉ số các hệ số bậc cao nhất'),
        tr(F(b, e), 'lấy tỉ số các hệ số bậc nhất'),
        tr(F(a + b + c, d + e + f), 'thay $n = 1$ vào biểu thức')
      ],
      explanation: 'Chia tử và mẫu cho $n^2$: $L = \\lim\\frac{' + a + ' + \\frac{' + b + '}{n} + \\frac{' + c + '}{n^2}}{' + d + ' + \\frac{' + e + '}{n} + \\frac{' + f + '}{n^2}} = \\frac{' + a + '}{' + d + '} = ' + simplifyFraction(a, d) + '$.'
    };
  });

  def('c5_lim_00', 'ch5', 2, function (r) {
    var m = r.int(1, 4), n = r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), x0 = r.pick([-3, -2, -1, 1, 2, 3]);
    var poly = formatPoly([m, n - m * x0, -n * x0], 'x'), L = m * x0 + n;
    return {
      label: 'L', dec: 0,
      context: 'Cho $L = \\lim_{x \\to ' + x0 + '}\\frac{' + poly + '}{' + formatPoly([1, -x0], 'x') + '}$.',
      ask: 'Tính $L$.',
      hint: 'Tử số có nghiệm $x = ' + x0 + '$ nên phân tích thành nhân tử chứa $(x - ' + par(x0) + ')$.',
      ans: D(L, 0),
      traps: [
        tr(D(n, 0), 'thay $x = 0$ thay vì $x = ' + x0 + '$ vào thừa số còn lại'),
        tr(D(m * x0 - n, 0), 'sai dấu của hằng số trong thừa số còn lại'),
        tr(D(-m * x0 + n, 0), 'sai dấu khi thay $x_0$')
      ],
      explanation: 'Phân tích $' + poly + ' = (' + formatPoly([1, -x0], 'x') + ')(' + formatPoly([m, n], 'x') + ')$. Với $x \\ne ' + x0 + '$: $L = \\lim_{x \\to ' + x0 + '}(' + formatPoly([m, n], 'x') + ') = ' + m + '\\cdot ' + par(x0) + ' + ' + par(n) + ' = ' + L + '$.'
    };
  });

  def('c5_lim_sqrt', 'ch5', 2, function (r) {
    var c = r.pick([2, 3, 4]), a = r.int(2, 6), x0 = r.int(1, 5), b = c * c - a * x0;
    return {
      label: 'L', dec: 2,
      context: 'Cho $L = \\lim_{x \\to ' + x0 + '}\\frac{\\sqrt{' + formatPoly([a, b], 'x') + '} - ' + c + '}{x - ' + x0 + '}$.',
      ask: 'Tính $L$.',
      hint: 'Nhân cả tử và mẫu với lượng liên hợp $\\sqrt{' + formatPoly([a, b], 'x') + '} + ' + c + '$.',
      ans: F(a, 2 * c),
      traps: [
        tr(F(1, 2 * c), 'quên hệ số $a = ' + a + '$ của $x$ trong căn'),
        tr(F(a, c), 'quên số $2$ ở mẫu khi $x \\to ' + x0 + '$'),
        tr(F(2 * a, c), 'nhân nhầm thêm $2$ ở tử')
      ],
      explanation: 'Nhân liên hợp: $L = \\lim\\frac{' + formatPoly([a, b], 'x') + ' - ' + (c * c) + '}{(x - ' + x0 + ')(\\sqrt{' + formatPoly([a, b], 'x') + '} + ' + c + ')} = \\lim\\frac{' + a + '}{\\sqrt{' + formatPoly([a, b], 'x') + '} + ' + c + '} = \\frac{' + a + '}{' + (2 * c) + '} = ' + simplifyFraction(a, 2 * c) + '$.'
    };
  });

  def('c5_lim_conj', 'ch5', 3, function (r) {
    var a = r.int(1, 3), b = r.pick([-8, -6, -4, -2, 2, 4, 6, 8]), c = r.int(1, 9);
    var rad = formatPoly([a * a, b, c], 'x');
    return {
      label: 'L', dec: 2,
      context: 'Cho $L = \\lim_{x \\to -\\infty}\\left(\\sqrt{' + rad + '} + ' + co(a) + 'x\\right)$.',
      ask: 'Tính $L$.',
      hint: 'Nhân liên hợp, chú ý khi $x \\to -\\infty$ thì $\\sqrt{x^2} = |x| = -x$.',
      ans: F(-b, 2 * a),
      traps: [
        tr(F(b, 2 * a), 'quên $\\sqrt{x^2} = -x$ khi $x \\to -\\infty$ nên sai dấu'),
        tr(F(-b, a), 'quên chia $2$ ở mẫu'),
        tr(F(b, a), 'sai dấu và quên chia $2$')
      ],
      explanation: 'Nhân liên hợp: $L = \\lim\\frac{' + rad + ' - ' + (a * a) + 'x^{2}}{\\sqrt{' + rad + '} - ' + co(a) + 'x} = \\lim\\frac{' + formatPoly([b, c], 'x') + '}{-x\\sqrt{' + a * a + ' + \\frac{' + b + '}{x} + \\frac{' + c + '}{x^2}} - ' + co(a) + 'x}$ (vì $x < 0$). Chia cho $x$: $L = \\frac{' + b + '}{-' + a + ' - ' + a + '} = ' + simplifyFraction(-b, 2 * a) + '$.'
    };
  });

  def('c5_cont', 'ch5', 3, function (r) {
    var m0 = r.int(1, 4), n0 = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), x0 = r.pick([-3, -2, -1, 1, 2, 3]);
    var L = m0 * x0 + n0, p = r.pick([2, 3]), mAns = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    var rr = L - p * mAns;
    if (!rr || Math.abs(rr) > 12) return null;
    var poly = formatPoly([m0, n0 - m0 * x0, -n0 * x0], 'x');
    return {
      label: 'm', dec: 0,
      context: 'Cho hàm số $f(x) = \\begin{cases}\\dfrac{' + poly + '}{' + formatPoly([1, -x0], 'x') + '} & \\text{khi } x \\ne ' + x0 + ' \\\\ ' + formatPoly([p, rr], 'm') + ' & \\text{khi } x = ' + x0 + '\\end{cases}$ liên tục tại $x = ' + x0 + '$.',
      ask: 'Tìm giá trị của $m$.',
      hint: 'Hàm số liên tục tại $x_0$ khi $\\lim_{x \\to x_0} f(x) = f(x_0)$.',
      ans: D(mAns, 0),
      traps: [
        tr(D(L, 0), 'cho $m$ bằng giới hạn mà quên giải phương trình theo $m$'),
        tr(D((L + rr) / p, 2), 'chuyển vế sai dấu hằng số $' + rr + '$'),
        tr(D((L - rr) * p, 2), 'nhân với $' + p + '$ thay vì chia')
      ],
      explanation: 'Với $x \\ne ' + x0 + '$: $f(x) = ' + formatPoly([m0, n0], 'x') + '$ nên $\\lim_{x \\to ' + x0 + '} f(x) = ' + L + '$. Điều kiện liên tục: $' + formatPoly([p, rr], 'm') + ' = ' + L + ' \\Rightarrow m = ' + mAns + '$.'
    };
  });

  /* ===== Chương VI ===== */
  def('c6_log_expr', 'ch6', 1, function (r) {
    var b = r.pick([2, 3, 5]), u = r.int(1, 5), v = r.int(-2, 4), m = r.int(2, 4), n = r.int(2, 3);
    return {
      label: 'P', dec: 0,
      context: 'Cho $x, y > 0$ thỏa mãn $\\log_{' + b + '} x = ' + u + '$ và $\\log_{' + b + '} y = ' + v + '$. Đặt $P = \\log_{' + b + '}\\left(x^{' + m + '}y^{' + n + '}\\right)$.',
      ask: 'Tính $P$.',
      hint: 'Tách tích thành tổng rồi đưa số mũ ra ngoài: $\\log_a(x^m y^n) = m\\log_a x + n\\log_a y$.',
      ans: D(m * u + n * v, 0),
      traps: [
        tr(D(m * u * n * v, 0), 'nhân hai giá trị lôgarit thay vì cộng'),
        tr(D((m + n) * (u + v), 0), 'gộp số mũ thành $(m+n)\\log_a(xy)$'),
        tr(D(m * u + v, 0), 'quên số mũ $' + n + '$ của $y$')
      ],
      explanation: '$P = ' + m + '\\log_{' + b + '} x + ' + n + '\\log_{' + b + '} y = ' + m + '\\cdot ' + u + ' + ' + n + '\\cdot ' + par(v) + ' = ' + (m * u + n * v) + '$.'
    };
  });

  function countInts(pred) {
    var c = 0;
    for (var x = -60; x <= 60; x++) if (pred(x)) c++;
    return c;
  }

  def('c6_ineq_count', 'ch6', 3, function (r) {
    var base = r.pick([{ a: 2, inv: true }, { a: 3, inv: true }, { a: 2, inv: false }, { a: 3, inv: false }]);
    var rr = base.a === 2 ? r.int(2, 4) : r.int(2, 3);
    var B = Math.pow(base.a, rr), p = r.pick([1, 2, 3]);
    if (B % p !== 0) return null;
    var span = B / p;
    if (span < 3 || span > 16) return null;
    var lo = r.int(-3, 3), q = -p * lo, ans = span - 1;
    var lin = formatPoly([p, q], 'x');
    var cond = base.inv ? '\\log_{\\frac{1}{' + base.a + '}}(' + lin + ') > -' + rr : '\\log_{' + base.a + '}(' + lin + ') < ' + rr;
    return {
      label: 'N', dec: 0,
      context: 'Gọi $N$ là số nghiệm nguyên của bất phương trình $' + cond + '$.',
      ask: 'Tính $N$.',
      hint: 'Đặt điều kiện $' + lin + ' > 0$ và nhớ đổi chiều bất phương trình khi cơ số thuộc $(0; 1)$.',
      ans: D(ans, 0),
      traps: [
        tr(D(span + 1, 0), 'tính cả hai đầu mút $' + lin + ' = 0$ và $' + lin + ' = ' + B + '$'),
        tr(D(span, 0), 'lấy thêm một đầu mút của khoảng nghiệm'),
        tr(D(span - 2, 0), 'loại nhầm một nghiệm nguyên sát biên')      ],
      explanation: 'Điều kiện xác định: $' + lin + ' > 0$. ' + (base.inv ? 'Vì cơ số $\\frac{1}{' + base.a + '} \\in (0; 1)$ nên bất phương trình đổi chiều: $0 < ' + lin + ' < ' + base.a + '^{' + rr + '} = ' + B + '$.' : 'Vì cơ số $' + base.a + ' > 1$ nên $0 < ' + lin + ' < ' + base.a + '^{' + rr + '} = ' + B + '$.') + ' Suy ra $' + lo + ' < x < ' + (lo + span) + '$, có $' + ans + '$ số nguyên.'
    };
  });

  def('c6_compound', 'ch6', 2, function (r) {
    var P = r.pick([100, 200, 500]), rt = r.pick([5, 6, 7, 8]), k = r.pick([2, 3]);
    var i = rt / 100, N = 0, acc = 1;
    while (acc < k - 1e-9 && N < 200) { acc *= 1 + i; N++; }
    var simple = Math.ceil((k - 1) / i - 1e-9), approx = Math.ceil(Math.log(k) / i - 1e-9);
    return {
      label: 'N', dec: 0,
      context: 'Một người gửi $' + P + '$ triệu đồng vào ngân hàng với lãi suất $' + rt + '\\%$/năm theo thể thức lãi kép (hết mỗi năm, tiền lãi được cộng vào vốn). Gọi $N$ là số năm nguyên nhỏ nhất để số tiền cả vốn lẫn lãi gấp ít nhất $' + k + '$ lần vốn ban đầu.',
      ask: 'Tính $N$.',
      hint: 'Giải bất phương trình $(1 + ' + texNum(i) + ')^N \\ge ' + k + '$ bằng lôgarit rồi làm tròn lên.',
      ans: D(N, 0),
      traps: [
        tr(D(N - 1, 0), 'làm tròn xuống thay vì làm tròn lên'),
        tr(D(simple, 0), 'dùng công thức lãi đơn thay cho lãi kép'),
        tr(D(N + 1, 0), 'cộng thêm một năm vì nghĩ phải vượt hẳn mốc')
      ],
      explanation: '$' + P + '(1 + ' + texNum(i) + ')^N \\ge ' + k + '\\cdot ' + P + ' \\Leftrightarrow N \\ge \\log_{' + texNum(1 + i) + '} ' + k + ' \\approx ' + texNum(Math.log(k) / Math.log(1 + i), 2) + '$. Vì $N$ nguyên nên $N = ' + N + '$.'
    };
  });

  def('c6_halflife', 'ch6', 1, function (r) {
    var j = r.pick([3, 4]), m = r.pick([5, 10, 15, 25]), T = r.pick([2, 5, 10, 30]);
    var m0 = m * Math.pow(2, j);
    return {
      label: 'm', dec: 0,
      context: 'Một chất phóng xạ có chu kì bán rã $' + T + '$ năm, khối lượng ban đầu $m_0 = ' + m0 + '$ g, khối lượng còn lại sau $t$ năm là $m(t) = m_0\\cdot 2^{-t/' + T + '}$. Gọi $m$ là khối lượng còn lại (gam) sau $' + (j * T) + '$ năm.',
      ask: 'Tính $m$.',
      hint: 'Sau $' + (j * T) + '$ năm có đúng mấy chu kì bán rã?',
      ans: D(m, 0),
      traps: [
        tr(D(m0 / j, 2), 'chia khối lượng ban đầu cho số chu kì'),
        tr(D(m0 / 2, 1), 'chỉ tính một chu kì bán rã'),
        tr(D(2 * m, 0), 'đếm thiếu một chu kì bán rã')
      ],
      explanation: '$m = ' + m0 + '\\cdot 2^{-' + (j * T) + '/' + T + '} = ' + m0 + '\\cdot 2^{-' + j + '} = ' + m + '$ (g).'
    };
  });

  /* ===== Chương VII ===== */
  var PYTH = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
  function pythPair(r) {
    var t = r.pick(PYTH);
    return r.chance(0.5) ? [t[0], t[1], t[2]] : [t[1], t[0], t[2]];
  }
  function ctxRect(a, b, h) {
    return 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật với $AB = ' + a + '$, $AD = ' + b + '$, cạnh bên $SA \\perp (ABCD)$ và $SA = ' + h + '$ (đơn vị cm).';
  }

  def('c7_vol', 'ch7', 1, function (r) {
    var a = r.int(2, 9), b = r.int(2, 9), h = r.int(2, 9);
    if ((a * b * h) % 3 !== 0) return null;
    return {
      label: 'V', dec: 0,
      context: ctxRect(a, b, h) + ' Gọi $V$ là thể tích khối chóp $S.ABCD$ (cm$^3$).',
      ask: 'Tính $V$.',
      hint: 'Thể tích khối chóp $V = \\frac{1}{3}S_{\\text{đáy}}\\cdot h$.',
      ans: D(a * b * h / 3, 0),
      traps: [
        tr(D(a * b * h, 0), 'quên hệ số $\\frac{1}{3}$ của khối chóp'),
        tr(D(a * b * h / 2, 1), 'dùng hệ số $\\frac{1}{2}$ thay vì $\\frac{1}{3}$'),
        tr(D(a * b * h / 6, 2), 'nhầm đáy hình chữ nhật với đáy tam giác')
      ],
      explanation: '$S_{ABCD} = ' + a + '\\cdot ' + b + ' = ' + (a * b) + '$, chiều cao $SA = ' + h + '$ nên $V = \\frac{1}{3}\\cdot ' + (a * b) + '\\cdot ' + h + ' = ' + (a * b * h / 3) + '$ (cm$^3$).'
    };
  });

  def('c7_dist', 'ch7', 3, function (r) {
    var pp = pythPair(r), a = pp[0], h = pp[1], z = pp[2], b = r.int(2, 9);
    return {
      label: 'd', dec: 2,
      context: ctxRect(a, b, h) + ' Gọi $d$ là khoảng cách từ $A$ đến mặt phẳng $(SBC)$ (cm).',
      ask: 'Tính $d$.',
      hint: 'Vì $BC \\perp (SAB)$ nên kẻ $AH \\perp SB$ thì $AH \\perp (SBC)$.',
      ans: F(a * h, z),
      traps: [
        tr(F(z, 1), 'nhầm khoảng cách với độ dài $SB$'),
        tr(F(a * h, a + h), 'dùng $\\frac{SA\\cdot AB}{SA + AB}$ thay vì $\\frac{SA\\cdot AB}{\\sqrt{SA^2 + AB^2}}$'),
        tr(F(a + h, 2), 'lấy trung bình cộng $SA$ và $AB$')
      ],
      explanation: 'Do $BC \\perp AB$, $BC \\perp SA$ nên $BC \\perp (SAB)$, suy ra $(SBC) \\perp (SAB)$. Kẻ $AH \\perp SB$ thì $d = AH = \\frac{SA\\cdot AB}{\\sqrt{SA^2 + AB^2}} = \\frac{' + h + '\\cdot ' + a + '}{\\sqrt{' + h + '^2 + ' + a + '^2}} = \\frac{' + (a * h) + '}{' + z + '} = ' + simplifyFraction(a * h, z) + '$.'
    };
  });

  def('c7_angle_line', 'ch7', 3, function (r) {
    var pp = pythPair(r), a = pp[0], b = pp[1], z = pp[2], h = r.int(2, 9);
    return {
      label: '\\tan\\varphi', dec: 2,
      context: ctxRect(a, b, h) + ' Gọi $\\varphi$ là góc giữa đường thẳng $SC$ và mặt phẳng $(ABCD)$.',
      ask: 'Tính $\\tan\\varphi$.',
      hint: 'Hình chiếu vuông góc của $SC$ lên $(ABCD)$ là $AC$, nên $\\varphi = \\widehat{SCA}$.',
      ans: F(h, z),
      traps: [
        tr(F(h, a), 'nhầm đường chéo $AC$ với cạnh $AB$'),
        tr(F(z, h), 'lấy nghịch đảo của $\\tan\\varphi$'),
        tr(F(h, a + b), 'tính $AC = AB + AD$')
      ],
      explanation: 'Có $AC = \\sqrt{' + a + '^2 + ' + b + '^2} = ' + z + '$. Vì $SA \\perp (ABCD)$ nên $\\varphi = \\widehat{SCA}$ và $\\tan\\varphi = \\frac{SA}{AC} = \\frac{' + h + '}{' + z + '}$.'
    };
  });

  def('c7_dihedral', 'ch7', 2, function (r) {
    var pp = pythPair(r), a = pp[0], h = pp[1], z = pp[2], b = r.int(2, 9);
    return {
      label: '\\tan\\alpha', dec: 2,
      context: ctxRect(a, b, h) + ' Gọi $\\alpha$ là số đo góc phẳng nhị diện $[S, BC, A]$.',
      ask: 'Tính $\\tan\\alpha$.',
      hint: 'Vì $BC \\perp (SAB)$ nên $\\widehat{SBA}$ là góc phẳng nhị diện cần tìm.',
      ans: F(h, a),
      traps: [
        tr(F(h, z), 'nhầm $\\tan$ với $\\sin$ của góc $\\widehat{SBA}$'),
        tr(F(a, h), 'lấy nghịch đảo của $\\tan\\alpha$'),
        tr(F(a, z), 'nhầm $\\tan$ với $\\cos$ của góc $\\widehat{SBA}$')
      ],
      explanation: 'Do $BC \\perp AB$ và $BC \\perp SB$ nên $\\alpha = \\widehat{SBA}$. Trong tam giác $SAB$ vuông tại $A$: $\\tan\\alpha = \\frac{SA}{AB} = \\frac{' + h + '}{' + a + '}$.'
    };
  });

  def('c7_prism', 'ch7', 1, function (r) {
    var b = r.int(2, 9), c = r.int(2, 9), h = r.int(2, 9);
    if ((b * c * h) % 2 !== 0) return null;
    return {
      label: 'V', dec: 0,
      context: 'Cho lăng trụ đứng $ABC.A\'B\'C\'$ có đáy $ABC$ là tam giác vuông tại $A$, $AB = ' + b + '$, $AC = ' + c + '$ và $AA\' = ' + h + '$ (đơn vị cm). Gọi $V$ là thể tích khối lăng trụ (cm$^3$).',
      ask: 'Tính $V$.',
      hint: 'Thể tích lăng trụ $V = S_{\\text{đáy}}\\cdot h$, với đáy là tam giác vuông.',
      ans: D(b * c * h / 2, 0),
      traps: [
        tr(D(b * c * h, 0), 'quên hệ số $\\frac{1}{2}$ khi tính diện tích tam giác'),
        tr(D(b * c * h / 3, 2), 'dùng công thức thể tích khối chóp'),
        tr(D((b + c) * h / 2, 1), 'tính diện tích đáy sai thành $\\frac{AB + AC}{2}$')
      ],
      explanation: '$S_{ABC} = \\frac{1}{2}\\cdot ' + b + '\\cdot ' + c + ' = ' + (b * c / 2) + '$ nên $V = S_{ABC}\\cdot AA\' = ' + (b * c / 2) + '\\cdot ' + h + ' = ' + (b * c * h / 2) + '$ (cm$^3$).'
    };
  });

  def('c7_frustum', 'ch7', 2, function (r) {
    var a2 = r.int(2, 5), a = a2 + r.int(1, 4), h = r.int(2, 9);
    var s = h * (a * a + a * a2 + a2 * a2);
    if (s % 3 !== 0) return null;
    return {
      label: 'V', dec: 0,
      context: 'Cho hình chóp cụt đều có hai đáy là hình vuông cạnh $' + a + '$ cm và $' + a2 + '$ cm, chiều cao $' + h + '$ cm. Gọi $V$ là thể tích hình chóp cụt (cm$^3$).',
      ask: 'Tính $V$.',
      hint: 'Dùng $V = \\frac{1}{3}h\\left(S + \\sqrt{SS\'} + S\'\\right)$.',
      ans: D(s / 3, 0),
      traps: [
        tr(D(h * (a * a + a2 * a2) / 3, 2), 'bỏ số hạng $\\sqrt{SS\'}$ ở giữa'),
        tr(D(s, 0), 'quên hệ số $\\frac{1}{3}$'),
        tr(D(h * a * a / 3, 2), 'tính như hình chóp có đáy lớn')
      ],
      explanation: '$S = ' + (a * a) + '$, $S\' = ' + (a2 * a2) + '$, $\\sqrt{SS\'} = ' + (a * a2) + '$. $V = \\frac{1}{3}\\cdot ' + h + '\\cdot (' + (a * a) + ' + ' + (a * a2) + ' + ' + (a2 * a2) + ') = ' + (s / 3) + '$ (cm$^3$).'
    };
  });

  /* ===== Chương VIII ===== */
  def('c8_union', 'ch8', 1, function (r) {
    var i = r.int(2, 8), j = r.int(2, 8), p1 = i / 10, p2 = j / 10;
    return {
      label: 'P', dec: 2,
      context: 'Cho hai biến cố độc lập $A$ và $B$ với $P(A) = ' + texNum(p1) + '$, $P(B) = ' + texNum(p2) + '$. Đặt $P = P(A \\cup B)$.',
      ask: 'Tính $P$.',
      hint: 'Dùng $P(A \\cup B) = P(A) + P(B) - P(AB)$ và $P(AB) = P(A)P(B)$ khi độc lập.',
      ans: D(p1 + p2 - p1 * p2, 2),
      traps: [
        tr(D(p1 + p2, 2), 'dùng công thức cộng của hai biến cố xung khắc'),
        tr(D(p1 * p2, 2), 'chỉ tính xác suất của biến cố giao'),
        tr(D(p1 + p2 - 2 * p1 * p2, 2), 'tính xác suất đúng một trong hai biến cố xảy ra')
      ],
      explanation: '$P(AB) = ' + texNum(p1) + '\\cdot ' + texNum(p2) + ' = ' + texNum(rnd(p1 * p2, 4)) + '$ nên $P(A \\cup B) = ' + texNum(p1) + ' + ' + texNum(p2) + ' - ' + texNum(rnd(p1 * p2, 4)) + ' = ' + texNum(rnd(p1 + p2 - p1 * p2, 4)) + '$.'
    };
  });

  def('c8_exact_one', 'ch8', 2, function (r) {
    var i = r.int(5, 9), j = r.int(5, 9), p1 = i / 10, p2 = j / 10;
    return {
      label: 'P', dec: 2,
      context: 'Hai xạ thủ bắn độc lập vào một mục tiêu với xác suất trúng lần lượt là $' + texNum(p1) + '$ và $' + texNum(p2) + '$. Gọi $P$ là xác suất để có đúng một xạ thủ bắn trúng.',
      ask: 'Tính $P$.',
      hint: 'Có hai trường hợp: người thứ nhất trúng người thứ hai trượt, hoặc ngược lại.',
      ans: D(p1 * (1 - p2) + p2 * (1 - p1), 2),
      traps: [
        tr(D(p1 * p2, 2), 'tính xác suất cả hai cùng trúng'),
        tr(D(1 - (1 - p1) * (1 - p2), 2), 'tính xác suất ít nhất một người trúng'),
        tr(D(p1 + p2, 2), 'cộng hai xác suất mà quên trừ trường hợp cả hai cùng trúng')
      ],
      explanation: '$P = ' + texNum(p1) + '\\cdot ' + texNum(rnd(1 - p2, 2)) + ' + ' + texNum(p2) + '\\cdot ' + texNum(rnd(1 - p1, 2)) + ' = ' + texNum(rnd(p1 * (1 - p2) + p2 * (1 - p1), 4)) + '$.'
    };
  });

  def('c8_parallel', 'ch8', 2, function (r) {
    var ps = [r.int(5, 8), r.int(5, 8), r.int(5, 8)].map(function (x) { return x / 10; });
    var q = (1 - ps[0]) * (1 - ps[1]) * (1 - ps[2]), pr = ps[0] * ps[1] * ps[2];
    return {
      label: 'P', dec: 2,
      context: 'Một mạch điện gồm ba bóng đèn mắc song song, hoạt động độc lập với xác suất mỗi bóng sáng lần lượt là $' + texNum(ps[0]) + '$, $' + texNum(ps[1]) + '$, $' + texNum(ps[2]) + '$. Mạch có điện khi ít nhất một bóng sáng. Gọi $P$ là xác suất mạch có điện.',
      ask: 'Tính $P$.',
      hint: 'Dùng biến cố đối: $P = 1 - P(\\text{không bóng nào sáng})$.',
      ans: D(1 - q, 2),
      traps: [
        tr(D(pr, 2), 'tính xác suất cả ba bóng cùng sáng (mạch nối tiếp)'),
        tr(D(1 - pr, 2), 'nhầm biến cố đối thành "không phải cả ba cùng sáng"'),
        tr(D((ps[0] + ps[1] + ps[2]) / 3, 2), 'lấy trung bình các xác suất')
      ],
      explanation: 'Xác suất không bóng nào sáng là $' + texNum(rnd(1 - ps[0], 2)) + '\\cdot ' + texNum(rnd(1 - ps[1], 2)) + '\\cdot ' + texNum(rnd(1 - ps[2], 2)) + ' = ' + texNum(rnd(q, 4)) + '$. Vậy $P = 1 - ' + texNum(rnd(q, 4)) + ' = ' + texNum(rnd(1 - q, 4)) + '$.'
    };
  });

  def('c8_venn', 'ch8', 2, function (r) {
    var N = r.pick([20, 25, 50, 100]);
    var A = r.int(Math.floor(N * 0.25), Math.floor(N * 0.6)), B = r.int(Math.floor(N * 0.2), Math.floor(N * 0.5));
    var C = r.int(1, Math.min(A, B) - 1);
    var U = A + B - C;
    if (U > N - 1 || C < 1) return null;
    return {
      label: 'P', dec: 2,
      context: 'Một lớp có $' + N + '$ học sinh, trong đó $' + A + '$ học sinh giỏi Toán, $' + B + '$ học sinh giỏi Vật lí và $' + C + '$ học sinh giỏi cả hai môn. Chọn ngẫu nhiên một học sinh. Gọi $P$ là xác suất chọn được học sinh giỏi ít nhất một trong hai môn.',
      ask: 'Tính $P$.',
      hint: 'Số học sinh giỏi ít nhất một môn là $|A \\cup B| = |A| + |B| - |A \\cap B|$.',
      ans: F(U, N),
      traps: [
        tr(F(A + B, N), 'cộng hai tập mà quên trừ phần giao'),
        tr(F(C, N), 'chỉ tính học sinh giỏi cả hai môn'),
        tr(F(N - U, N), 'tính xác suất không giỏi môn nào')
      ],
      explanation: '$|A \\cup B| = ' + A + ' + ' + B + ' - ' + C + ' = ' + U + '$ nên $P = \\frac{' + U + '}{' + N + '} = ' + simplifyFraction(U, N) + '$.'
    };
  });

  /* ===== Chương IX ===== */
  function cubic(a, b, c, d) { return formatPoly([a, b, c, d], 'x'); }

  def('c9_deriv_at', 'ch9', 1, function (r) {
    var a = r.pick([-3, -2, -1, 1, 2, 3]), b = r.int(-5, 5), c = r.int(-5, 5), d = r.int(-5, 5), x0 = r.pick([-2, -1, 1, 2]);
    var fp = 3 * a * x0 * x0 + 2 * b * x0 + c, f0 = a * x0 * x0 * x0 + b * x0 * x0 + c * x0 + d;
    return {
      label: 'L', dec: 0,
      context: 'Cho hàm số $f(x) = ' + cubic(a, b, c, d) + '$. Đặt $L = f\'(' + x0 + ')$.',
      ask: 'Tính $L$.',
      hint: 'Tính $f\'(x)$ bằng quy tắc $(x^n)\' = nx^{n-1}$ rồi thay $x = ' + x0 + '$.',
      ans: D(fp, 0),
      traps: [
        tr(D(f0, 0), 'tính giá trị hàm số $f(' + x0 + ')$ thay vì đạo hàm'),
        tr(D(3 * a * x0 * x0 + b * x0 + c, 0), 'đạo hàm $bx^2$ thành $bx$ (quên nhân $2$)'),
        tr(D(3 * a * x0 + 2 * b + c, 0), 'đạo hàm $ax^3$ thành $3ax$ (sai số mũ)')
      ],
      explanation: '$f\'(x) = ' + formatPoly([3 * a, 2 * b, c], 'x') + '$ nên $f\'(' + x0 + ') = ' + fp + '$.'
    };
  });

  def('c9_chain', 'ch9', 2, function (r) {
    var a = r.pick([2, 3, -2]), u0 = r.pick([-3, -2, 2, 3]), n = r.pick([3, 4, 5]), x0 = r.int(-1, 2);
    var b = u0 - a * x0;
    var ans = n * a * Math.pow(u0, n - 1);
    return {
      label: 'L', dec: 0,
      context: 'Cho hàm số $f(x) = (' + formatPoly([a, b], 'x') + ')^{' + n + '}$. Đặt $L = f\'(' + x0 + ')$.',
      ask: 'Tính $L$.',
      hint: 'Dùng đạo hàm hàm hợp $\\left(u^n\\right)\' = n\\,u^{n-1}\\cdot u\'$.',
      ans: D(ans, 0),
      traps: [
        tr(D(n * Math.pow(u0, n - 1), 0), 'quên nhân với $u\' = ' + a + '$'),
        tr(D(n * a * Math.pow(u0, n), 0), 'không giảm số mũ đi $1$'),
        tr(D(a * Math.pow(u0, n - 1), 0), 'quên nhân với số mũ $' + n + '$')
      ],
      explanation: '$f\'(x) = ' + n + '(' + formatPoly([a, b], 'x') + ')^{' + (n - 1) + '}\\cdot ' + par(a) + '$. Tại $x = ' + x0 + '$ có $' + formatPoly([a, b], 'x') + ' = ' + u0 + '$ nên $f\'(' + x0 + ') = ' + n + '\\cdot ' + par(u0) + '^{' + (n - 1) + '}\\cdot ' + par(a) + ' = ' + ans + '$.'
    };
  });

  def('c9_tangent_kb', 'ch9', 3, function (r) {
    var a = r.pick([-2, -1, 1, 2]), b = r.int(-4, 4), c = r.int(-4, 4), d = r.int(-4, 4), x0 = r.pick([-2, -1, 1, 2]);
    var k = 3 * a * x0 * x0 + 2 * b * x0 + c, y0 = a * x0 * x0 * x0 + b * x0 * x0 + c * x0 + d, m = y0 - k * x0;
    return {
      label: 'k + m', dec: 0,
      context: 'Tiếp tuyến của đồ thị hàm số $y = ' + cubic(a, b, c, d) + '$ tại điểm có hoành độ $x_0 = ' + x0 + '$ có phương trình $y = kx + m$.',
      ask: 'Tính $k + m$.',
      hint: 'Hệ số góc $k = f\'(x_0)$ và $m = f(x_0) - f\'(x_0)\\,x_0$.',
      ans: D(k + m, 0),
      traps: [
        tr(D(k + y0, 0), 'quên trừ $k x_0$ khi tìm $m$'),
        tr(D(k - m, 0), 'nhầm dấu khi cộng $k$ và $m$'),
        tr(D(m, 0), 'chỉ lấy tung độ gốc $m$')
      ],
      explanation: '$f\'(x) = ' + formatPoly([3 * a, 2 * b, c], 'x') + '$ nên $k = f\'(' + x0 + ') = ' + k + '$; $f(' + x0 + ') = ' + y0 + '$. Phương trình tiếp tuyến $y = ' + k + '(x - ' + par(x0) + ') + ' + par(y0) + '$ nên $m = ' + y0 + ' - ' + par(k * x0) + ' = ' + m + '$. Vậy $k + m = ' + (k + m) + '$.'
    };
  });

  def('c9_tangent_area', 'ch9', 3, function (r) {
    var a = r.pick([1, 2]), c = r.int(-4, 4), x0 = r.pick([-3, -2, -1, 1, 2, 3]);
    var k = 2 * a * x0, m = c - a * x0 * x0;
    if (!m) return null;
    return {
      label: 'S', dec: 2,
      context: 'Tiếp tuyến của đồ thị hàm số $y = ' + formatPoly([a, 0, c], 'x') + '$ tại điểm có hoành độ $x_0 = ' + x0 + '$ cắt hai trục tọa độ tại $A$ và $B$. Gọi $S$ là diện tích tam giác $OAB$.',
      ask: 'Tính $S$.',
      hint: 'Viết tiếp tuyến $y = kx + m$; giao với $Oy$ tại $(0; m)$ và với $Ox$ tại $\\left(-\\frac{m}{k}; 0\\right)$.',
      ans: F(m * m, 2 * Math.abs(k)),
      traps: [
        tr(F(m * m, Math.abs(k)), 'quên hệ số $\\frac{1}{2}$ của diện tích tam giác vuông'),
        tr(F(Math.abs(m), 2 * Math.abs(k)), 'quên bình phương $m$ khi tính $|m|\\cdot\\left|\\frac{m}{k}\\right|$'),
        tr(F(m * m, 2 * k * k), 'chia cho $k^2$ thay vì $|k|$')
      ],
      explanation: 'Có $k = y\'(' + x0 + ') = ' + k + '$ và $m = y(' + x0 + ') - k x_0 = ' + m + '$. Tiếp tuyến $y = ' + formatPoly([k, m], 'x') + '$ cắt $Oy$ tại $B(0; ' + m + ')$ và $Ox$ tại $A\\left(' + simplifyFraction(-m, k) + '; 0\\right)$. $S = \\frac{1}{2}|x_A||y_B| = \\frac{1}{2}\\cdot\\left|' + simplifyFraction(-m, k) + '\\right|\\cdot ' + Math.abs(m) + ' = ' + simplifyFraction(m * m, 2 * Math.abs(k)) + '$.'
    };
  });

  def('c9_motion_vmax', 'ch9', 3, function (r) {
    var a = r.pick([3, 6, 9]), b = r.int(-5, 9), c = r.int(1, 9);
    var tm = a / 3, vmax = a * a / 3 + b;
    var sTm = -tm * tm * tm + a * tm * tm + b * tm + c;
    return {
      label: 'v_{\\max}', dec: 0,
      context: 'Một chất điểm chuyển động theo phương trình $s(t) = ' + formatPoly([-1, a, b, c], 't') + '$ (với $t \\ge 0$ tính bằng giây, $s$ tính bằng mét). Gọi $v_{\\max}$ là vận tốc lớn nhất của chất điểm (m/s).',
      ask: 'Tính $v_{\\max}$.',
      hint: 'Vận tốc $v(t) = s\'(t)$; vận tốc lớn nhất đạt khi gia tốc $a(t) = v\'(t) = 0$.',
      ans: D(vmax, 0),
      traps: [
        tr(D(tm, 0), 'chỉ tìm thời điểm gia tốc bằng $0$ mà quên tính vận tốc'),
        tr(D(sTm, 0), 'thay thời điểm vào $s(t)$ thay vì $v(t)$'),
        tr(D(a * a / 3 - b, 0), 'sai dấu hạng tử $b$ trong $v(t)$')
      ],
      explanation: '$v(t) = s\'(t) = ' + formatPoly([-3, 2 * a, b], 't') + '$, $a(t) = v\'(t) = ' + formatPoly([-6, 2 * a], 't') + ' = 0 \\Leftrightarrow t = ' + tm + '$. Do $v(t)$ là parabol quay xuống nên $v_{\\max} = v(' + tm + ') = ' + vmax + '$ (m/s).'
    };
  });

  def('c9_accel', 'ch9', 2, function (r) {
    var a = r.int(-4, 8), b = r.int(-5, 9), c = r.int(1, 9), t0 = r.int(1, 4);
    var acc = -6 * t0 + 2 * a, v0 = -3 * t0 * t0 + 2 * a * t0 + b;
    return {
      label: 'a', dec: 0,
      context: 'Một chất điểm chuyển động theo phương trình $s(t) = ' + formatPoly([-1, a, b, c], 't') + '$ ($t$ tính bằng giây, $s$ tính bằng mét). Gọi $a$ là gia tốc của chất điểm tại thời điểm $t = ' + t0 + '$ giây (m/s$^2$).',
      ask: 'Tính $a$.',
      hint: 'Gia tốc là đạo hàm cấp hai: $a(t) = s\'\'(t)$.',
      ans: D(acc, 0),
      traps: [
        tr(D(v0, 0), 'tính vận tốc $s\'(' + t0 + ')$ thay vì gia tốc'),
        tr(D(-6 * t0 + a, 0), 'quên nhân $2$ khi đạo hàm $at^2$ hai lần'),
        tr(D(-3 * t0 + 2 * a, 0), 'đạo hàm $-t^3$ hai lần thành $-3t$')
      ],
      explanation: '$s\'(t) = ' + formatPoly([-3, 2 * a, b], 't') + '$, $s\'\'(t) = ' + formatPoly([-6, 2 * a], 't') + '$. Vậy $a(' + t0 + ') = ' + acc + '$ (m/s$^2$).'
    };
  });

  /* ---------- Kiểm tra hợp lệ ---------- */
  var BAD = /NaN|undefined|Infinity|null|\+ -|- -|\+ \+|\{,\}\{,\}|\\frac\{\}|\^\{\}/;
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
      for (var s = 0; s < 4; s++) {
        if (typeof q.statements[s].answer !== 'boolean') return false;
        if (q.statements[s].answer) t++;
      }
      return t >= 1 && t <= 3;
    }
    return false;
  }

  function distinctValues(core) {
    var vs = [core.ans].concat(core.traps), texs = {};
    for (var i = 0; i < vs.length; i++) {
      if (!isFinite(vs[i].v) || texs[vs[i].tex] || !vs[i].why && i > 0) return false;
      texs[vs[i].tex] = 1;
      for (var j = i + 1; j < vs.length; j++) if (Math.abs(vs[i].v - vs[j].v) < 1e-9) return false;
    }
    return core.traps.length === 3;
  }

  /* ---------- Gói câu hỏi theo dạng ---------- */
  function wrapMcq(core, r) {
    var opts = [{ tex: core.ans.tex, ok: true }];
    core.traps.forEach(function (t) { opts.push({ tex: t.tex, why: t.why }); });
    opts = r.shuffle(opts);
    var idx = -1, bad = [];
    opts.forEach(function (o, i) { if (o.ok) idx = i; else bad.push(LETTERS[i] + ': ' + o.why); });
    return {
      stem: core.context + ' ' + core.ask,
      options: opts.map(function (o) { return '$' + o.tex + '$'; }),
      answer: idx,
      explanation: core.explanation + ' Chọn đáp án ' + LETTERS[idx] + '.',
      trap: 'Phương án nhiễu — ' + bad.join('; ') + '.'
    };
  }

  function wrapSa(core) {
    var dec = core.dec || 0, v = rnd(core.ans.v, dec);
    var roundNote = dec > 0 && Math.abs(v - Math.round(v)) > 1e-9 ? ' Làm tròn kết quả đến ' + (dec === 1 ? 'hàng phần mười' : 'hàng phần trăm') + '.' : '';
    return {
      stem: core.context + ' ' + core.ask + roundNote,
      answer: v,
      tolerance: dec === 1 ? 0.05 : 0.01,
      explanation: core.explanation + ' Đáp số: $' + texNum(v) + '$.',
      trap: 'Lỗi hay gặp — ' + core.traps.map(function (t) { return t.why; }).join('; ') + '.'
    };
  }

  function wrapTf(core, r) {
    var v = core.ans.v, L = core.label, fl = Math.floor(v), ce = Math.ceil(v);
    var sts = [];
    sts.push({ text: '$' + L + ' = ' + core.ans.tex + '$', answer: true, explain: 'Đúng — đây chính là kết quả tính được: $' + L + ' = ' + core.ans.tex + '$.' });
    var t0 = core.traps[0];
    sts.push({ text: '$' + L + ' = ' + t0.tex + '$', answer: false, explain: 'Sai — kết quả này xuất hiện khi ' + t0.why + '.' });
    if (r.chance(0.5)) sts.push({ text: '$' + L + ' > ' + texNum(fl - 1) + '$', answer: true, explain: 'Đúng — vì $' + L + ' = ' + core.ans.tex + ' > ' + texNum(fl - 1) + '$.' });
    else sts.push({ text: '$' + L + ' > ' + texNum(ce + 1) + '$', answer: false, explain: 'Sai — vì $' + L + ' = ' + core.ans.tex + ' < ' + texNum(ce + 1) + '$.' });
    if (r.chance(0.5)) sts.push({ text: '$' + L + ' < ' + texNum(ce + 1) + '$', answer: true, explain: 'Đúng — vì $' + L + ' = ' + core.ans.tex + ' < ' + texNum(ce + 1) + '$.' });
    else sts.push({ text: '$' + L + ' < ' + texNum(fl) + '$', answer: false, explain: 'Sai — vì $' + L + ' = ' + core.ans.tex + ' \\ge ' + texNum(fl) + '$.' });
    sts = r.shuffle(sts);
    sts.forEach(function (s, i) { s.label = 'abcd'.charAt(i); });
    return {
      stem: core.context + ' Xét tính đúng sai của các mệnh đề sau:',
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
        id: 'gx_' + d.id + '_' + TYPE_CODE[type] + '_' + seed.toString(36) + (tag ? '_' + tag : ''),
        chapterId: d.ch, type: type, difficulty: LV_LABEL[d.lv - 1],
        isGenerated: true, genKind: d.id, genSeed: seed,
        hint: core.hint || ''
      };
      Object.keys(body).forEach(function (k) { q[k] = body[k]; });
      if (core.tableHtml) q.tableHtml = core.tableHtml;
      if (isValidQuestion(q)) return q;
    }
    return null;
  }

  function defsFor(ch, lvs) {
    var pool = CORES.filter(function (c) { return (!ch || c.ch === ch) && (!lvs || lvs.indexOf(c.lv) !== -1); });
    return pool.length ? pool : CORES.filter(function (c) { return !ch || c.ch === ch; });
  }

  // spec: {type, ch?, kind?, seed?, lvs?}
  function generate(spec) {
    spec = spec || {};
    var type = spec.type || 'mcq';
    for (var i = 0; i < 40; i++) {
      var seed = spec.seed && i === 0 ? spec.seed : newSeed();
      var r = makeRng(seed ^ 0x9e3779b9);
      var d = spec.kind ? getDef(spec.kind) : r.pick(defsFor(spec.ch, spec.lvs));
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

  /* ---------- Luyện thích ứng ---------- */
  // stats: { ch1: {ok, total}, ... }
  function chapterWeights(stats) {
    return ALL_CH.map(function (ch) {
      var s = (stats && stats[ch]) || { ok: 0, total: 0 };
      if (s.total < 3) return 1.5;
      return 1 + 4 * (1 - s.ok / s.total);
    });
  }

  function pickWeighted(r, w) {
    var sum = w.reduce(function (a, b) { return a + b; }, 0), x = r.next() * sum;
    for (var i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; }
    return w.length - 1;
  }

  function adaptiveBatch(n, stats) {
    var r = makeRng(newSeed()), w = chapterWeights(stats), types = ['mcq', 'true_false', 'short_answer', 'mcq', 'short_answer'], out = [];
    for (var i = 0; i < n; i++) {
      var q = generate({ type: types[i % types.length], ch: ALL_CH[pickWeighted(r, w)], tag: String(i) });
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

  /* ---------- Lắp ráp đề ---------- */
  var LVSET = {
    q15: { mcq: [0.6, 0.4, 0], true_false: [0.2, 0.6, 0.2], short_answer: [0.2, 0.6, 0.2] },
    q45: { mcq: [0.5, 0.4, 0.1], true_false: [0.3, 0.5, 0.2], short_answer: [0.1, 0.5, 0.4] },
    q90: { mcq: [0.6, 0.4, 0], true_false: [0.2, 0.5, 0.3], short_answer: [0, 0.5, 0.5] },
    basic: { mcq: [0.7, 0.3, 0], true_false: [0.6, 0.4, 0], short_answer: [0.6, 0.4, 0] },
    exam: { mcq: [0.4, 0.45, 0.15], true_false: [0.3, 0.5, 0.2], short_answer: [0.2, 0.5, 0.3] },
    hard: { mcq: [0.1, 0.4, 0.5], true_false: [0.1, 0.4, 0.5], short_answer: [0, 0.3, 0.7] }
  };

  var PRESETS = {
    A: { title: 'Đề 15 phút (10 câu)', short: 'Đề 15 phút', minutes: 15, chapters: ALL_CH, mcq: 6, tf: 1, sa: 3, lv: 'q15' },
    B: { title: 'Đề ôn tập 45 phút · Giữa kì I (Ch. I–III)', short: '45p Giữa kì I', minutes: 45, chapters: ['ch1', 'ch2', 'ch3'], mcq: 8, tf: 2, sa: 4, lv: 'q45' },
    C: { title: 'Đề ôn tập 45 phút · Cuối kì I (Ch. I–V)', short: '45p Cuối kì I', minutes: 45, chapters: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'], mcq: 8, tf: 2, sa: 4, lv: 'q45' },
    D: { title: 'Đề ôn tập 45 phút · Giữa kì II (Ch. VI–VII)', short: '45p Giữa kì II', minutes: 45, chapters: ['ch6', 'ch7'], mcq: 8, tf: 2, sa: 4, lv: 'q45' },
    E: { title: 'Đề ôn tập 45 phút · Cuối kì II (Ch. VI–IX)', short: '45p Cuối kì II', minutes: 45, chapters: ['ch6', 'ch7', 'ch8', 'ch9'], mcq: 8, tf: 2, sa: 4, lv: 'q45' },
    F: { title: 'Đề ôn tập 45 phút · Tổng ôn cả năm', short: '45p Cả năm', minutes: 45, chapters: ALL_CH, mcq: 8, tf: 2, sa: 4, lv: 'q45' },
    G: { title: 'Đề thi 90 phút · Giữa học kì I', short: '90p Giữa kì I', minutes: 90, chapters: ['ch1', 'ch2', 'ch4'], mcq: 12, tf: 4, sa: 6, lv: 'q90' },
    H: { title: 'Đề thi 90 phút · Cuối học kì I', short: '90p Cuối kì I', minutes: 90, chapters: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'], mcq: 12, tf: 4, sa: 6, lv: 'q90' },
    I: { title: 'Đề thi 90 phút · Giữa học kì II', short: '90p Giữa kì II', minutes: 90, chapters: ['ch6', 'ch7'], mcq: 12, tf: 4, sa: 6, lv: 'q90' },
    J: { title: 'Đề thi 90 phút · Cuối học kì II', short: '90p Cuối kì II', minutes: 90, chapters: ['ch6', 'ch7', 'ch8', 'ch9'], extra: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'], mcq: 12, tf: 4, sa: 6, lv: 'q90' },
    K: { title: 'Đề thi 90 phút · Tổng ôn cả năm', short: '90p Cả năm', minutes: 90, chapters: ALL_CH, mcq: 12, tf: 4, sa: 6, lv: 'q90' },
    Z: { title: 'Đề tự thiết kế', short: 'Tự thiết kế', minutes: 45, chapters: ALL_CH, mcq: 4, tf: 1, sa: 2, lv: 'exam' }
  };

  function pickLevel(r, w) {
    var x = r.next(), acc = 0;
    for (var i = 0; i < w.length; i++) { acc += w[i]; if (x < acc) return i + 1; }
    return w.length;
  }

  // cfg: {chapters, extra, mcq, tf, sa, lv}
  function composeQuestions(cfg, seed) {
    var r = makeRng(seed), qs = [], used = {}, ctr = 0;
    var parts = [['mcq', cfg.mcq], ['true_false', cfg.tf], ['short_answer', cfg.sa]];
    var lvset = LVSET[cfg.lv] || LVSET.exam;
    parts.forEach(function (pt) {
      var type = pt[0], n = pt[1], seq = [], part = [];
      while (seq.length < n) seq = seq.concat(r.shuffle(cfg.chapters));
      for (var i = 0; i < n; i++) {
        var ch = seq[i];
        if (cfg.extra && r.chance(0.18)) ch = r.pick(cfg.extra);
        var q = null;
        for (var tries = 0; tries < 12 && !q; tries++) {
          var lv = pickLevel(r, lvset[type]);
          var cand = CORES.filter(function (c) { return c.ch === ch && c.lv === lv; });
          if (!cand.length) cand = CORES.filter(function (c) { return c.ch === ch; });
          var fresh = cand.filter(function (c) { return !used[c.id + type]; });
          var d = r.pick(fresh.length ? fresh : cand);
          q = makeQuestion(d, type, r.int(1, MAX_SEED - 1), 'e' + (ctr++));
          if (q) used[d.id + type] = 1;
        }
        if (q) part.push(q);
      }
      part.sort(function (x, y) { return LV_LABEL.indexOf(x.difficulty) - LV_LABEL.indexOf(y.difficulty); });
      qs = qs.concat(part);
    });
    return qs;
  }

  function composeFromCode(codeStr) {
    var c = parseCode(codeStr);
    if (!c || !PRESETS[c.preset] || c.preset === 'Z') return null;
    return composePreset(c.preset, c.seed);
  }

  function composePreset(letter, seed) {
    var p = PRESETS[letter];
    seed = seed || newSeed();
    var code = makeCode(letter, seed);
    return {
      code: code, seed: seed, preset: letter, minutes: p.minutes,
      title: p.title + ' · ' + code,
      questions: composeQuestions(p, seed)
    };
  }

  function composeCustom(spec) {
    var seed = spec.seed || newSeed();
    var code = makeCode('Z', seed);
    var cfg = {
      chapters: spec.chapters && spec.chapters.length ? spec.chapters : ALL_CH,
      mcq: spec.mcq || 0, tf: spec.tf || 0, sa: spec.sa || 0, lv: spec.lv || 'exam'
    };
    var qs = composeQuestions(cfg, seed);
    return {
      code: code, seed: seed, preset: 'Z', minutes: spec.minutes || 45,
      title: 'Đề tự thiết kế (' + qs.length + ' câu) · ' + code,
      questions: qs
    };
  }

  global.MATH11_ENGINE = {
    version: 1,
    MAX_SEED: MAX_SEED,
    mulberry32: mulberry32, makeRng: makeRng, newSeed: newSeed,
    makeCode: makeCode, parseCode: parseCode,
    gcd: gcd, simplifyFraction: simplifyFraction, simplifySqrt: simplifySqrt, formatPoly: formatPoly,
    cores: CORES, getDef: getDef, PRESETS: PRESETS,
    isValidQuestion: isValidQuestion, makeQuestion: makeQuestion,
    generate: generate, reroll: reroll,
    adaptiveBatch: adaptiveBatch, chapterBatch: chapterBatch,
    composePreset: composePreset, composeFromCode: composeFromCode, composeCustom: composeCustom
  };
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * Toán 11 KNTT — Máy tính khoa học giả lập Casio fx-580VN X / 880BTG
 * + 4 Bộ giải từng bước Toán 11 + Cẩm nang bấm máy có nút "Nạp ví dụ vào Máy Casio".
 * 100% Vanilla JS offline, không dùng eval/new Function.
 * Xuất ra global.MATH11_CASIO.
 */
(function (global) {
  'use strict';

  var SQRT_BASES = [2, 3, 5, 6, 7, 10];

  /* =========================================================
     1. TIỆN ÍCH SỐ HỌC & CHUYỂN ĐỔI KÝ HIỆU (S⇔D)
     ========================================================= */
  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function fracTex(n, d) {
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return '0';
    var g = gcd(n, d);
    n /= g; d /= g;
    if (d === 1) return String(n);
    return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}';
  }

  function fmtDec(v, dp) {
    if (!isFinite(v)) return 'Math ERROR';
    if (Math.abs(v) < 1e-11) return '0';
    var abs = Math.abs(v);
    if (abs >= 1e10 || (abs > 0 && abs < 1e-6)) {
      var exp = v.toExponential(6).replace(/\.?0+e/, 'e');
      return exp.replace('.', ',');
    }
    var m = Math.pow(10, dp == null ? 8 : dp);
    var r = Math.round(v * m) / m;
    var s = String(r);
    if (s.indexOf('e') !== -1) s = r.toFixed(Math.min(8, dp == null ? 8 : dp));
    return s.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '').replace('.', ',');
  }

  function fmtTexNum(v, dp) {
    return fmtDec(v, dp).replace(',', '{,}');
  }

  // Liên phân số xấp xỉ phân số tối giản với mẫu <= maxDen
  function rationalApprox(x, maxDen, tol) {
    if (!isFinite(x)) return null;
    var sign = x < 0 ? -1 : 1;
    var a = Math.abs(x);
    if (a > 1e7) return null;
    var h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    var b = a;
    for (var i = 0; i < 24; i++) {
      var fl = Math.floor(b);
      var h = fl * h1 + h2;
      var k = fl * k1 + k2;
      if (k > maxDen) break;
      if (Math.abs(a - h / k) <= tol * Math.max(1, a)) {
        return { n: sign * h, d: k };
      }
      h2 = h1; h1 = h;
      k2 = k1; k1 = k;
      var rem = b - fl;
      if (rem < 1e-12) break;
      b = 1 / rem;
    }
    return null;
  }

  function radicalTex(p, k, q) {
    if (p === 0) return '0';
    var g = gcd(p, q);
    p /= g; q /= g;
    var sign = p < 0 ? '-' : '';
    var ap = Math.abs(p);
    var num = (ap === 1 ? '' : String(ap)) + '\\sqrt{' + k + '}';
    return q === 1 ? sign + num : sign + '\\frac{' + num + '}{' + q + '}';
  }

  function piTex(p, q) {
    if (p === 0) return '0';
    var g = gcd(p, q);
    p /= g; q /= g;
    var sign = p < 0 ? '-' : '';
    var ap = Math.abs(p);
    var num = (ap === 1 ? '' : String(ap)) + '\\pi';
    return q === 1 ? sign + num : sign + '\\frac{' + num + '}{' + q + '}';
  }

  function toSymbolic(val) {
    if (!isFinite(val)) return { tex: '\\text{ERROR}', exact: false, kind: 'error', decimal: 'Math ERROR' };
    var dec = fmtDec(val, 9);
    if (Math.abs(val) < 1e-10) return { tex: '0', exact: true, kind: 'int', decimal: '0' };
    var rInt = Math.round(val);
    if (Math.abs(val - rInt) < 1e-9 && Math.abs(rInt) <= 1e9) {
      return { tex: String(rInt), exact: true, kind: 'int', decimal: String(rInt) };
    }
    // 1. Phân số tối giản (mẫu <= 1000)
    var fr = rationalApprox(val, 1000, 1e-9);
    if (fr && fr.d > 1) {
      return { tex: fracTex(fr.n, fr.d), exact: true, kind: 'frac', decimal: dec, n: fr.n, d: fr.d };
    }
    // 2. Dạng p*sqrt(k)/q
    for (var i = 0; i < SQRT_BASES.length; i++) {
      var k = SQRT_BASES[i];
      var sk = Math.sqrt(k);
      var ratio = val / sk;
      var qf = rationalApprox(ratio, 24, 1e-7);
      if (qf && qf.n !== 0 && Math.abs(qf.n) <= 48 && Math.abs((qf.n * sk) / qf.d - val) < 1e-7 * Math.max(1, Math.abs(val))) {
        return { tex: radicalTex(qf.n, k, qf.d), exact: true, kind: 'sqrt', decimal: dec };
      }
    }
    // 3. Dạng p*pi/q
    var pr = rationalApprox(val / Math.PI, 24, 1e-7);
    if (pr && pr.n !== 0 && Math.abs(pr.n) <= 48 && Math.abs((pr.n * Math.PI) / pr.d - val) < 1e-7 * Math.max(1, Math.abs(val))) {
      return { tex: piTex(pr.n, pr.d), exact: true, kind: 'pi', decimal: dec };
    }
    return { tex: dec.replace(',', '{,}'), exact: false, kind: 'dec', decimal: dec };
  }

  function fact(n) {
    if (!isFinite(n) || n < 0 || Math.abs(n - Math.round(n)) > 1e-9) return NaN;
    var k = Math.round(n);
    if (k > 170) return Infinity;
    var r = 1;
    for (var i = 2; i <= k; i++) r *= i;
    return r;
  }

  function nCr(n, r) {
    n = Math.round(n); r = Math.round(r);
    if (n < 0 || r < 0 || r > n) return 0;
    r = Math.min(r, n - r);
    var res = 1;
    for (var i = 1; i <= r; i++) res = (res * (n - r + i)) / i;
    return Math.round(res);
  }

  function nPr(n, r) {
    n = Math.round(n); r = Math.round(r);
    if (n < 0 || r < 0 || r > n) return 0;
    var res = 1;
    for (var i = 0; i < r; i++) res *= (n - i);
    return res;
  }

  /* =========================================================
     2. PARSER BIỂU THỨC TOÁN HỌC THUẦN (KHÔNG DÙNG EVAL)
     ========================================================= */
  var FUNCS = {
    sin: 1, cos: 1, tan: 1, cot: 1,
    asin: 1, acos: 1, atan: 1, arcsin: 1, arccos: 1, arctan: 1,
    ln: 1, log: 1, log10: 1, logb: 1,
    sqrt: 1, cbrt: 1, abs: 1, exp: 1, fact: 1,
    ncr: 1, npr: 1, deriv: 1, integ: 1, sum: 1
  };
  var VARS_SET = { x: 1, y: 1, m: 1, a: 1, b: 1, c: 1 };

  function normalizeExpr(raw) {
    return String(raw || '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−|–/g, '-')
      .replace(/π/g, 'pi')
      .replace(/√\s*\(/g, 'sqrt(')
      .replace(/√\s*([a-zA-Z0-9.]+)/g, 'sqrt($1)')
      .replace(/²/g, '^2')
      .replace(/³/g, '^3')
      .replace(/°/g, '')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))')
      .replace(/\\sqrt\{([^{}]+)\}/g, 'sqrt($1)')
      .replace(/\\left|\\right/g, '')
      .replace(/\\cdot/g, '*')
      .replace(/\\pi/g, 'pi')
      .replace(/\\(sin|cos|tan|cot|ln|log)/g, '$1')
      .replace(/C\s*\(/g, 'nCr(')
      .replace(/P\s*\(/g, 'nPr(')
      .replace(/(\d+)\s*([a-zA-Z])/g, function (_, d, ch) {
        if (ch === 'e' || ch === 'E') return d + ch;
        return d + '*' + ch;
      })
      .trim();
  }

  function tokenize(str) {
    var tokens = [];
    var i = 0, s = str;
    while (i < s.length) {
      var ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(s[i + 1] || ''))) {
        var j = i;
        while (j < s.length && /[\d.]/.test(s[j])) j++;
        if (j < s.length && (s[j] === 'e' || s[j] === 'E') && /[\d+-]/.test(s[j + 1] || '')) {
          j++;
          if (s[j] === '+' || s[j] === '-') j++;
          while (j < s.length && /\d/.test(s[j])) j++;
        }
        tokens.push({ t: 'num', v: parseFloat(s.slice(i, j)) });
        i = j;
        continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        var k = i;
        while (k < s.length && /[a-zA-Z0-9_]/.test(s[k])) k++;
        var word = s.slice(i, k);
        tokens.push({ t: 'id', v: word });
        i = k;
        continue;
      }
      if ('+-*/^(),!'.indexOf(ch) !== -1) {
        tokens.push({ t: 'op', v: ch });
        i++;
        continue;
      }
      throw new Error('Ký tự không hợp lệ: ' + ch);
    }
    // Chèn nhân ngầm (*): num/)/!/id_var trước (/id/num
    var out = [];
    for (var m = 0; m < tokens.length; m++) {
      var cur = tokens[m];
      if (out.length > 0) {
        var prev = out[out.length - 1];
        var prevIsVal = prev.t === 'num' || (prev.t === 'op' && (prev.v === ')' || prev.v === '!')) ||
          (prev.t === 'id' && !FUNCS[prev.v.toLowerCase()]);
        var curStartsVal = cur.t === 'num' || (cur.t === 'op' && cur.v === '(') || cur.t === 'id';
        if (prevIsVal && curStartsVal) {
          // Không chèn * giữa 2 biến giống như "xy" vì tokenize đã gộp, nhưng "2 (x)" hay ") (" hay "x sin(x)" sẽ chèn
          out.push({ t: 'op', v: '*' });
        }
      }
      out.push(cur);
    }
    return out;
  }

  // Cắt raw string thành các đối số cấp 0 của hàm (giữ nguyên chuỗi cho deriv/integ/sum)
  function extractRawArgs(str, openIdx) {
    var depth = 0, args = [], start = openIdx + 1;
    for (var i = openIdx; i < str.length; i++) {
      var ch = str[i];
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) {
          args.push(str.slice(start, i).trim());
          return { args: args, endIdx: i };
        }
      } else if ((ch === ',' || ch === ';') && depth === 1) {
        args.push(str.slice(start, i).trim());
        start = i + 1;
      }
    }
    throw new Error('Thiếu dấu ngoặc đóng )');
  }

  // Tách các lệnh đặc biệt deriv(f, x0), integ(f, a, b), sum(f, a, b) trước khi tokenize
  function replaceSpecialCalls(raw, vars, degMode, depth) {
    if (depth > 4) return raw;
    var pattern = /\b(deriv|integ|sum)\s*\(/i;
    var guard = 0;
    var s = raw;
    while (guard++ < 10) {
      var match = pattern.exec(s);
      if (!match) break;
      var fn = match[1].toLowerCase();
      var openIdx = match.index + match[0].length - 1;
      var info = extractRawArgs(s, openIdx);
      var replacement = 'NaN';
      if (fn === 'deriv' && info.args.length >= 2) {
        var x0 = evalExpr(info.args[1], vars, degMode, depth + 1);
        replacement = '(' + String(numDeriv(info.args[0], x0, vars, degMode)) + ')';
      } else if (fn === 'integ' && info.args.length >= 3) {
        var a = evalExpr(info.args[1], vars, degMode, depth + 1);
        var b = evalExpr(info.args[2], vars, degMode, depth + 1);
        replacement = '(' + String(numInteg(info.args[0], a, b, vars, degMode)) + ')';
      } else if (fn === 'sum' && info.args.length >= 3) {
        var sA = Math.round(evalExpr(info.args[1], vars, degMode, depth + 1));
        var sB = Math.round(evalExpr(info.args[2], vars, degMode, depth + 1));
        replacement = '(' + String(numSum(info.args[0], sA, sB, vars, degMode)) + ')';
      } else {
        throw new Error('Sai số tham số hàm ' + fn);
      }
      s = s.slice(0, match.index) + replacement + s.slice(info.endIdx + 1);
    }
    return s;
  }

  function evalExpr(rawExpr, vars, degMode, depth) {
    var d = depth || 0;
    var vMap = {};
    if (vars) {
      Object.keys(vars).forEach(function (k) { vMap[k.toLowerCase()] = Number(vars[k]); });
    }
    var cleaned = normalizeExpr(rawExpr);
    if (!cleaned) return NaN;
    cleaned = cleaned.replace(/;/g, ',');
    cleaned = replaceSpecialCalls(cleaned, vMap, !!degMode, d);
    var tokens = tokenize(cleaned);
    var pos = 0;

    function peek() { return tokens[pos]; }
    function eat() { return tokens[pos++]; }

    function parseExpr() {
      var left = parseTerm();
      while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        var op = eat().v;
        var right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      var left = parseUnary();
      while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')) {
        var op = eat().v;
        var right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        var op = eat().v;
        var v = parseUnary();
        return op === '-' ? -v : v;
      }
      return parsePower();
    }

    function parsePower() {
      var base = parsePostfix();
      if (peek() && peek().t === 'op' && peek().v === '^') {
        eat();
        var exp = parseUnary();
        if (base < 0 && Math.abs(exp - Math.round(exp)) > 1e-12) {
          // Cho phép căn bậc lẻ nếu mẫu lẻ kiểu 1/3
          var inv = 1 / exp;
          if (Math.abs(inv - Math.round(inv)) < 1e-9 && Math.abs(Math.round(inv)) % 2 === 1) {
            return -Math.pow(-base, exp);
          }
          return NaN;
        }
        return Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      var val = parsePrimary();
      while (peek() && peek().t === 'op' && peek().v === '!') {
        eat();
        val = fact(val);
      }
      return val;
    }

    function callFunc(name, args) {
      var fn = name.toLowerCase();
      var toRad = degMode ? Math.PI / 180 : 1;
      var fromRad = degMode ? 180 / Math.PI : 1;
      var x = args[0];
      if (fn === 'sin') {
        var sr = Math.sin(x * toRad);
        return Math.abs(sr) < 1e-14 ? 0 : sr;
      }
      if (fn === 'cos') {
        var cr = Math.cos(x * toRad);
        return Math.abs(cr) < 1e-14 ? 0 : cr;
      }
      if (fn === 'tan') {
        var c0 = Math.cos(x * toRad);
        if (Math.abs(c0) < 1e-12) return NaN;
        var tr = Math.sin(x * toRad) / c0;
        return Math.abs(tr) < 1e-14 ? 0 : tr;
      }
      if (fn === 'cot') {
        var s0 = Math.sin(x * toRad);
        if (Math.abs(s0) < 1e-12) return NaN;
        var ctr = Math.cos(x * toRad) / s0;
        return Math.abs(ctr) < 1e-14 ? 0 : ctr;
      }
      if (fn === 'asin' || fn === 'arcsin') return Math.asin(x) * fromRad;
      if (fn === 'acos' || fn === 'arccos') return Math.acos(x) * fromRad;
      if (fn === 'atan' || fn === 'arctan') return Math.atan(x) * fromRad;
      if (fn === 'ln') return x <= 0 ? NaN : Math.log(x);
      if (fn === 'log' || fn === 'log10') return x <= 0 ? NaN : Math.log(x) / Math.LN10;
      if (fn === 'logb') {
        var base = args[0], val = args[1];
        if (base <= 0 || Math.abs(base - 1) < 1e-12 || val <= 0) return NaN;
        return Math.log(val) / Math.log(base);
      }
      if (fn === 'sqrt') return x < 0 ? NaN : Math.sqrt(x);
      if (fn === 'cbrt') return x < 0 ? -Math.pow(-x, 1 / 3) : Math.pow(x, 1 / 3);
      if (fn === 'abs') return Math.abs(x);
      if (fn === 'exp') return Math.exp(x);
      if (fn === 'fact') return fact(x);
      if (fn === 'ncr') return nCr(args[0], args[1]);
      if (fn === 'npr') return nPr(args[0], args[1]);
      throw new Error('Không hiểu hàm: ' + name);
    }

    function parsePrimary() {
      var tok = peek();
      if (!tok) throw new Error('Biểu thức chưa hoàn chỉnh');
      if (tok.t === 'num') { eat(); return tok.v; }
      if (tok.t === 'op' && tok.v === '(') {
        eat();
        var v = parseExpr();
        if (!peek() || peek().t !== 'op' || peek().v !== ')') throw new Error('Thiếu dấu ngoặc )');
        eat();
        return v;
      }
      if (tok.t === 'id') {
        eat();
        var low = tok.v.toLowerCase();
        if (low === 'pi') return Math.PI;
        if (low === 'e') return Math.E;
        if (peek() && peek().t === 'op' && peek().v === '(' && FUNCS[low]) {
          eat();
          var args = [];
          if (!peek() || !(peek().t === 'op' && peek().v === ')')) {
            args.push(parseExpr());
            while (peek() && peek().t === 'op' && peek().v === ',') {
              eat();
              args.push(parseExpr());
            }
          }
          if (!peek() || peek().t !== 'op' || peek().v !== ')') throw new Error('Thiếu ) sau ' + tok.v);
          eat();
          return callFunc(low, args);
        }
        if (low in vMap) return vMap[low];
        if (FUNCS[low] && peek() && (peek().t === 'num' || peek().t === 'id')) {
          var arg1 = parseUnary();
          return callFunc(low, [arg1]);
        }
        if (VARS_SET[low] || low === 'ans') return vMap[low] || 0;
        throw new Error('Biến/hàm lạ: ' + tok.v);
      }
      throw new Error('Lỗi cú pháp gần ' + tok.v);
    }

    var res = parseExpr();
    if (pos < tokens.length) throw new Error('Thừa ký tự: ' + tokens[pos].v);
    return res;
  }

  // Đạo hàm số 5 điểm (sai số O(h^4))
  function numDeriv(expr, x0, vars, degMode) {
    var h = Math.max(1e-5, Math.abs(x0) * 1e-5);
    function f(x) {
      var m = Object.assign({}, vars || {}, { x: x });
      return evalExpr(expr, m, degMode, 1);
    }
    var val = (-f(x0 + 2 * h) + 8 * f(x0 + h) - 8 * f(x0 - h) + f(x0 - 2 * h)) / (12 * h);
    if (!isFinite(val)) {
      val = (f(x0 + h) - f(x0 - h)) / (2 * h);
    }
    return val;
  }

  // Tích phân số Simpson N = 200
  function numInteg(expr, a, b, vars, degMode) {
    if (!isFinite(a) || !isFinite(b)) return NaN;
    if (a === b) return 0;
    var sign = 1;
    if (a > b) { var t = a; a = b; b = t; sign = -1; }
    var N = 200;
    var h = (b - a) / N;
    function f(x) {
      var m = Object.assign({}, vars || {}, { x: x });
      return evalExpr(expr, m, degMode, 1);
    }
    var s = f(a) + f(b);
    for (var i = 1; i < N; i++) {
      var y = f(a + i * h);
      if (!isFinite(y)) return NaN;
      s += (i % 2 === 0 ? 2 : 4) * y;
    }
    return sign * s * h / 3;
  }

  // Tổng xích-ma sum(u(x), a, b)
  function numSum(expr, a, b, vars, degMode) {
    if (!isFinite(a) || !isFinite(b) || b < a || b - a > 10000) return NaN;
    var s = 0;
    for (var x = a; x <= b; x++) {
      var m = Object.assign({}, vars || {}, { x: x });
      var y = evalExpr(expr, m, degMode, 1);
      if (!isFinite(y)) return NaN;
      s += y;
    }
    return s;
  }

  // Chuyển biểu thức thô sang LaTeX đẹp cho màn hình Natural Display
  function exprToTex(raw) {
    if (!raw) return '\\square';
    var s = String(raw).trim();
    if (!s) return '\\square';
    s = s.replace(/×/g, '\\times ')
      .replace(/÷/g, '\\div ')
      .replace(/−/g, '-')
      .replace(/π/g, '\\pi ')
      .replace(/\bpi\b/gi, '\\pi ');
    // Chuyển deriv/integ/sum
    s = s.replace(/\bderiv\s*\(([^,;]+)[,;]\s*([^)]+)\)/gi, '\\left.\\frac{d}{dx}\\left($1\\right)\\right|_{x=$2}');
    s = s.replace(/\binteg\s*\(([^,;]+)[,;]\s*([^,;]+)[,;]\s*([^)]+)\)/gi, '\\int_{$2}^{$3}\\left($1\\right)dx');
    s = s.replace(/\bsum\s*\(([^,;]+)[,;]\s*([^,;]+)[,;]\s*([^)]+)\)/gi, '\\sum_{x=$2}^{$3}\\left($1\\right)');
    s = s.replace(/\blogb\s*\(([^,;]+)[,;]\s*([^)]+)\)/gi, '\\log_{$1}\\left($2\\right)');
    s = s.replace(/\bnCr\s*\(([^,;]+)[,;]\s*([^)]+)\)/gi, 'C_{$1}^{$2}');
    s = s.replace(/\bnPr\s*\(([^,;]+)[,;]\s*([^)]+)\)/gi, 'A_{$1}^{$2}');
    s = s.replace(/\bsqrt\s*\(([^()]+)\)/gi, '\\sqrt{$1}');
    s = s.replace(/\bcbrt\s*\(([^()]+)\)/gi, '\\sqrt[3]{$1}');
    s = s.replace(/\babs\s*\(([^()]+)\)/gi, '\\left|$1\\right|');
    // Phân số đơn giản a/b
    s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');
    s = s.replace(/([0-9a-zA-Z]+)\s*\/\s*([0-9a-zA-Z]+)/g, '\\frac{$1}{$2}');
    // Lũy thừa
    s = s.replace(/\^\(([^()]+)\)/g, '^{$1}');
    s = s.replace(/\^(-?[0-9a-zA-Z]+)/g, '^{$1}');
    s = s.replace(/\b(sin|cos|tan|cot|asin|acos|atan|ln|log)\s*\(/gi, function (_, fn) {
      var low = fn.toLowerCase();
      if (low === 'asin') return '\\arcsin(';
      if (low === 'acos') return '\\arccos(';
      if (low === 'atan') return '\\arctan(';
      return '\\' + low + '(';
    });
    s = s.replace(/\*/g, '\\cdot ');
    return s;
  }

  /* =========================================================
     3. CÁC BỘ GIẢI CASIO (SOLVE, TABLE, EQN, INEQ)
     ========================================================= */
  function solveEquation(exprOrEq, x0, degMode, vars) {
    var parts = String(exprOrEq || '').split('=');
    var lhs = parts[0] || '0';
    var rhs = parts.length > 1 ? parts.slice(1).join('=') : '0';
    var eqExpr = '(' + lhs + ')-(' + rhs + ')';

    function f(x) {
      try { return evalExpr(eqExpr, Object.assign({}, vars || {}, { x: x }), degMode); }
      catch (e) { return NaN; }
    }

    function newton(start) {
      var x = start;
      for (var i = 0; i < 60; i++) {
        var y = f(x);
        if (!isFinite(y)) return null;
        if (Math.abs(y) < 1e-10) return { root: x, residual: y };
        var h = Math.max(1e-6, Math.abs(x) * 1e-6);
        var dy = (f(x + h) - f(x - h)) / (2 * h);
        if (!isFinite(dy) || Math.abs(dy) < 1e-12) return null;
        var step = y / dy;
        var alpha = 1;
        while (alpha > 1e-4) {
          var nx = x - alpha * step;
          var ny = f(nx);
          if (isFinite(ny) && Math.abs(ny) < Math.abs(y)) {
            x = nx;
            break;
          }
          alpha *= 0.5;
        }
        if (alpha <= 1e-4) x -= 0.1 * step;
        if (!isFinite(x) || Math.abs(x) > 1e9) return null;
      }
      var fin = f(x);
      return isFinite(fin) && Math.abs(fin) < 1e-6 ? { root: x, residual: fin } : null;
    }

    var guess = isFinite(x0) ? x0 : 1;
    var res = newton(guess);
    if (!res) {
      var seeds = [guess + 0.5, guess - 0.5, 0, 1, -1, 2, -2, 0.5, -0.5, 3, 5, 10, 0.1];
      for (var s = 0; s < seeds.length; s++) {
        res = newton(seeds[s]);
        if (res) break;
      }
    }
    if (!res) {
      // Bisection scan [-20, 20]
      var prevX = -20, prevY = f(prevX);
      for (var t = -19.5; t <= 20; t += 0.5) {
        var curY = f(t);
        if (isFinite(prevY) && isFinite(curY) && prevY * curY <= 0) {
          var a = prevX, b = t, fa = prevY;
          for (var bi = 0; bi < 60; bi++) {
            var mid = (a + b) / 2, fm = f(mid);
            if (!isFinite(fm)) break;
            if (Math.abs(fm) < 1e-10) { a = b = mid; break; }
            if (fa * fm <= 0) { b = mid; } else { a = mid; fa = fm; }
          }
          var rt = (a + b) / 2;
          res = { root: rt, residual: f(rt) };
          break;
        }
        prevX = t; prevY = curY;
      }
    }
    if (!res) return { ok: false, message: 'Không tìm thấy nghiệm gần điểm dò. Thử đổi giá trị khởi tạo X.' };
    var rootClean = Math.abs(res.root) < 1e-10 ? 0 : res.root;
    return {
      ok: true,
      root: rootClean,
      residual: Math.abs(res.residual) < 1e-12 ? 0 : res.residual,
      symbolic: toSymbolic(rootClean)
    };
  }

  function buildTable(fExpr, gExpr, start, end, step, degMode) {
    if (!isFinite(start) || !isFinite(end) || !isFinite(step) || step <= 0 || end < start) {
      return { ok: false, message: 'Khoảng Start, End, Step chưa hợp lệ (cần Step > 0 và End >= Start).' };
    }
    var count = Math.floor((end - start) / step + 1e-9) + 1;
    if (count > 45) {
      step = (end - start) / 44;
      count = 45;
    }
    var rows = [];
    var minY = Infinity, maxY = -Infinity, minIdx = -1, maxIdx = -1;
    for (var i = 0; i < count; i++) {
      var x = start + i * step;
      if (Math.abs(x) < 1e-12) x = 0;
      var fx, gx = null;
      try { fx = evalExpr(fExpr, { x: x }, degMode); } catch (e) { fx = NaN; }
      if (gExpr && gExpr.trim()) {
        try { gx = evalExpr(gExpr, { x: x }, degMode); } catch (e) { gx = NaN; }
      }
      if (isFinite(fx)) {
        if (fx < minY) { minY = fx; minIdx = i; }
        if (fx > maxY) { maxY = fx; maxIdx = i; }
      }
      var signChange = i > 0 && isFinite(rows[i - 1].fx) && isFinite(fx) &&
        ((rows[i - 1].fx < 0 && fx > 0) || (rows[i - 1].fx > 0 && fx < 0) || fx === 0);
      rows.push({ x: x, fx: fx, gx: gx, isMin: false, isMax: false, signChange: signChange });
    }
    if (minIdx >= 0) rows[minIdx].isMin = true;
    if (maxIdx >= 0) rows[maxIdx].isMax = true;
    return {
      ok: true,
      rows: rows,
      minY: isFinite(minY) ? minY : null,
      maxY: isFinite(maxY) ? maxY : null,
      stepUsed: step,
      capped: count === 45
    };
  }

  function gaussianElim(mat) {
    var n = mat.length;
    var A = mat.map(function (r) { return r.slice(); });
    for (var i = 0; i < n; i++) {
      var maxR = i;
      for (var k = i + 1; k < n; k++) {
        if (Math.abs(A[k][i]) > Math.abs(A[maxR][i])) maxR = k;
      }
      var tmp = A[i]; A[i] = A[maxR]; A[maxR] = tmp;
      if (Math.abs(A[i][i]) < 1e-12) return { ok: false, message: 'Hệ vô nghiệm hoặc vô số nghiệm (định thức = 0).' };
      for (var r = i + 1; r < n; r++) {
        var f = A[r][i] / A[i][i];
        for (var c = i; c <= n; c++) A[r][c] -= f * A[i][c];
      }
    }
    var x = new Array(n);
    for (var j = n - 1; j >= 0; j--) {
      var s = A[j][n];
      for (var cc = j + 1; cc < n; cc++) s -= A[j][cc] * x[cc];
      x[j] = Math.abs(s / A[j][j]) < 1e-12 ? 0 : s / A[j][j];
    }
    return { ok: true, values: x };
  }

  function solveSystem2(a1, b1, c1, a2, b2, c2) {
    return gaussianElim([[a1, b1, c1], [a2, b2, c2]]);
  }

  function solveSystem3(r1, r2, r3) {
    return gaussianElim([r1, r2, r3]);
  }

  // Giải đa thức thực bậc 2, 3, 4 (hệ số từ bậc cao xuống thấp)
  function solvePoly(coeffs) {
    var c = coeffs.slice();
    while (c.length > 1 && Math.abs(c[0]) < 1e-12) c.shift();
    var deg = c.length - 1;
    if (deg <= 0) return { ok: false, message: 'Hệ số bậc cao nhất phải khác 0.' };
    if (deg === 1) {
      return { ok: true, deg: 1, roots: [-c[1] / c[0]], extrema: [] };
    }
    if (deg === 2) {
      var a = c[0], b = c[1], cc = c[2];
      var delta = b * b - 4 * a * cc;
      var xv = -b / (2 * a);
      var yv = a * xv * xv + b * xv + cc;
      var roots2 = [];
      if (delta > 1e-12) {
        roots2.push((-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a));
        roots2.sort(function (u, v) { return u - v; });
      } else if (Math.abs(delta) <= 1e-12) {
        roots2.push(xv);
      }
      return { ok: true, deg: 2, delta: delta, roots: roots2, extrema: [{ label: a > 0 ? 'GTNN' : 'GTLN', x: xv, y: yv }] };
    }
    if (deg === 3) {
      var a3 = c[0], b3 = c[1] / a3, c3 = c[2] / a3, d3 = c[3] / a3;
      var p = c3 - (b3 * b3) / 3;
      var q = (2 * b3 * b3 * b3) / 27 - (b3 * c3) / 3 + d3;
      var disc = (q * q) / 4 + (p * p * p) / 27;
      var roots3 = [];
      if (disc > 1e-12) {
        var sd = Math.sqrt(disc);
        var u = Math.cbrt(-q / 2 + sd);
        var v = Math.cbrt(-q / 2 - sd);
        roots3.push(u + v - b3 / 3);
      } else if (Math.abs(disc) <= 1e-12) {
        var u0 = Math.cbrt(-q / 2);
        roots3.push(2 * u0 - b3 / 3, -u0 - b3 / 3);
      } else {
        var rr = 2 * Math.sqrt(-p / 3);
        var ang = Math.acos(Math.max(-1, Math.min(1, (-q / 2) / Math.sqrt(-p * p * p / 27))));
        roots3.push(
          rr * Math.cos(ang / 3) - b3 / 3,
          rr * Math.cos((ang + 2 * Math.PI) / 3) - b3 / 3,
          rr * Math.cos((ang + 4 * Math.PI) / 3) - b3 / 3
        );
      }
      roots3 = uniqSorted(roots3);
      var dEx = solvePoly([3 * c[0], 2 * c[1], c[2]]);
      var ext3 = (dEx.roots || []).map(function (xr) {
        var yr = ((c[0] * xr + c[1]) * xr + c[2]) * xr + c[3];
        var d2 = 6 * c[0] * xr + 2 * c[1];
        return { label: d2 > 0 ? 'Cực tiểu' : 'Cực đại', x: xr, y: yr };
      });
      return { ok: true, deg: 3, roots: roots3, extrema: ext3 };
    }
    if (deg === 4) {
      // Durand-Kerner trên số phức tìm cả 4 nghiệm rồi lọc nghiệm thực
      var lead = c[0];
      var p4 = c.map(function (x) { return x / lead; });
      function cAdd(z1, z2) { return [z1[0] + z2[0], z1[1] + z2[1]]; }
      function cSub(z1, z2) { return [z1[0] - z2[0], z1[1] - z2[1]]; }
      function cMul(z1, z2) { return [z1[0] * z2[0] - z1[1] * z2[1], z1[0] * z2[1] + z1[1] * z2[0]]; }
      function cDiv(z1, z2) {
        var den = z2[0] * z2[0] + z2[1] * z2[1];
        return [(z1[0] * z2[0] + z1[1] * z2[1]) / den, (z1[1] * z2[0] - z1[0] * z2[1]) / den];
      }
      function pEval(z) {
        var acc = [p4[0], 0];
        for (var i = 1; i < p4.length; i++) acc = cAdd(cMul(acc, z), [p4[i], 0]);
        return acc;
      }
      var zs = [[0.4, 0.9], [-0.5, 0.8], [-0.6, -0.7], [0.7, -0.6]];
      for (var it = 0; it < 120; it++) {
        var maxMove = 0;
        for (var i = 0; i < 4; i++) {
          var den = [1, 0];
          for (var j = 0; j < 4; j++) if (i !== j) den = cMul(den, cSub(zs[i], zs[j]));
          var delta4 = cDiv(pEval(zs[i]), den);
          zs[i] = cSub(zs[i], delta4);
          maxMove = Math.max(maxMove, Math.hypot(delta4[0], delta4[1]));
        }
        if (maxMove < 1e-11) break;
      }
      var realRoots = zs.filter(function (z) { return Math.abs(z[1]) < 1e-5; }).map(function (z) { return z[0]; });
      realRoots = uniqSorted(realRoots);
      var d4 = solvePoly([4 * c[0], 3 * c[1], 2 * c[2], c[3]]);
      var ext4 = (d4.roots || []).map(function (xr) {
        var yr = (((c[0] * xr + c[1]) * xr + c[2]) * xr + c[3]) * xr + c[4];
        var d2 = (12 * c[0] * xr + 6 * c[1]) * xr + 2 * c[2];
        return { label: d2 > 0 ? 'Cực tiểu' : 'Cực đại', x: xr, y: yr };
      });
      return { ok: true, deg: 4, roots: realRoots, extrema: ext4 };
    }
    return { ok: false, message: 'Hỗ trợ giải đa thức đến bậc 4.' };
  }

  function uniqSorted(arr) {
    var s = arr.filter(isFinite).map(function (x) { return Math.abs(x) < 1e-9 ? 0 : x; }).sort(function (a, b) { return a - b; });
    var out = [];
    for (var i = 0; i < s.length; i++) {
      if (out.length === 0 || Math.abs(s[i] - out[out.length - 1]) > 1e-5) out.push(s[i]);
    }
    return out;
  }

  function solveIneq(coeffs, op) {
    var res = solvePoly(coeffs);
    if (!res.ok) return res;
    var strict = op === '>' || op === '<';
    var wantPos = op === '>' || op === '>=';
    var roots = res.roots;
    function evalP(x) {
      var acc = 0;
      for (var i = 0; i < coeffs.length; i++) acc = acc * x + coeffs[i];
      return acc;
    }
    var bounds = [-Infinity].concat(roots).concat([Infinity]);
    var intervals = [];
    for (var i = 0; i < bounds.length - 1; i++) {
      var a = bounds[i], b = bounds[i + 1];
      var mid = !isFinite(a) ? (isFinite(b) ? b - 1 : 0) : (!isFinite(b) ? a + 1 : (a + b) / 2);
      var y = evalP(mid);
      var ok = wantPos ? y > 0 : y < 0;
      if (ok) {
        var lB = !isFinite(a) ? '(-\\infty' : (strict ? '(' : '[') + toSymbolic(a).tex;
        var rB = !isFinite(b) ? '+\\infty)' : toSymbolic(b).tex + (strict ? ')' : ']');
        intervals.push(lB + '; ' + rB);
      }
    }
    if (!strict && intervals.length === 0) {
      // Nghiệm đơn rời rạc
      if (roots.length > 0) return { ok: true, latex: 'S = \\{' + roots.map(function (r) { return toSymbolic(r).tex; }).join('; ') + '\\}' };
    }
    return {
      ok: true,
      latex: intervals.length ? 'S = ' + intervals.join(' \\cup ') : 'S = \\varnothing',
      roots: roots
    };
  }

  /* =========================================================
     4. CẨM NANG BẤM CASIO THỰC CHIẾN (9 CHƯƠNG · CÓ NÚT NẠP THỬ)
     ========================================================= */
  var RECIPES = [
    {
      chapter: 'Chương I',
      title: 'Tìm GTLN / GTNN & đếm nghiệm lượng giác bằng TABLE',
      preset: { menu: 'table', deg: false, expr: '2sin(x) + cos(2x)', gExpr: '', start: 0, end: 6.283, step: 0.262 },
      steps: [
        'Bấm <code>MENU 8</code> (TABLE), chuyển đơn vị góc sang <strong>[R]</strong> (Radian).',
        'Nhập $f(x) = 2\\sin x + \\cos 2x$, chọn <code>Start = 0</code>, <code>End = 2\\pi</code>, <code>Step = \\pi/12</code>.',
        'Đọc dòng tô sáng <strong>Max</strong> và <strong>Min</strong> để chốt tập giá trị; kiểm tra nơi đổi dấu để đếm nghiệm.'
      ],
      tip: 'Luôn để đúng [R] khi nhập bước nhảy theo $\\pi$, nếu để [D] bảng sẽ trả kết quả sai.'
    },
    {
      chapter: 'Chương II',
      title: 'Tính tổng dãy số bằng phím xích-ma ∑',
      preset: { menu: 'calc', deg: false, expr: 'sum(2x + 3, 1, 10)' },
      steps: [
        'Trong <code>MENU 1</code>, bấm <code>SHIFT + x</code> (hoặc nút <code>∑</code>) để mở tổng xích-ma.',
        'Nhập công thức $u_x = 2x + 3$, cận dưới $1$, cận trên $10$ rồi bấm <code>=</code>.',
        'Kiểm chứng nhanh tổng CSC: $S_{10} = \\frac{10(5 + 23)}{2} = 140$.'
      ],
      tip: 'Dùng tương tự cho cấp số nhân $u_x = 3 \\cdot 2^{x-1}$ để kiểm tra lại đáp án tự luận.'
    },
    {
      chapter: 'Chương III',
      title: 'Tính nhanh giá trị đại diện & kiểm tra số trung bình',
      preset: { menu: 'solver', solver: 'stats' },
      steps: [
        'Với bảng ghép nhóm, bấm sang tab <strong>Giải Toán 11 → Thống kê ghép nhóm</strong>.',
        'Nhập các khoảng $[a_i; b_i)$ và tần số $n_i$ (bật hiệu chỉnh $\\pm 0{,}5$ nếu mẫu rời rạc).',
        'Đối chiếu từng bước thay số cho $\\bar{x}, M_e, Q_1, Q_3, \\Delta_Q, M_o$.'
      ],
      tip: 'Phân biệt rõ tần số tích lũy $C$ của nhóm đứng trước với tần số $n_m$ của chính nhóm chứa trung vị.'
    },
    {
      chapter: 'Chương IV',
      title: 'Rút gọn tỉ số & căn thức cạnh hình không gian',
      preset: { menu: 'calc', deg: true, expr: 'sqrt(3)/2 * sqrt(2)' },
      steps: [
        'Dùng phím <code>S⇔D</code> sau khi bấm <code>=</code> để máy trả đúng dạng căn tối giản.',
        'Ví dụ tính $d = \\frac{a\\sqrt{3}}{2}\\cdot \\sqrt{2}$ (cho $a=1$) sẽ tự rút gọn thành $\\frac{\\sqrt{6}}{2}$.'
      ],
      tip: 'Trên Casio 580VN X nên gán $a = 1$ khi kiểm tra nhanh tỉ số cạnh, góc hoặc thể tích theo $a$.'
    },
    {
      chapter: 'Chương V',
      title: 'Dò giới hạn dạng 0/0 bằng CALC tại x0 + 10^-7',
      preset: { menu: 'calc', deg: false, expr: '(sqrt(2x+1) - 3)/(x - 4)', calcX: '4.0000001' },
      steps: [
        'Nhập biểu thức $\\frac{\\sqrt{2x+1} - 3}{x - 4}$ vào dòng nhập.',
        'Bấm <code>CALC</code> và gán <code>X = 4 + 10^-7</code> (<code>4.0000001</code>) rồi bấm <code>=</code>.',
        'Đọc kết quả $\\approx 0{,}333333...$ rồi bấm <code>S⇔D</code> để chốt $\\frac{1}{3}$.'
      ],
      tip: 'Không gán đúng $X = 4$ vì mẫu bằng $0$ sẽ báo Math ERROR.'
    },
    {
      chapter: 'Chương V',
      title: 'Dò giới hạn x → -∞ (bẫy căn bậc chẵn)',
      preset: { menu: 'calc', deg: false, expr: 'sqrt(x^2 + 6x + 5) + x', calcX: '-1e6' },
      steps: [
        'Nhập $\\sqrt{x^2 + 6x + 5} + x$.',
        'Bấm <code>CALC</code> với <code>X = -1e6</code> (âm lớn — lưu ý dùng <code>-1e6</code> để tránh mất chính xác khi trừ hai số quá lớn).',
        'Kết quả trả về $\\approx -3$ (nếu nhầm dấu sẽ ra $+3$).'
      ],
      tip: 'Với căn bậc chẵn khi $x \\to -\\infty$, nhớ $\\sqrt{x^2} = |x| = -x$.'
    },
    {
      chapter: 'Chương VI',
      title: 'Dò nghiệm PT mũ / lôgarit bằng SHIFT + CALC (SOLVE)',
      preset: { menu: 'calc', deg: false, expr: '2^(x+1) + 2^x = 24', solveX: '2' },
      steps: [
        'Nhập phương trình $2^{x+1} + 2^x = 24$ (dấu <code>=</code> trên bàn phím).',
        'Bấm <code>SOLVE</code> (<code>SHIFT + CALC</code>) và chọn giá trị dò ban đầu $X = 2$.',
        'Máy dò Newton-Raphson trả về $X = 3$ với sai số $L - R = 0$.'
      ],
      tip: 'Đặt ĐKXĐ cho biểu thức dưới dấu $\\log$ trước khi nhận nghiệm.'
    },
    {
      chapter: 'Chương VI',
      title: 'Kiểm tra biểu thức rút gọn lôgarit bằng gán biến',
      preset: { menu: 'calc', deg: false, expr: 'logb(2, 8*16) - (logb(2,8)+logb(2,16))' },
      steps: [
        'Thử chọn giá trị bất kì $A = 8, B = 16$ hoặc gán trực tiếp vào biến $A, B$.',
        'Lấy biểu thức đề bài trừ đi đáp án đang nghi ngờ: nếu trả về <strong>0</strong> thì biến đổi đúng.'
      ],
      tip: 'Mẹo <code>đề - đáp án = 0</code> dùng được cho cả lượng giác, mũ và lôgarit.'
    },
    {
      chapter: 'Chương VII',
      title: 'Tính nhanh góc đường - mặt và góc nhị diện bằng arctan',
      preset: { menu: 'calc', deg: true, expr: 'atan(sqrt(3))' },
      steps: [
        'Chuyển thanh trạng thái LCD sang <strong>[D]</strong> (Độ).',
        'Nhập <code>atan(SH / AH)</code> — ví dụ $\\arctan(\\sqrt{3})$ — rồi bấm <code>=</code> để nhận $60^\\circ$.'
      ],
      tip: 'Nhớ góc giữa hai đường thẳng luôn $\\le 90^\\circ$, còn góc nhị diện thuộc $[0^\\circ; 180^\\circ]$.'
    },
    {
      chapter: 'Chương VIII',
      title: 'Tính xác suất tổ hợp bằng phím nCr',
      preset: { menu: 'calc', deg: false, expr: 'nCr(5,2)*nCr(4,1)/nCr(9,3)' },
      steps: [
        'Ví dụ hộp 5 bi đỏ, 4 bi xanh; chọn ngẫu nhiên 3 bi. Tính xác suất được 2 đỏ, 1 xanh.',
        'Nhập <code>nCr(5,2)*nCr(4,1)/nCr(9,3)</code> rồi bấm <code>=</code> và <code>S⇔D</code> để ra $\\frac{10}{21}$.'
      ],
      tip: 'Phân biệt rõ chọn có thứ tự (<code>nPr</code>) với chọn không thứ tự (<code>nCr</code>).'
    },
    {
      chapter: 'Chương IX',
      title: 'Thử đáp án đạo hàm hàm hợp bằng phím d/dx',
      preset: { menu: 'calc', deg: false, expr: 'deriv(sin(2x+1)^3, 0.5)' },
      steps: [
        'Để kiểm tra $f\'(x)$ của $f(x) = \\sin^3(2x+1)$, chuyển LCD sang <strong>[R]</strong> (Radian).',
        'Bấm <code>d/dx</code> nhập <code>deriv(sin(2x+1)^3, 0.5)</code> để tính số $f\'(0{,}5)$.',
        'Thay $x = 0{,}5$ vào đáp án $6\\sin^2(2x+1)\\cos(2x+1)$ đối chiếu: trùng nhau là chính xác!'
      ],
      tip: 'Mọi bài đạo hàm lượng giác BẮT BUỘC để chế độ [R] Radian!'
    }
  ];

  /* =========================================================
     5. TRẠNG THÁI & LOGIC NỘI BỘ CỦA MODULE CASIO
     ========================================================= */
  var state = {
    tab: 'sim',          // sim | solver | recipes
    menu: 'calc',        // calc | table | eqn | ineq
    degMode: true,
    shift: false,
    alpha: false,
    expr: 'sin(60)',
    cursor: 7,
    lastResult: null,    // { value, symbolic, expr, mode }
    sdMode: 'sym',       // sym | dec
    ans: 0,
    mem: 0,
    vars: { x: 0, y: 0, m: 0, a: 0, b: 0, c: 0 },
    history: [],         // [{ expr, resultTex, value }]
    histIdx: -1,
    calcPrompt: null,    // null | { mode: 'calc'|'solve'|'sto', varName: 'x' }
    calcInput: '',
    errorMsg: '',
    // TABLE state
    tblF: 'x^3 - 3x',
    tblG: '',
    tblStart: -2,
    tblEnd: 3,
    tblStep: 0.5,
    tblRes: null,
    // EQN state
    eqnType: 'poly2',    // sys2 | sys3 | poly2 | poly3 | poly4
    eqnVals: { a1: 1, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1, a3: 1, b3: 2, c3: 1, d3: 8, a0: 1, b0: 0, c0: -5, d0: 0, e0: 4 },
    eqnRes: null,
    // INEQ state
    ineqDeg: 2,
    ineqOp: '>',
    ineqVals: [1, -3, 2, 0],
    ineqRes: null,
    // SOLVER state
    solverTab: 'seq',    // seq | stats | trig | tangent
    seqMode: 'two_terms', // u1_d | two_terms | u1_s
    seqKind: 'csc',      // csc | csn
    seqP1: 2, seqP2: 5, seqP3: 6, seqP4: 14, seqN: 10,
    seqRes: null,
    statsRows: [
      { a: 0, b: 10, n: 4 },
      { a: 10, b: 20, n: 10 },
      { a: 20, b: 30, n: 6 }
    ],
    statsAdjust: false,
    statsRes: null,
    trigFn: 'sin', trigA: 1, trigB: 0, trigV: '0.5', trigLo: 0, trigHi: 360, trigRes: null,
    angVal: 60, angUnit: 'deg',
    tanExpr: 'x^3 - 3x', tanMode: 'x0', tanX0: 2, tanK: 0, tanRes: null
  };

  var activeCallbacks = {};

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function insertAtCursor(str) {
    state.errorMsg = '';
    var e = state.expr || '';
    var c = Math.max(0, Math.min(state.cursor, e.length));
    state.expr = e.slice(0, c) + str + e.slice(c);
    state.cursor = c + str.length;
    state.shift = false;
    state.alpha = false;
  }

  function doEval() {
    state.errorMsg = '';
    var expr = (state.expr || '').trim();
    if (!expr) return;
    if (expr.indexOf('=') !== -1) {
      var sr = solveEquation(expr, state.vars.x || 1, state.degMode, Object.assign({ ans: state.ans, m: state.mem }, state.vars));
      if (!sr.ok) { state.errorMsg = sr.message; return; }
      state.vars.x = sr.root;
      state.ans = sr.root;
      state.lastResult = {
        value: sr.root,
        symbolic: sr.symbolic,
        expr: expr,
        mode: 'solve',
        residual: sr.residual
      };
      state.sdMode = 'sym';
      state.history.push({ expr: expr, value: sr.root, tex: 'X = ' + sr.symbolic.tex });
      state.histIdx = state.history.length;
      return;
    }
    try {
      var vMap = Object.assign({ ans: state.ans, m: state.mem }, state.vars);
      var val = evalExpr(expr, vMap, state.degMode);
      if (!isFinite(val)) { state.errorMsg = 'Math ERROR (chia 0, căn âm hoặc ngoài TXĐ)'; return; }
      state.ans = val;
      var sym = toSymbolic(val);
      state.lastResult = { value: val, symbolic: sym, expr: expr, mode: 'calc' };
      state.sdMode = sym.exact ? 'sym' : 'dec';
      state.history.push({ expr: expr, value: val, tex: sym.tex });
      if (state.history.length > 30) state.history.shift();
      state.histIdx = state.history.length;
    } catch (e) {
      state.errorMsg = e.message || 'Syntax ERROR';
    }
  }

  function computeGroupedStatsFull(rows, adjustDiscrete) {
    var clean = rows
      .map(function (r) { return { a: Number(r.a), b: Number(r.b), n: Number(r.n) }; })
      .filter(function (r) { return isFinite(r.a) && isFinite(r.b) && isFinite(r.n) && r.b > r.a && r.n >= 0; });
    if (clean.length === 0) return { ok: false, message: 'Cần ít nhất 1 nhóm hợp lệ (b > a, n >= 0).' };
    if (adjustDiscrete) {
      clean = clean.map(function (r) { return { a: r.a - 0.5, b: r.b + 0.5, n: r.n }; });
    }
    var n = 0, sum = 0;
    clean.forEach(function (g) {
      g.h = g.b - g.a;
      g.xi = (g.a + g.b) / 2;
      n += g.n;
      sum += g.n * g.xi;
    });
    if (n <= 0) return { ok: false, message: 'Tổng tần số n phải > 0.' };
    var mean = sum / n;
    function quant(r) {
      var target = (r * n) / 4;
      var cum = 0;
      for (var i = 0; i < clean.length; i++) {
        var g = clean[i];
        if (cum + g.n >= target && g.n > 0) {
          return { g: g, C: cum, target: target, val: g.a + ((target - cum) / g.n) * g.h };
        }
        cum += g.n;
      }
      var last = clean[clean.length - 1];
      return { g: last, C: n - last.n, target: target, val: last.b };
    }
    var q1 = quant(1), me = quant(2), q3 = quant(3);
    var mxIdx = 0;
    for (var i = 1; i < clean.length; i++) if (clean[i].n > clean[mxIdx].n) mxIdx = i;
    var gm = clean[mxIdx];
    var nPrev = mxIdx > 0 ? clean[mxIdx - 1].n : 0;
    var nNext = mxIdx < clean.length - 1 ? clean[mxIdx + 1].n : 0;
    var den = (gm.n - nPrev) + (gm.n - nNext);
    var mode = den === 0 ? gm.xi : gm.a + ((gm.n - nPrev) / den) * gm.h;
    return {
      ok: true, groups: clean, n: n, sum: sum, mean: mean,
      q1: q1, me: me, q3: q3, dq: q3.val - q1.val,
      mode: { g: gm, nPrev: nPrev, nNext: nNext, val: mode }
    };
  }

  function solveSeqStepByStep(kind, mode, p1, p2, p3, p4, nTarget) {
    var steps = [];
    var u1, dq, ok = true, msg = '';
    if (mode === 'u1_d') {
      u1 = p1; dq = p2;
      steps.push('Đã biết trực tiếp $u_1 = ' + fmtTexNum(u1, 4) + '$ và ' + (kind === 'csc' ? 'công sai $d = ' : 'công bội $q = ') + fmtTexNum(dq, 4) + '$.');
    } else if (mode === 'two_terms') {
      var a = Math.round(p1), ua = p2, b = Math.round(p3), ub = p4;
      if (a < 1 || b < 1 || a === b) return { ok: false, message: 'Chỉ số hai số hạng phải nguyên dương và khác nhau.' };
      if (kind === 'csc') {
        dq = (ub - ua) / (b - a);
        u1 = ua - (a - 1) * dq;
        steps.push('Từ $u_{' + b + '} - u_{' + a + '} = (' + b + ' - ' + a + ')d \\Rightarrow d = \\frac{' + fmtTexNum(ub, 4) + ' - (' + fmtTexNum(ua, 4) + ')}{' + (b - a) + '} = ' + fmtTexNum(dq, 4) + '$.');
        steps.push('$u_1 = u_{' + a + '} - ' + (a - 1) + 'd = ' + fmtTexNum(u1, 4) + '$.');
      } else {
        if (Math.abs(ua) < 1e-12) return { ok: false, message: 'Số hạng đã cho phải khác 0 để tìm công bội q.' };
        var ratio = ub / ua;
        var diff = b - a;
        if (ratio < 0 && Math.abs(diff) % 2 === 0) return { ok: false, message: 'Không tồn tại q thực vì $q^{' + diff + '} < 0$.' };
        dq = ratio < 0 ? -Math.pow(-ratio, 1 / diff) : Math.pow(ratio, 1 / diff);
        u1 = ua / Math.pow(dq, a - 1);
        steps.push('$q^{' + diff + '} = \\frac{u_{' + b + '}}{u_{' + a + '}} = ' + fmtTexNum(ratio, 4) + ' \\Rightarrow q = ' + fmtTexNum(dq, 4) + '$.');
        steps.push('$u_1 = \\frac{u_{' + a + '}}{q^{' + (a - 1) + '}} = ' + fmtTexNum(u1, 4) + '$.');
      }
    } else {
      // u1_s: biết u1 và S_n (p1=u1, p2=nS, p3=Sn)
      u1 = p1;
      var nS = Math.round(p2), Sn = p3;
      if (nS < 2) return { ok: false, message: 'Số hạng tổng n phải >= 2.' };
      if (kind === 'csc') {
        dq = ((2 * Sn) / nS - 2 * u1) / (nS - 1);
        steps.push('Từ $S_{' + nS + '} = \\frac{' + nS + '[2u_1 + (' + (nS - 1) + ')d]}{2} = ' + fmtTexNum(Sn, 4) + ' \\Rightarrow d = ' + fmtTexNum(dq, 4) + '$.');
      } else {
        // Giải q^(nS) - (Sn/u1)q + (Sn/u1 - 1) = 0 bằng SOLVE
        if (Math.abs(u1) < 1e-12) return { ok: false, message: 'u1 phải khác 0.' };
        var rS = Sn / u1;
        var eq = 'x^' + nS + ' - (' + rS + ')*x + (' + (rS - 1) + ')';
        var sr = solveEquation(eq, 2, false);
        if (!sr.ok || Math.abs(sr.root - 1) < 1e-4) {
          return { ok: false, message: 'Không dò được công bội q != 1 khớp S_n.' };
        }
        dq = sr.root;
        steps.push('Giải phương trình $u_1\\frac{q^{' + nS + '}-1}{q-1} = ' + fmtTexNum(Sn, 4) + ' \\Rightarrow q \\approx ' + fmtTexNum(dq, 4) + '$.');
      }
    }
    var n = Math.max(1, Math.round(nTarget));
    var un, sn, sInf = null;
    if (kind === 'csc') {
      un = u1 + (n - 1) * dq;
      sn = (n * (2 * u1 + (n - 1) * dq)) / 2;
      steps.push('$u_{' + n + '} = u_1 + ' + (n - 1) + 'd = ' + fmtTexNum(un, 4) + '$.');
      steps.push('$S_{' + n + '} = \\frac{' + n + '[2u_1 + ' + (n - 1) + 'd]}{2} = ' + fmtTexNum(sn, 4) + '$.');
    } else {
      un = u1 * Math.pow(dq, n - 1);
      sn = Math.abs(dq - 1) < 1e-12 ? n * u1 : (u1 * (Math.pow(dq, n) - 1)) / (dq - 1);
      steps.push('$u_{' + n + '} = u_1\\cdot q^{' + (n - 1) + '} = ' + fmtTexNum(un, 4) + '$.');
      steps.push('$S_{' + n + '} = ' + fmtTexNum(sn, 4) + '$.');
      if (Math.abs(dq) < 1) {
        sInf = u1 / (1 - dq);
        steps.push('Do $|q| < 1$, tổng CSN lùi vô hạn: $S = \\frac{u_1}{1-q} = ' + toSymbolic(sInf).tex + ' \\approx ' + fmtTexNum(sInf, 4) + '$.');
      }
    }
    return { ok: ok, message: msg, kind: kind, u1: u1, dq: dq, n: n, un: un, sn: sn, sInf: sInf, steps: steps };
  }

  function solveTrigEq(fn, a, b, vStr, loDeg, hiDeg) {
    if (Math.abs(a) < 1e-12) return { ok: false, message: 'Hệ số a của x phải khác 0.' };
    var v;
    try { v = evalExpr(vStr, {}, true); } catch (e) { v = NaN; }
    if (!isFinite(v)) return { ok: false, message: 'Giá trị v không hợp lệ.' };
    if ((fn === 'sin' || fn === 'cos') && Math.abs(v) > 1 + 1e-9) {
      return { ok: true, empty: true, latex: '\\text{Phương trình vô nghiệm vì } |' + fmtTexNum(v, 3) + '| > 1.', roots: [] };
    }
    var alphaRad = fn === 'sin' ? Math.asin(Math.max(-1, Math.min(1, v)))
      : fn === 'cos' ? Math.acos(Math.max(-1, Math.min(1, v)))
        : Math.atan(v);
    var alphaDeg = (alphaRad * 180) / Math.PI;
    var aTex = toSymbolic(alphaRad).tex;
    var form = '';
    var lo = loDeg * Math.PI / 180;
    var hi = hiDeg * Math.PI / 180;
    var rootsRad = [];

    function collectFamily(baseRad, periodRad) {
      var kMin = Math.floor((a * (a > 0 ? lo : hi) + b - baseRad) / periodRad) - 2;
      var kMax = Math.ceil((a * (a > 0 ? hi : lo) + b - baseRad) / periodRad) + 2;
      for (var k = kMin; k <= kMax; k++) {
        var xr = (baseRad + k * periodRad - b) / a;
        if (xr >= lo - 1e-7 && xr <= hi + 1e-7) rootsRad.push(xr);
      }
    }

    if (fn === 'sin') {
      form = 'ax+b = ' + aTex + ' + k2\\pi \\quad \\text{hoặc} \\quad ax+b = \\pi - ' + aTex + ' + k2\\pi';
      collectFamily(alphaRad, 2 * Math.PI);
      collectFamily(Math.PI - alphaRad, 2 * Math.PI);
    } else if (fn === 'cos') {
      form = 'ax+b = \\pm ' + aTex + ' + k2\\pi';
      collectFamily(alphaRad, 2 * Math.PI);
      collectFamily(-alphaRad, 2 * Math.PI);
    } else {
      form = 'ax+b = ' + aTex + ' + k\\pi';
      collectFamily(alphaRad, Math.PI);
    }
    rootsRad = uniqSorted(rootsRad);
    return {
      ok: true, empty: false, alphaDeg: alphaDeg, alphaTex: aTex,
      form: form, roots: rootsRad,
      rootsTex: rootsRad.slice(0, 16).map(function (r) {
        return toSymbolic(r).tex + ' \\;(' + fmtTexNum((r * 180) / Math.PI, 1) + '^\\circ)';
      })
    };
  }

  /* =========================================================
     6. RENDER UI (3 TAB + MÁY TÍNH NỔI KÉO THẢ)
     ========================================================= */
  function renderSimHtml() {
    var statusBar =
      '<div class="casio-status">' +
        '<div class="row" style="gap:4px;">' +
          '<button type="button" class="casio-flag is-on" id="cs-toggle-deg" title="Đổi hệ đơn vị góc Độ / Radian">' + (state.degMode ? 'D' : 'R') + '</button>' +
          '<span class="casio-flag ' + (state.shift ? 'is-shift' : '') + '">S</span>' +
          '<span class="casio-flag ' + (state.alpha ? 'is-alpha' : '') + '">A</span>' +
          '<span class="casio-flag ' + (Math.abs(state.mem) > 1e-12 ? 'is-on' : '') + '">M</span>' +
        '</div>' +
        '<div class="row" style="gap:4px;">' +
          '<span class="casio-menu-tag">' + (state.menu === 'calc' ? 'CALC' : state.menu === 'table' ? 'TABLE' : state.menu === 'eqn' ? 'EQN' : 'INEQ') + '</span>' +
        '</div>' +
      '</div>';

    var menuBar =
      '<div class="casio-menubtns">' +
        '<button type="button" class="casio-mbtn ' + (state.menu === 'calc' ? 'is-active' : '') + '" data-cs-menu="calc">1: Tính</button>' +
        '<button type="button" class="casio-mbtn ' + (state.menu === 'table' ? 'is-active' : '') + '" data-cs-menu="table">8: TABLE</button>' +
        '<button type="button" class="casio-mbtn ' + (state.menu === 'eqn' ? 'is-active' : '') + '" data-cs-menu="eqn">9: EQN</button>' +
        '<button type="button" class="casio-mbtn ' + (state.menu === 'ineq' ? 'is-active' : '') + '" data-cs-menu="ineq">A: INEQ</button>' +
      '</div>';

    if (state.menu === 'table') {
      var tblHtml = '';
      if (state.tblRes && state.tblRes.ok) {
        tblHtml =
          '<div class="row-wrap text-xs" style="gap:6px;">' +
            (state.tblRes.maxY !== null ? '<span class="badge badge-success tabular-nums">Max ≈ ' + fmtDec(state.tblRes.maxY, 4) + '</span>' : '') +
            (state.tblRes.minY !== null ? '<span class="badge badge-warn tabular-nums">Min ≈ ' + fmtDec(state.tblRes.minY, 4) + '</span>' : '') +
            (state.tblRes.capped ? '<span class="text-muted">(tự chỉnh bước để gọn 45 dòng)</span>' : '') +
          '</div>' +
          '<div class="table-scroll" style="max-height:210px; overflow-y:auto;">' +
            '<table class="stats-table casio-table"><thead><tr><th>x</th><th>f(x)</th>' + (state.tblG.trim() ? '<th>g(x)</th>' : '') + '<th>Ghi chú</th></tr></thead><tbody>' +
            state.tblRes.rows.map(function (rw) {
              var cls = rw.isMax ? 'is-max' : rw.isMin ? 'is-min' : rw.signChange ? 'is-sign' : '';
              var tag = rw.isMax ? 'Max' : rw.isMin ? 'Min' : rw.signChange ? 'Đổi dấu' : '';
              return '<tr class="' + cls + '"><td class="tabular-nums">' + fmtDec(rw.x, 4) + '</td><td class="tabular-nums">' + fmtDec(rw.fx, 5) + '</td>' +
                (state.tblG.trim() ? '<td class="tabular-nums">' + fmtDec(rw.gx, 5) + '</td>' : '') +
                '<td class="text-xs">' + tag + '</td></tr>';
            }).join('') +
            '</tbody></table></div>';
      } else if (state.tblRes && !state.tblRes.ok) {
        tblHtml = '<div class="trap-box text-xs">' + escapeHtml(state.tblRes.message) + '</div>';
      }
      return (
        '<div class="casio-shell">' +
          '<div class="casio-lcd">' + statusBar + '<div class="text-xs" style="padding:4px 0;">MENU 8 · Bảng giá trị f(x), g(x) (tối đa 45 dòng)</div></div>' +
          menuBar +
          '<div class="stack-xs">' +
            '<div class="calc-grid-2">' +
              '<label class="text-xs text-muted">f(x)<input id="cs-tbl-f" class="input" value="' + escapeHtml(state.tblF) + '" placeholder="x^3 - 3x" style="margin-top:2px;"></label>' +
              '<label class="text-xs text-muted">g(x) (tùy chọn)<input id="cs-tbl-g" class="input" value="' + escapeHtml(state.tblG) + '" placeholder="VD: 2x" style="margin-top:2px;"></label>' +
            '</div>' +
            '<div class="calc-grid">' +
              '<label class="text-xs text-muted">Start<input id="cs-tbl-start" type="number" step="any" class="input" value="' + state.tblStart + '" style="margin-top:2px;"></label>' +
              '<label class="text-xs text-muted">End<input id="cs-tbl-end" type="number" step="any" class="input" value="' + state.tblEnd + '" style="margin-top:2px;"></label>' +
              '<label class="text-xs text-muted">Step<input id="cs-tbl-step" type="number" step="any" class="input" value="' + state.tblStep + '" style="margin-top:2px;"></label>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-sm" id="cs-tbl-run">Xuất bảng giá trị</button>' +
            tblHtml +
          '</div>' +
        '</div>'
      );
    }

    if (state.menu === 'eqn') {
      var ev = state.eqnVals;
      var formHtml = '';
      if (state.eqnType === 'sys2') {
        formHtml =
          '<div class="text-xs text-muted">Hệ: $a_1x + b_1y = c_1$ và $a_2x + b_2y = c_2$</div>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">a₁<input id="eq-a1" type="number" step="any" class="input" value="' + ev.a1 + '"></label>' +
            '<label class="text-xs">b₁<input id="eq-b1" type="number" step="any" class="input" value="' + ev.b1 + '"></label>' +
            '<label class="text-xs">c₁<input id="eq-c1" type="number" step="any" class="input" value="' + ev.c1 + '"></label>' +
            '<label class="text-xs">a₂<input id="eq-a2" type="number" step="any" class="input" value="' + ev.a2 + '"></label>' +
            '<label class="text-xs">b₂<input id="eq-b2" type="number" step="any" class="input" value="' + ev.b2 + '"></label>' +
            '<label class="text-xs">c₂<input id="eq-c2" type="number" step="any" class="input" value="' + ev.c2 + '"></label>' +
          '</div>';
      } else if (state.eqnType === 'sys3') {
        formHtml =
          '<div class="text-xs text-muted">Hệ 3 ẩn: $a_ix + b_iy + c_iz = d_i$</div>' +
          '<div class="calc-grid-4">' +
            ['a1', 'b1', 'c1', 'c2', 'a2', 'b2', 'a3', 'b3', 'c3', 'd3', 'a0', 'b0'].slice(0, 0).join('') +
            '<input id="e3-00" type="number" step="any" class="input" value="1" placeholder="a1">' +
            '<input id="e3-01" type="number" step="any" class="input" value="1" placeholder="b1">' +
            '<input id="e3-02" type="number" step="any" class="input" value="1" placeholder="c1">' +
            '<input id="e3-03" type="number" step="any" class="input" value="6" placeholder="d1">' +
            '<input id="e3-10" type="number" step="any" class="input" value="2" placeholder="a2">' +
            '<input id="e3-11" type="number" step="any" class="input" value="-1" placeholder="b2">' +
            '<input id="e3-12" type="number" step="any" class="input" value="1" placeholder="c2">' +
            '<input id="e3-13" type="number" step="any" class="input" value="3" placeholder="d2">' +
            '<input id="e3-20" type="number" step="any" class="input" value="1" placeholder="a3">' +
            '<input id="e3-21" type="number" step="any" class="input" value="2" placeholder="b3">' +
            '<input id="e3-22" type="number" step="any" class="input" value="-1" placeholder="c3">' +
            '<input id="e3-23" type="number" step="any" class="input" value="2" placeholder="d3">' +
          '</div>';
      } else {
        var deg = state.eqnType === 'poly2' ? 2 : state.eqnType === 'poly3' ? 3 : 4;
        var labels = deg === 2 ? ['a (x²)', 'b (x)', 'c'] : deg === 3 ? ['a (x³)', 'b (x²)', 'c (x)', 'd'] : ['a (x⁴)', 'b (x³)', 'c (x²)', 'd (x)', 'e'];
        var defs = deg === 2 ? [1, -3, 2] : deg === 3 ? [1, -6, 11, -6] : [1, 0, -5, 0, 4];
        formHtml = '<div class="calc-grid">' + labels.map(function (lb, i) {
          return '<label class="text-xs">' + lb + '<input id="ep-' + i + '" type="number" step="any" class="input" value="' + defs[i] + '"></label>';
        }).join('') + '</div>';
      }
      var resHtml = '';
      if (state.eqnRes) {
        if (!state.eqnRes.ok) {
          resHtml = '<div class="trap-box text-xs">' + escapeHtml(state.eqnRes.message) + '</div>';
        } else if (state.eqnRes.values) {
          var vNames = ['x', 'y', 'z'];
          resHtml = '<div class="solution-box text-sm">' + state.eqnRes.values.map(function (v, i) {
            var sym = toSymbolic(v);
            return '<div>$' + vNames[i] + ' = ' + sym.tex + '$' + (sym.exact && sym.kind !== 'int' ? ' ≈ ' + sym.decimal : '') + '</div>';
          }).join('') + '</div>';
        } else {
          resHtml = '<div class="solution-box text-sm">' +
            (state.eqnRes.roots.length === 0
              ? 'Phương trình vô nghiệm thực.'
              : state.eqnRes.roots.map(function (rt, i) {
                var sym = toSymbolic(rt);
                return '<div>$x_{' + (i + 1) + '} = ' + sym.tex + '$' + (sym.exact && sym.kind !== 'int' ? ' ≈ ' + sym.decimal : '') + '</div>';
              }).join('')) +
            (state.eqnRes.extrema && state.eqnRes.extrema.length
              ? '<div class="text-xs text-muted" style="margin-top:4px;">' + state.eqnRes.extrema.map(function (ex) {
                return ex.label + ': $(' + fmtTexNum(ex.x, 3) + '; ' + fmtTexNum(ex.y, 3) + ')$';
              }).join(' · ') + '</div>'
              : '') +
          '</div>';
        }
      }
      return (
        '<div class="casio-shell">' +
          '<div class="casio-lcd">' + statusBar + '<div class="text-xs" style="padding:4px 0;">MENU 9 · Giải phương trình &amp; hệ phương trình</div></div>' +
          menuBar +
          '<div class="stack-xs">' +
            '<select id="cs-eqn-type" class="select">' +
              '<option value="sys2"' + (state.eqnType === 'sys2' ? ' selected' : '') + '>Hệ PT bậc nhất 2 ẩn</option>' +
              '<option value="sys3"' + (state.eqnType === 'sys3' ? ' selected' : '') + '>Hệ PT bậc nhất 3 ẩn</option>' +
              '<option value="poly2"' + (state.eqnType === 'poly2' ? ' selected' : '') + '>PT bậc 2 (kèm đỉnh)</option>' +
              '<option value="poly3"' + (state.eqnType === 'poly3' ? ' selected' : '') + '>PT bậc 3 (kèm cực trị)</option>' +
              '<option value="poly4"' + (state.eqnType === 'poly4' ? ' selected' : '') + '>PT bậc 4 (kèm cực trị)</option>' +
            '</select>' +
            formHtml +
            '<button type="button" class="btn btn-primary btn-sm" id="cs-eqn-run">Giải ngay</button>' +
            resHtml +
          '</div>' +
        '</div>'
      );
    }

    if (state.menu === 'ineq') {
      var iDeg = state.ineqDeg;
      var iLabels = iDeg === 2 ? ['a (x²)', 'b (x)', 'c'] : ['a (x³)', 'b (x²)', 'c (x)', 'd'];
      return (
        '<div class="casio-shell">' +
          '<div class="casio-lcd">' + statusBar + '<div class="text-xs" style="padding:4px 0;">MENU A · Giải bất phương trình bậc 2, bậc 3</div></div>' +
          menuBar +
          '<div class="stack-xs">' +
            '<div class="row-wrap">' +
              '<select id="cs-ineq-deg" class="select" style="flex:1;">' +
                '<option value="2"' + (iDeg === 2 ? ' selected' : '') + '>Bậc 2</option>' +
                '<option value="3"' + (iDeg === 3 ? ' selected' : '') + '>Bậc 3</option>' +
              '</select>' +
              '<select id="cs-ineq-op" class="select" style="width:110px;">' +
                '<option value=">"' + (state.ineqOp === '>' ? ' selected' : '') + '>&gt; 0</option>' +
                '<option value=">="' + (state.ineqOp === '>=' ? ' selected' : '') + '>&ge; 0</option>' +
                '<option value="<"' + (state.ineqOp === '<' ? ' selected' : '') + '>&lt; 0</option>' +
                '<option value="<="' + (state.ineqOp === '<=' ? ' selected' : '') + '>&le; 0</option>' +
              '</select>' +
            '</div>' +
            '<div class="calc-grid">' + iLabels.map(function (lb, i) {
              return '<label class="text-xs">' + lb + '<input id="ci-' + i + '" type="number" step="any" class="input" value="' + (state.ineqVals[i] || 0) + '"></label>';
            }).join('') + '</div>' +
            '<button type="button" class="btn btn-primary btn-sm" id="cs-ineq-run">Giải BPT</button>' +
            (state.ineqRes
              ? (state.ineqRes.ok
                ? '<div class="solution-box text-sm">Tập nghiệm: $' + state.ineqRes.latex + '$</div>'
                : '<div class="trap-box text-xs">' + escapeHtml(state.ineqRes.message) + '</div>')
              : '') +
          '</div>' +
        '</div>'
      );
    }

    // MENU 1: Calculate (LCD Natural Display 2 tầng + bàn phím fx-580VN X)
    var lr = state.lastResult;
    var resTex = '';
    var resMeta = '';
    if (state.errorMsg) {
      resTex = escapeHtml(state.errorMsg);
    } else if (lr) {
      if (lr.mode === 'solve') {
        resTex = '$X = ' + (state.sdMode === 'sym' ? lr.symbolic.tex : lr.symbolic.decimal.replace(',', '{,}')) + '$';
        resMeta = 'L-R = ' + fmtDec(lr.residual, 10);
      } else {
        resTex = '$' + (state.sdMode === 'sym' ? lr.symbolic.tex : lr.symbolic.decimal.replace(',', '{,}')) + '$';
        if (lr.symbolic.exact && lr.symbolic.kind !== 'int') {
          resMeta = state.sdMode === 'sym' ? ('≈ ' + lr.symbolic.decimal) : 'Dạng chính xác: nhấn S⇔D';
        }
      }
    }

    var promptBar = state.calcPrompt
      ? '<div class="casio-prompt">' +
          '<span class="text-xs font-bold">' +
            (state.calcPrompt.mode === 'solve' ? 'SOLVE X ban đầu =' : state.calcPrompt.mode === 'sto' ? 'Gán biến ' + state.calcPrompt.varName.toUpperCase() + ' =' : 'CALC X =') +
          '</span>' +
          '<input id="cs-prompt-inp" class="input" style="flex:1; padding:4px 8px; height:32px;" value="' + escapeHtml(state.calcInput) + '" placeholder="VD: 4.0000001">' +
          '<button type="button" class="btn btn-primary btn-sm" id="cs-prompt-ok">OK</button>' +
          '<button type="button" class="btn btn-subtle btn-sm" id="cs-prompt-cancel">Hủy</button>' +
        '</div>'
      : '';

    var dispRaw = (state.expr || '').slice(0, state.cursor) + '|' + (state.expr || '').slice(state.cursor);
    return (
      '<div class="casio-shell">' +
        '<div class="casio-lcd">' +
          statusBar +
          '<div class="casio-lcd-expr">$' + exprToTex(state.expr || '') + '$</div>' +
          '<input id="cs-raw-expr" class="casio-raw-input" value="' + escapeHtml(state.expr) + '" placeholder="Nhập biểu thức hoặc gõ phím..." aria-label="Dòng biểu thức Casio" autocomplete="off" spellcheck="false">' +
          '<div class="casio-lcd-res' + (state.errorMsg ? ' is-err' : '') + '">' + (resTex || '<span class="text-xs" style="opacity:0.55;">Con trỏ: ' + escapeHtml(dispRaw) + '</span>') + '</div>' +
          (resMeta ? '<div class="casio-lcd-meta">' + escapeHtml(resMeta) + '</div>' : '') +
        '</div>' +
        promptBar +
        menuBar +
        '<div class="casio-fn-grid">' +
          '<button type="button" class="ck ck-shift" data-ck="SHIFT">SHIFT</button>' +
          '<button type="button" class="ck ck-alpha" data-ck="ALPHA">ALPHA</button>' +
          '<button type="button" class="ck ck-nav" data-ck="LEFT" title="Lùi con trỏ">&lt;</button>' +
          '<button type="button" class="ck ck-nav" data-ck="UP" title="Lịch sử trước">▲</button>' +
          '<button type="button" class="ck ck-nav" data-ck="DOWN" title="Lịch sử sau">▼</button>' +
          '<button type="button" class="ck ck-nav" data-ck="RIGHT" title="Tiến con trỏ">&gt;</button>' +

          '<button type="button" class="ck ck-fn" data-ck="CALC">' + (state.shift ? 'SOLVE' : 'CALC') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="INTEG">' + (state.shift ? 'd/dx' : '∫dx') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="SUM">∑(</button>' +
          '<button type="button" class="ck ck-fn" data-ck="FRAC">a/b</button>' +
          '<button type="button" class="ck ck-fn" data-ck="SQRT">' + (state.shift ? '∛(' : '√(') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="POW">' + (state.shift ? 'x³' : 'x^') + '</button>' +

          '<button type="button" class="ck ck-fn" data-ck="LOGB">logₐb</button>' +
          '<button type="button" class="ck ck-fn" data-ck="LOG">' + (state.shift ? '10^' : 'log') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="LN">' + (state.shift ? 'e^' : 'ln') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="ABS">|x|</button>' +
          '<button type="button" class="ck ck-fn" data-ck="FACT">x!</button>' +
          '<button type="button" class="ck ck-sd" data-ck="SD">S⇔D</button>' +

          '<button type="button" class="ck ck-fn" data-ck="SIN">' + (state.shift ? 'sin⁻¹' : 'sin') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="COS">' + (state.shift ? 'cos⁻¹' : 'cos') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="TAN">' + (state.shift ? 'tan⁻¹' : 'tan') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="LP">(</button>' +
          '<button type="button" class="ck ck-fn" data-ck="RP">)</button>' +
          '<button type="button" class="ck ck-fn" data-ck="NCR">' + (state.shift ? 'nPr' : 'nCr') + '</button>' +

          '<button type="button" class="ck ck-fn" data-ck="VARX">X</button>' +
          '<button type="button" class="ck ck-fn" data-ck="COMMA">,</button>' +
          '<button type="button" class="ck ck-fn" data-ck="PI">π</button>' +
          '<button type="button" class="ck ck-fn" data-ck="MPLUS">' + (state.shift ? 'STO X' : 'M+') + '</button>' +
          '<button type="button" class="ck ck-fn" data-ck="EQ">=</button>' +
          '<button type="button" class="ck ck-fn" data-ck="SOLVE">SOLVE</button>' +
        '</div>' +
        '<div class="casio-num-grid">' +
          '<button type="button" class="ck ck-num" data-ck="7">7</button>' +
          '<button type="button" class="ck ck-num" data-ck="8">8</button>' +
          '<button type="button" class="ck ck-num" data-ck="9">9</button>' +
          '<button type="button" class="ck ck-del" data-ck="DEL">DEL</button>' +
          '<button type="button" class="ck ck-ac" data-ck="AC">AC</button>' +

          '<button type="button" class="ck ck-num" data-ck="4">4</button>' +
          '<button type="button" class="ck ck-num" data-ck="5">5</button>' +
          '<button type="button" class="ck ck-num" data-ck="6">6</button>' +
          '<button type="button" class="ck ck-op" data-ck="*">×</button>' +
          '<button type="button" class="ck ck-op" data-ck="/">÷</button>' +

          '<button type="button" class="ck ck-num" data-ck="1">1</button>' +
          '<button type="button" class="ck ck-num" data-ck="2">2</button>' +
          '<button type="button" class="ck ck-num" data-ck="3">3</button>' +
          '<button type="button" class="ck ck-op" data-ck="+">+</button>' +
          '<button type="button" class="ck ck-op" data-ck="-">−</button>' +

          '<button type="button" class="ck ck-num" data-ck="0">0</button>' +
          '<button type="button" class="ck ck-num" data-ck=".">.</button>' +
          '<button type="button" class="ck ck-num" data-ck="E10">×10ˣ</button>' +
          '<button type="button" class="ck ck-num" data-ck="ANS">Ans</button>' +
          '<button type="button" class="ck ck-eq" data-ck="EXE">=</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSolverHtml() {
    var sub =
      '<div class="segmented segmented-4" style="font-size:0.75rem;">' +
        '<button type="button" class="seg-btn ' + (state.solverTab === 'seq' ? 'is-active' : '') + '" data-sv-tab="seq">CSC/CSN</button>' +
        '<button type="button" class="seg-btn ' + (state.solverTab === 'stats' ? 'is-active' : '') + '" data-sv-tab="stats">Thống kê</button>' +
        '<button type="button" class="seg-btn ' + (state.solverTab === 'trig' ? 'is-active' : '') + '" data-sv-tab="trig">Lượng giác</button>' +
        '<button type="button" class="seg-btn ' + (state.solverTab === 'tangent' ? 'is-active' : '') + '" data-sv-tab="tangent">Tiếp tuyến</button>' +
      '</div>';

    var pane = '';
    if (state.solverTab === 'seq') {
      var l1 = state.seqMode === 'u1_d' ? 'u₁' : state.seqMode === 'two_terms' ? 'Chỉ số a' : 'u₁';
      var l2 = state.seqMode === 'u1_d' ? (state.seqKind === 'csc' ? 'd' : 'q') : state.seqMode === 'two_terms' ? 'uₐ' : 'n của Sₙ';
      var show34 = state.seqMode === 'two_terms' || state.seqMode === 'u1_s';
      pane =
        '<div class="stack-xs">' +
          '<div class="row-wrap">' +
            '<select id="sv-seq-kind" class="select" style="width:120px;">' +
              '<option value="csc"' + (state.seqKind === 'csc' ? ' selected' : '') + '>CSC</option>' +
              '<option value="csn"' + (state.seqKind === 'csn' ? ' selected' : '') + '>CSN</option>' +
            '</select>' +
            '<select id="sv-seq-mode" class="select" style="flex:1; min-width:150px;">' +
              '<option value="u1_d"' + (state.seqMode === 'u1_d' ? ' selected' : '') + '>Biết u₁ và d/q</option>' +
              '<option value="two_terms"' + (state.seqMode === 'two_terms' ? ' selected' : '') + '>Biết 2 số hạng uₐ, u_b</option>' +
              '<option value="u1_s"' + (state.seqMode === 'u1_s' ? ' selected' : '') + '>Biết u₁ và tổng Sₙ</option>' +
            '</select>' +
          '</div>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">' + l1 + '<input id="sv-seq-p1" type="number" step="any" class="input" value="' + state.seqP1 + '"></label>' +
            '<label class="text-xs">' + l2 + '<input id="sv-seq-p2" type="number" step="any" class="input" value="' + state.seqP2 + '"></label>' +
            (state.seqMode === 'two_terms'
              ? '<label class="text-xs">Chỉ số b<input id="sv-seq-p3" type="number" step="any" class="input" value="' + state.seqP3 + '"></label>' +
                '<label class="text-xs">u_b<input id="sv-seq-p4" type="number" step="any" class="input" value="' + state.seqP4 + '"></label>'
              : show34 ? '<label class="text-xs">Sₙ<input id="sv-seq-p3" type="number" step="any" class="input" value="' + state.seqP3 + '"></label>' : '') +
            '<label class="text-xs">Tính đến n<input id="sv-seq-n" type="number" min="1" class="input" value="' + state.seqN + '"></label>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="sv-seq-run">Giải từng bước</button>' +
          (state.seqRes
            ? (state.seqRes.ok
              ? '<div class="solution-box text-sm stack-xs">' + state.seqRes.steps.map(function (st) { return '<div>' + st + '</div>'; }).join('') + '</div>'
              : '<div class="trap-box text-xs">' + escapeHtml(state.seqRes.message) + '</div>')
            : '') +
        '</div>';
    } else if (state.solverTab === 'stats') {
      pane =
        '<div class="stack-xs">' +
          '<div class="row-between">' +
            '<label class="text-xs" style="display:inline-flex; gap:6px; align-items:center;"><input type="checkbox" id="sv-st-adj"' + (state.statsAdjust ? ' checked' : '') + '>Hiệu chỉnh rời rạc (±0,5)</label>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="sv-st-add">+ Thêm nhóm</button>' +
          '</div>' +
          state.statsRows.map(function (rw, i) {
            return '<div class="calc-grid-4" style="align-items:center;">' +
              '<input type="number" step="any" class="input" data-st-r="' + i + '" data-st-f="a" value="' + rw.a + '" aria-label="Đầu mút trái">' +
              '<input type="number" step="any" class="input" data-st-r="' + i + '" data-st-f="b" value="' + rw.b + '" aria-label="Đầu mút phải">' +
              '<input type="number" min="0" class="input" data-st-r="' + i + '" data-st-f="n" value="' + rw.n + '" aria-label="Tần số">' +
              '<button type="button" class="btn btn-subtle btn-sm" data-st-del="' + i + '">Xóa</button>' +
            '</div>';
          }).join('') +
          '<button type="button" class="btn btn-primary btn-sm" id="sv-st-run">Tính trọn bộ số đặc trưng</button>' +
          (state.statsRes
            ? (state.statsRes.ok
              ? '<div class="solution-box text-xs stack-xs">' +
                  '<div><strong>Cỡ mẫu:</strong> $n = ' + state.statsRes.n + '$ · <strong>Giá trị đại diện:</strong> ' + state.statsRes.groups.map(function (g) { return '$' + fmtTexNum(g.xi, 2) + '$'; }).join(', ') + '</div>' +
                  '<div><strong>Trung bình:</strong> $\\bar{x} = \\frac{' + fmtTexNum(state.statsRes.sum, 2) + '}{' + state.statsRes.n + '} \\approx ' + fmtTexNum(state.statsRes.mean, 3) + '$</div>' +
                  '<div><strong>Q₁:</strong> $[' + fmtTexNum(state.statsRes.q1.g.a, 1) + '; ' + fmtTexNum(state.statsRes.q1.g.b, 1) + ')$, $C=' + state.statsRes.q1.C + '$ $\\Rightarrow Q_1 \\approx ' + fmtTexNum(state.statsRes.q1.val, 3) + '$</div>' +
                  '<div><strong>Trung vị Mₑ (Q₂):</strong> $[' + fmtTexNum(state.statsRes.me.g.a, 1) + '; ' + fmtTexNum(state.statsRes.me.g.b, 1) + ')$, $C=' + state.statsRes.me.C + '$ $\\Rightarrow M_e \\approx ' + fmtTexNum(state.statsRes.me.val, 3) + '$</div>' +
                  '<div><strong>Q₃:</strong> $[' + fmtTexNum(state.statsRes.q3.g.a, 1) + '; ' + fmtTexNum(state.statsRes.q3.g.b, 1) + ')$, $C=' + state.statsRes.q3.C + '$ $\\Rightarrow Q_3 \\approx ' + fmtTexNum(state.statsRes.q3.val, 3) + '$</div>' +
                  '<div><strong>Khoảng tứ phân vị:</strong> $\\Delta_Q = Q_3 - Q_1 \\approx ' + fmtTexNum(state.statsRes.dq, 3) + '$</div>' +
                  '<div><strong>Mốt Mₒ:</strong> $[' + fmtTexNum(state.statsRes.mode.g.a, 1) + '; ' + fmtTexNum(state.statsRes.mode.g.b, 1) + ')$ ($n_m=' + state.statsRes.mode.g.n + ', n_{m-1}=' + state.statsRes.mode.nPrev + ', n_{m+1}=' + state.statsRes.mode.nNext + '$) $\\Rightarrow M_o \\approx ' + fmtTexNum(state.statsRes.mode.val, 3) + '$</div>' +
                '</div>'
              : '<div class="trap-box text-xs">' + escapeHtml(state.statsRes.message) + '</div>')
            : '') +
        '</div>';
    } else if (state.solverTab === 'trig') {
      var radV = state.angUnit === 'deg' ? (state.angVal * Math.PI) / 180 : state.angVal;
      var degV = state.angUnit === 'deg' ? state.angVal : (state.angVal * 180) / Math.PI;
      pane =
        '<div class="stack-xs">' +
          '<div class="card-subtle stack-xs">' +
            '<strong class="text-xs">Đổi nhanh Độ / Radian</strong>' +
            '<div class="row-wrap">' +
              '<input id="sv-ang-v" type="number" step="any" class="input" style="flex:1;" value="' + state.angVal + '">' +
              '<select id="sv-ang-u" class="select" style="width:110px;">' +
                '<option value="deg"' + (state.angUnit === 'deg' ? ' selected' : '') + '>Độ (°)</option>' +
                '<option value="rad"' + (state.angUnit === 'rad' ? ' selected' : '') + '>Radian</option>' +
              '</select>' +
            '</div>' +
            '<div class="text-xs">$' + fmtTexNum(degV, 2) + '^\\circ = ' + toSymbolic(radV).tex + '$ · $\\sin = ' + toSymbolic(Math.sin(radV)).tex + '$, $\\cos = ' + toSymbolic(Math.cos(radV)).tex + '$</div>' +
          '</div>' +
          '<strong class="text-xs">Giải PT lượng giác: fn(ax + b) = v</strong>' +
          '<div class="calc-grid">' +
            '<label class="text-xs">Hàm<select id="sv-tr-fn" class="select"><option value="sin"' + (state.trigFn === 'sin' ? ' selected' : '') + '>sin</option><option value="cos"' + (state.trigFn === 'cos' ? ' selected' : '') + '>cos</option><option value="tan"' + (state.trigFn === 'tan' ? ' selected' : '') + '>tan</option></select></label>' +
            '<label class="text-xs">a<input id="sv-tr-a" type="number" step="any" class="input" value="' + state.trigA + '"></label>' +
            '<label class="text-xs">b (rad)<input id="sv-tr-b" type="number" step="any" class="input" value="' + state.trigB + '"></label>' +
            '<label class="text-xs">v<input id="sv-tr-v" class="input" value="' + escapeHtml(state.trigV) + '" placeholder="sqrt(3)/2"></label>' +
            '<label class="text-xs">Từ (°)<input id="sv-tr-lo" type="number" class="input" value="' + state.trigLo + '"></label>' +
            '<label class="text-xs">Đến (°)<input id="sv-tr-hi" type="number" class="input" value="' + state.trigHi + '"></label>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="sv-tr-run">Tìm họ nghiệm &amp; liệt kê</button>' +
          (state.trigRes
            ? (state.trigRes.ok
              ? (state.trigRes.empty
                ? '<div class="trap-box text-xs">$' + state.trigRes.latex + '$</div>'
                : '<div class="solution-box text-xs stack-xs">' +
                    '<div><strong>Họ nghiệm:</strong> $' + state.trigRes.form + '$ ($k \\in \\mathbb{Z}$)</div>' +
                    '<div><strong>Nghiệm thuộc đoạn (' + state.trigRes.roots.length + '):</strong> ' +
                      (state.trigRes.rootsTex.length ? state.trigRes.rootsTex.map(function (t) { return '$' + t + '$'; }).join(', ') : 'Không có') +
                    '</div></div>')
              : '<div class="trap-box text-xs">' + escapeHtml(state.trigRes.message) + '</div>')
            : '') +
        '</div>';
    } else {
      pane =
        '<div class="stack-xs">' +
          '<label class="text-xs">Hàm số f(x)<input id="sv-tan-f" class="input" value="' + escapeHtml(state.tanExpr) + '" placeholder="x^3 - 3x"></label>' +
          '<div class="row-wrap">' +
            '<select id="sv-tan-mode" class="select" style="flex:1;">' +
              '<option value="x0"' + (state.tanMode === 'x0' ? ' selected' : '') + '>Biết hoành độ tiếp điểm x₀</option>' +
              '<option value="k"' + (state.tanMode === 'k' ? ' selected' : '') + '>Biết hệ số góc k = f\'(x₀)</option>' +
            '</select>' +
            (state.tanMode === 'x0'
              ? '<input id="sv-tan-x0" type="number" step="any" class="input" style="width:100px;" value="' + state.tanX0 + '" aria-label="x0">'
              : '<input id="sv-tan-k" type="number" step="any" class="input" style="width:100px;" value="' + state.tanK + '" aria-label="k">') +
          '</div>' +
          '<div class="row-wrap">' +
            '<button type="button" class="btn btn-primary btn-sm" id="sv-tan-run">Viết PT tiếp tuyến</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="sv-tan-open2d">Mở xem trên Đồ thị 2D</button>' +
          '</div>' +
          (state.tanRes
            ? (state.tanRes.ok
              ? '<div class="solution-box text-xs stack-xs">' +
                  '<div><strong>Tiếp điểm:</strong> $M(' + toSymbolic(state.tanRes.x0).tex + '; ' + toSymbolic(state.tanRes.y0).tex + ')$</div>' +
                  '<div><strong>Hệ số góc:</strong> $k = f\'(' + toSymbolic(state.tanRes.x0).tex + ') = ' + toSymbolic(state.tanRes.k).tex + '$</div>' +
                  '<div><strong>PT tiếp tuyến:</strong> $y = ' + state.tanRes.eqTex + '$</div>' +
                '</div>'
              : '<div class="trap-box text-xs">' + escapeHtml(state.tanRes.message) + '</div>')
            : '') +
        '</div>';
    }
    return '<div class="stack-sm">' + sub + pane + '</div>';
  }

  function renderRecipesHtml() {
    return '<div class="stack-xs">' + RECIPES.map(function (rc, idx) {
      return '<div class="card stack-xs" style="padding:0.8rem;">' +
        '<div class="row-between"><strong class="text-sm">' + escapeHtml(rc.title) + '</strong><span class="badge badge-brand">' + escapeHtml(rc.chapter) + '</span></div>' +
        '<ul style="margin:2px 0; padding-left:1.2rem; font-size:0.82rem;">' + rc.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
        '<div class="row-between" style="gap:8px; flex-wrap:wrap;">' +
          '<span class="text-xs text-muted" style="flex:1; min-width:160px;"><strong>Lưu ý:</strong> ' + rc.tip + '</span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-cs-load="' + idx + '">Nạp ví dụ vào Máy Casio</button>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function render(container, callbacks) {
    if (!container) return;
    if (callbacks) activeCallbacks = callbacks;
    var isFloat = container.id === 'casio-float-body';
    var topTabs =
      '<div class="row-between" style="gap:6px;">' +
        '<div class="segmented segmented-3" style="flex:1;">' +
          '<button type="button" class="seg-btn ' + (state.tab === 'sim' ? 'is-active' : '') + '" data-cs-main="sim">Máy Casio 580</button>' +
          '<button type="button" class="seg-btn ' + (state.tab === 'solver' ? 'is-active' : '') + '" data-cs-main="solver">Giải Toán 11</button>' +
          '<button type="button" class="seg-btn ' + (state.tab === 'recipes' ? 'is-active' : '') + '" data-cs-main="recipes">Bí kíp Casio</button>' +
        '</div>' +
        (!isFloat && activeCallbacks.onDockFloat
          ? '<button type="button" class="btn btn-subtle btn-sm" id="cs-btn-dock" title="Thu gọn thành máy tính nổi kéo thả">Thu gọn nổi</button>'
          : '') +
      '</div>';

    var body = state.tab === 'sim' ? renderSimHtml() : state.tab === 'solver' ? renderSolverHtml() : renderRecipesHtml();
    container.innerHTML = '<div class="stack-sm">' + topTabs + body + '</div>';
    bind(container);
    if (activeCallbacks.renderMath) activeCallbacks.renderMath(container);
  }

  function handleKey(key, container) {
    if (key === 'SHIFT') { state.shift = !state.shift; state.alpha = false; render(container); return; }
    if (key === 'ALPHA') { state.alpha = !state.alpha; state.shift = false; render(container); return; }
    if (key === 'AC') { state.expr = ''; state.cursor = 0; state.lastResult = null; state.errorMsg = ''; state.calcPrompt = null; render(container); return; }
    if (key === 'DEL') {
      if (state.cursor > 0) {
        state.expr = state.expr.slice(0, state.cursor - 1) + state.expr.slice(state.cursor);
        state.cursor--;
      }
      render(container); return;
    }
    if (key === 'LEFT') { state.cursor = Math.max(0, state.cursor - 1); render(container); return; }
    if (key === 'RIGHT') { state.cursor = Math.min(state.expr.length, state.cursor + 1); render(container); return; }
    if (key === 'UP') {
      if (state.history.length > 0) {
        state.histIdx = Math.max(0, state.histIdx - 1);
        state.expr = state.history[state.histIdx].expr;
        state.cursor = state.expr.length;
      }
      render(container); return;
    }
    if (key === 'DOWN') {
      if (state.history.length > 0) {
        state.histIdx = Math.min(state.history.length - 1, state.histIdx + 1);
        state.expr = state.history[state.histIdx].expr;
        state.cursor = state.expr.length;
      }
      render(container); return;
    }
    if (key === 'SD') {
      if (state.lastResult) state.sdMode = state.sdMode === 'sym' ? 'dec' : 'sym';
      render(container); return;
    }
    if (key === 'EXE') { doEval(); render(container); return; }
    if (key === 'SOLVE' || (key === 'CALC' && state.shift)) {
      state.shift = false;
      state.calcPrompt = { mode: 'solve', varName: 'x' };
      state.calcInput = String(state.vars.x || 1);
      render(container); return;
    }
    if (key === 'CALC') {
      state.calcPrompt = { mode: 'calc', varName: 'x' };
      state.calcInput = String(state.vars.x || 1);
      render(container); return;
    }
    if (key === 'MPLUS') {
      if (state.shift) {
        state.shift = false;
        state.calcPrompt = { mode: 'sto', varName: 'x' };
        state.calcInput = String(state.lastResult ? state.lastResult.value : state.vars.x);
      } else if (state.lastResult && isFinite(state.lastResult.value)) {
        state.mem += state.lastResult.value;
        if (activeCallbacks.showToast) activeCallbacks.showToast('M = ' + fmtDec(state.mem, 6));
      }
      render(container); return;
    }
    var insertMap = {
      INTEG: state.shift ? 'deriv(, )' : 'integ(, 0, 1)',
      SUM: 'sum(, 1, 10)',
      FRAC: '()/()',
      SQRT: state.shift ? 'cbrt(' : 'sqrt(',
      POW: state.shift ? '^3' : '^',
      LOGB: 'logb(, )',
      LOG: state.shift ? '10^(' : 'log(',
      LN: state.shift ? 'e^(' : 'ln(',
      ABS: 'abs(',
      FACT: '!',
      SIN: state.shift ? 'asin(' : 'sin(',
      COS: state.shift ? 'acos(' : 'cos(',
      TAN: state.shift ? 'atan(' : 'tan(',
      NCR: state.shift ? 'nPr(' : 'nCr(',
      LP: '(', RP: ')', VARX: 'x', COMMA: ', ', PI: 'pi', EQ: ' = ',
      E10: '*10^', ANS: 'Ans'
    };
    insertAtCursor(key in insertMap ? insertMap[key] : key);
    render(container);
  }

  function bind(container) {
    container.querySelectorAll('[data-cs-main]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-cs-main'); render(container); });
    });
    var dockBtn = container.querySelector('#cs-btn-dock');
    if (dockBtn && activeCallbacks.onDockFloat) {
      dockBtn.addEventListener('click', function () { activeCallbacks.onDockFloat(); });
    }
    container.querySelectorAll('[data-cs-menu]').forEach(function (b) {
      b.addEventListener('click', function () { state.menu = b.getAttribute('data-cs-menu'); render(container); });
    });
    var degBtn = container.querySelector('#cs-toggle-deg');
    if (degBtn) degBtn.addEventListener('click', function () {
      state.degMode = !state.degMode;
      if (state.menu === 'calc' && state.lastResult) doEval();
      render(container);
    });
    var rawInp = container.querySelector('#cs-raw-expr');
    if (rawInp) {
      rawInp.addEventListener('input', function () {
        state.expr = rawInp.value;
        state.cursor = rawInp.selectionStart || rawInp.value.length;
        var lcdExpr = container.querySelector('.casio-lcd-expr');
        if (lcdExpr) {
          lcdExpr.textContent = '$' + exprToTex(state.expr) + '$';
          if (activeCallbacks.renderMath) activeCallbacks.renderMath(lcdExpr);
        }
      });
      rawInp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); doEval(); render(container); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); handleKey('UP', container); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); handleKey('DOWN', container); }
      });
      rawInp.addEventListener('click', function () { state.cursor = rawInp.selectionStart || 0; });
    }
    container.querySelectorAll('[data-ck]').forEach(function (b) {
      b.addEventListener('click', function () { handleKey(b.getAttribute('data-ck'), container); });
    });
    // CALC / SOLVE / STO prompt
    var pOk = container.querySelector('#cs-prompt-ok');
    var pCancel = container.querySelector('#cs-prompt-cancel');
    if (pCancel) pCancel.addEventListener('click', function () { state.calcPrompt = null; render(container); });
    if (pOk) pOk.addEventListener('click', function () {
      var valStr = (container.querySelector('#cs-prompt-inp').value || '0').trim();
      var numVal;
      try { numVal = evalExpr(valStr, Object.assign({ ans: state.ans, m: state.mem }, state.vars), state.degMode); }
      catch (e) { numVal = NaN; }
      if (!isFinite(numVal)) { state.errorMsg = 'Giá trị nhập không hợp lệ'; state.calcPrompt = null; render(container); return; }
      var mode = state.calcPrompt.mode;
      state.calcPrompt = null;
      if (mode === 'sto') {
        state.vars.x = numVal;
        if (activeCallbacks.showToast) activeCallbacks.showToast('Đã gán X = ' + fmtDec(numVal, 6));
      } else if (mode === 'calc') {
        state.vars.x = numVal;
        doEval();
      } else {
        var sr = solveEquation(state.expr, numVal, state.degMode, Object.assign({ ans: state.ans, m: state.mem }, state.vars));
        if (!sr.ok) state.errorMsg = sr.message;
        else {
          state.vars.x = sr.root;
          state.ans = sr.root;
          state.lastResult = { value: sr.root, symbolic: sr.symbolic, expr: state.expr, mode: 'solve', residual: sr.residual };
          state.sdMode = 'sym';
        }
      }
      render(container);
    });

    // TABLE
    var tblRun = container.querySelector('#cs-tbl-run');
    if (tblRun) tblRun.addEventListener('click', function () {
      state.tblF = container.querySelector('#cs-tbl-f').value;
      state.tblG = container.querySelector('#cs-tbl-g').value;
      state.tblStart = Number(container.querySelector('#cs-tbl-start').value);
      state.tblEnd = Number(container.querySelector('#cs-tbl-end').value);
      state.tblStep = Number(container.querySelector('#cs-tbl-step').value);
      state.tblRes = buildTable(state.tblF, state.tblG, state.tblStart, state.tblEnd, state.tblStep, state.degMode);
      render(container);
    });

    // EQN
    var eqnSel = container.querySelector('#cs-eqn-type');
    if (eqnSel) eqnSel.addEventListener('change', function () { state.eqnType = eqnSel.value; state.eqnRes = null; render(container); });
    var eqnRun = container.querySelector('#cs-eqn-run');
    if (eqnRun) eqnRun.addEventListener('click', function () {
      function num(id) { var el = container.querySelector('#' + id); return el ? Number(el.value) : 0; }
      if (state.eqnType === 'sys2') {
        state.eqnVals.a1 = num('eq-a1'); state.eqnVals.b1 = num('eq-b1'); state.eqnVals.c1 = num('eq-c1');
        state.eqnVals.a2 = num('eq-a2'); state.eqnVals.b2 = num('eq-b2'); state.eqnVals.c2 = num('eq-c2');
        state.eqnRes = solveSystem2(state.eqnVals.a1, state.eqnVals.b1, state.eqnVals.c1, state.eqnVals.a2, state.eqnVals.b2, state.eqnVals.c2);
      } else if (state.eqnType === 'sys3') {
        state.eqnRes = solveSystem3(
          [num('e3-00'), num('e3-01'), num('e3-02'), num('e3-03')],
          [num('e3-10'), num('e3-11'), num('e3-12'), num('e3-13')],
          [num('e3-20'), num('e3-21'), num('e3-22'), num('e3-23')]
        );
      } else {
        var deg = state.eqnType === 'poly2' ? 2 : state.eqnType === 'poly3' ? 3 : 4;
        var cs = [];
        for (var i = 0; i <= deg; i++) cs.push(num('ep-' + i));
        state.eqnRes = solvePoly(cs);
      }
      render(container);
    });

    // INEQ
    var iqDeg = container.querySelector('#cs-ineq-deg');
    if (iqDeg) iqDeg.addEventListener('change', function () { state.ineqDeg = Number(iqDeg.value); state.ineqRes = null; render(container); });
    var iqOp = container.querySelector('#cs-ineq-op');
    if (iqOp) iqOp.addEventListener('change', function () { state.ineqOp = iqOp.value; });
    var iqRun = container.querySelector('#cs-ineq-run');
    if (iqRun) iqRun.addEventListener('click', function () {
      var cs = [];
      for (var i = 0; i <= state.ineqDeg; i++) {
        var v = Number(container.querySelector('#ci-' + i).value);
        state.ineqVals[i] = v;
        cs.push(v);
      }
      state.ineqRes = solveIneq(cs, state.ineqOp);
      render(container);
    });

    // SOLVERS
    container.querySelectorAll('[data-sv-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.solverTab = b.getAttribute('data-sv-tab'); render(container); });
    });
    var sKind = container.querySelector('#sv-seq-kind');
    if (sKind) sKind.addEventListener('change', function () { state.seqKind = sKind.value; state.seqRes = null; render(container); });
    var sMode = container.querySelector('#sv-seq-mode');
    if (sMode) sMode.addEventListener('change', function () { state.seqMode = sMode.value; state.seqRes = null; render(container); });
    var sRun = container.querySelector('#sv-seq-run');
    if (sRun) sRun.addEventListener('click', function () {
      function nv(id) { var el = container.querySelector('#' + id); return el ? Number(el.value) : 0; }
      state.seqP1 = nv('sv-seq-p1'); state.seqP2 = nv('sv-seq-p2');
      state.seqP3 = nv('sv-seq-p3'); state.seqP4 = nv('sv-seq-p4');
      state.seqN = nv('sv-seq-n');
      state.seqRes = solveSeqStepByStep(state.seqKind, state.seqMode, state.seqP1, state.seqP2, state.seqP3, state.seqP4, state.seqN);
      render(container);
    });

    var stAdj = container.querySelector('#sv-st-adj');
    if (stAdj) stAdj.addEventListener('change', function () { state.statsAdjust = stAdj.checked; });
    var stAdd = container.querySelector('#sv-st-add');
    if (stAdd) stAdd.addEventListener('click', function () {
      var last = state.statsRows[state.statsRows.length - 1] || { a: 0, b: 10, n: 5 };
      var h = Math.max(1, Number(last.b) - Number(last.a));
      state.statsRows.push({ a: Number(last.b), b: Number(last.b) + h, n: 5 });
      render(container);
    });
    container.querySelectorAll('[data-st-r]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        state.statsRows[Number(inp.getAttribute('data-st-r'))][inp.getAttribute('data-st-f')] = inp.value;
      });
    });
    container.querySelectorAll('[data-st-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.statsRows.length <= 1) return;
        state.statsRows.splice(Number(b.getAttribute('data-st-del')), 1);
        render(container);
      });
    });
    var stRun = container.querySelector('#sv-st-run');
    if (stRun) stRun.addEventListener('click', function () {
      state.statsRes = computeGroupedStatsFull(state.statsRows, state.statsAdjust);
      render(container);
    });

    var angV = container.querySelector('#sv-ang-v');
    var angU = container.querySelector('#sv-ang-u');
    if (angV) angV.addEventListener('change', function () { state.angVal = Number(angV.value); render(container); });
    if (angU) angU.addEventListener('change', function () { state.angUnit = angU.value; render(container); });
    var trRun = container.querySelector('#sv-tr-run');
    if (trRun) trRun.addEventListener('click', function () {
      state.trigFn = container.querySelector('#sv-tr-fn').value;
      state.trigA = Number(container.querySelector('#sv-tr-a').value);
      state.trigB = Number(container.querySelector('#sv-tr-b').value);
      state.trigV = container.querySelector('#sv-tr-v').value;
      state.trigLo = Number(container.querySelector('#sv-tr-lo').value);
      state.trigHi = Number(container.querySelector('#sv-tr-hi').value);
      state.trigRes = solveTrigEq(state.trigFn, state.trigA, state.trigB, state.trigV, state.trigLo, state.trigHi);
      render(container);
    });

    var tnMode = container.querySelector('#sv-tan-mode');
    if (tnMode) tnMode.addEventListener('change', function () { state.tanMode = tnMode.value; state.tanRes = null; render(container); });
    var tnRun = container.querySelector('#sv-tan-run');
    if (tnRun) tnRun.addEventListener('click', function () {
      state.tanExpr = container.querySelector('#sv-tan-f').value;
      if (state.tanMode === 'x0') {
        state.tanX0 = Number(container.querySelector('#sv-tan-x0').value);
        try {
          var y0 = evalExpr(state.tanExpr, { x: state.tanX0 }, false);
          var k = numDeriv(state.tanExpr, state.tanX0, {}, false);
          var b = y0 - k * state.tanX0;
          var eqTex = toSymbolic(k).tex + 'x' + (Math.abs(b) < 1e-9 ? '' : (b > 0 ? ' + ' : ' - ') + toSymbolic(Math.abs(b)).tex);
          state.tanRes = isFinite(y0) && isFinite(k)
            ? { ok: true, x0: state.tanX0, y0: y0, k: k, b: b, eqTex: eqTex }
            : { ok: false, message: 'Hàm không xác định tại x₀.' };
        } catch (e) { state.tanRes = { ok: false, message: e.message }; }
      } else {
        state.tanK = Number(container.querySelector('#sv-tan-k').value);
        var sr = solveEquation('deriv(' + state.tanExpr + ', x) = ' + state.tanK, 1, false);
        if (!sr.ok) state.tanRes = { ok: false, message: sr.message };
        else {
          var yk = evalExpr(state.tanExpr, { x: sr.root }, false);
          var bk = yk - state.tanK * sr.root;
          var eqTk = toSymbolic(state.tanK).tex + 'x' + (Math.abs(bk) < 1e-9 ? '' : (bk > 0 ? ' + ' : ' - ') + toSymbolic(Math.abs(bk)).tex);
          state.tanRes = { ok: true, x0: sr.root, y0: yk, k: state.tanK, b: bk, eqTex: eqTk };
        }
      }
      render(container);
    });
    var tn2d = container.querySelector('#sv-tan-open2d');
    if (tn2d && activeCallbacks.onOpen2D) {
      tn2d.addEventListener('click', function () {
        state.tanExpr = container.querySelector('#sv-tan-f').value;
        var xVal = state.tanRes && state.tanRes.ok ? state.tanRes.x0 : state.tanX0;
        activeCallbacks.onOpen2D(state.tanExpr, xVal);
      });
    }

    // RECIPES
    container.querySelectorAll('[data-cs-load]').forEach(function (b) {
      b.addEventListener('click', function () {
        var rc = RECIPES[Number(b.getAttribute('data-cs-load'))];
        if (!rc) return;
        loadRecipe(rc.preset);
        render(container);
        if (activeCallbacks.showToast) activeCallbacks.showToast('Đã nạp ví dụ — bấm = để xem kết quả.');
      });
    });
  }

  function loadRecipe(preset) {
    if (!preset) return;
    if (preset.menu === 'solver') {
      state.tab = 'solver';
      state.solverTab = preset.solver || 'stats';
      return;
    }
    state.tab = 'sim';
    state.menu = preset.menu || 'calc';
    state.degMode = !!preset.deg;
    if (preset.menu === 'table') {
      state.tblF = preset.expr || 'x^2';
      state.tblG = preset.gExpr || '';
      state.tblStart = preset.start;
      state.tblEnd = preset.end;
      state.tblStep = preset.step;
      state.tblRes = buildTable(state.tblF, state.tblG, state.tblStart, state.tblEnd, state.tblStep, state.degMode);
    } else {
      state.expr = preset.expr || '';
      state.cursor = state.expr.length;
      state.lastResult = null;
      state.errorMsg = '';
      if (preset.calcX) {
        state.vars.x = Number(preset.calcX);
        state.calcPrompt = { mode: 'calc', varName: 'x' };
        state.calcInput = preset.calcX;
      } else if (preset.solveX) {
        state.vars.x = Number(preset.solveX);
        state.calcPrompt = { mode: 'solve', varName: 'x' };
        state.calcInput = preset.solveX;
      } else {
        state.calcPrompt = null;
      }
    }
  }

  // Hỗ trợ kéo thả cửa sổ nổi #casio-float
  function setupFloatingDrag(floatEl, handleEl) {
    if (!floatEl || !handleEl) return;
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    handleEl.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      var r = floatEl.getBoundingClientRect();
      ox = r.left; oy = r.top;
      handleEl.setPointerCapture(e.pointerId);
    });
    handleEl.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var nx = Math.max(4, Math.min(window.innerWidth - 120, ox + (e.clientX - sx)));
      var ny = Math.max(4, Math.min(window.innerHeight - 80, oy + (e.clientY - sy)));
      floatEl.style.left = nx + 'px';
      floatEl.style.top = ny + 'px';
      floatEl.style.right = 'auto';
      floatEl.style.bottom = 'auto';
    });
    handleEl.addEventListener('pointerup', function () { dragging = false; });
  }

  global.MATH11_CASIO = {
    evalExpr: evalExpr,
    exprToTex: exprToTex,
    toSymbolic: toSymbolic,
    numDeriv: numDeriv,
    numInteg: numInteg,
    numSum: numSum,
    solveEquation: solveEquation,
    buildTable: buildTable,
    solveSystem2: solveSystem2,
    solveSystem3: solveSystem3,
    solvePoly: solvePoly,
    solveIneq: solveIneq,
    computeGroupedStatsFull: computeGroupedStatsFull,
    solveSeqStepByStep: solveSeqStepByStep,
    solveTrigEq: solveTrigEq,
    RECIPES: RECIPES,
    loadRecipe: loadRecipe,
    render: render,
    setupFloatingDrag: setupFloatingDrag
  };
})(typeof window !== 'undefined' ? window : globalThis);

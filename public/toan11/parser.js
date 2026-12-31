/*
 * Toán 11 KNTT — Bộ đọc đề Toán tiếng Việt -> Tự dựng hình 2D & 3D + Tính đáp số kiểm chứng
 * 100% Client-side Offline (không AI / API).
 * Xuất ra global.MATH11_PARSER.
 */
(function (global) {
  'use strict';

  var SAMPLES = [
    {
      label: 'Chóp S.MNPQ đáy vuông',
      text: 'Cho hình chóp S.MNPQ có đáy MNPQ là hình vuông cạnh 2a, SM vuông góc với đáy và SM = 2a căn 3. Tính thể tích V và khoảng cách từ M đến mặt phẳng (SNP).'
    },
    {
      label: 'Chóp S.ABC tam giác đều',
      text: 'Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh a, SA ⊥ (ABC) và SA = a căn 3. Tính góc giữa SC và (ABC) và thể tích V.'
    },
    {
      label: 'Chóp S.ABCD đáy thoi 60°',
      text: 'Cho hình chóp S.ABCD có đáy ABCD là hình thoi cạnh a, góc A bằng 60 độ, SA ⊥ (ABCD), SA = 2a. Tính thể tích khối chóp S.ABCD.'
    },
    {
      label: 'Lăng trụ đứng ABC.A\'B\'C\'',
      text: 'Cho lăng trụ đứng ABC.A\'B\'C\' có đáy ABC là tam giác vuông tại A, AB = a, AC = a căn 3, AA\' = 2a. Tính thể tích khối lăng trụ.'
    },
    {
      label: 'Chóp S.ABCD chữ nhật',
      text: 'Cho hình chóp S.ABCD có đáy là hình chữ nhật AB = 3a, AD = 4a, SA ⊥ (ABCD), SA = 5a. Tính góc nhị diện [S, BC, A] và khoảng cách d(A, (SBC)).'
    },
    {
      label: 'Đồ thị & Tiếp tuyến 2D',
      text: 'Cho hàm số y = x^3 - 3x + 1. Viết phương trình tiếp tuyến tại x0 = 2.'
    }
  ];

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function stripAccent(str) {
    return String(str || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }

  function toSym(v) {
    var C = global.MATH11_CASIO;
    if (C && C.toSymbolic) return C.toSymbolic(v);
    return { tex: String(Math.round(v * 1000) / 1000).replace('.', '{,}'), exact: false, decimal: String(v) };
  }

  // Đọc hệ số kích thước theo a = 1: "2a căn 3", "a\sqrt{3}", "a/2", "3a", "a", "5"
  function parseLen(raw) {
    if (!raw) return null;
    var s = stripAccent(raw).toLowerCase()
      .replace(/\\sqrt\s*\{\s*(\d+)\s*\}/g, 'sqrt($1)')
      .replace(/√\s*(\d+)/g, 'sqrt($1)')
      .replace(/can\s*(\d+)/g, 'sqrt($1)')
      .replace(/\\frac\s*\{\s*([^}]+)\s*\}\s*\{\s*([^}]+)\s*\}/g, '($1)/($2)')
      .replace(/,/g, '.')
      .replace(/\s+/g, '');
    // Thay a bằng 1 cẩn thận (tránh ảnh hưởng chữ cái khác)
    s = s.replace(/(\d)a/g, '$1*1').replace(/a(?=sqrt)/g, '1*').replace(/\ba\b/g, '1').replace(/a(?=[(*\/]|$)/g, '1');
    s = s.replace(/(\d)\s*sqrt/g, '$1*sqrt').replace(/\)sqrt/g, ')*sqrt');
    var C = global.MATH11_CASIO;
    if (C && C.evalExpr) {
      try {
        var v = C.evalExpr(s, {}, false);
        if (isFinite(v) && v > 0 && v < 50) return v;
      } catch (e) {}
    }
    var m = s.match(/(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 1;
  }

  function extractLength(normText, segName) {
    var esc = segName.replace(/'/g, "\\'");
    var re = new RegExp('\\b' + esc + '\\s*=\\s*([0-9a-z\\\\/{}()√.,\\s]+?)(?=[,.;\\n]|\\s+(?:va|voi|goc|vuong|la|tai|cung|biet|tinh)\\b|$)', 'i');
    var m = normText.match(re);
    if (!m) return null;
    return parseLen(m[1].replace(/\bcan\b/gi, 'can '));
  }

  function vSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vCross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function vDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function vLen(a) { return Math.hypot(a[0], a[1], a[2]); }
  function vAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vScale(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }

  function pointToPlaneDist(P, A, B, C) {
    var n = vCross(vSub(B, A), vSub(C, A));
    var ln = vLen(n);
    if (ln < 1e-10) return 0;
    return Math.abs(vDot(n, vSub(P, A))) / ln;
  }

  function linePlaneAngleDeg(A, B, P, Q, R) {
    var u = vSub(B, A);
    var n = vCross(vSub(Q, P), vSub(R, P));
    var den = vLen(u) * vLen(n);
    if (den < 1e-10) return 0;
    var s = Math.min(1, Math.abs(vDot(u, n)) / den);
    return (Math.asin(s) * 180) / Math.PI;
  }

  function planesAngleDeg(A1, A2, A3, B1, B2, B3) {
    var n1 = vCross(vSub(A2, A1), vSub(A3, A1));
    var n2 = vCross(vSub(B2, B1), vSub(B3, B1));
    var den = vLen(n1) * vLen(n2);
    if (den < 1e-10) return 0;
    var c = Math.min(1, Math.abs(vDot(n1, n2)) / den);
    return (Math.acos(c) * 180) / Math.PI;
  }

  function parse2DProblem(text) {
    var mF = text.match(/(?:y|f\s*\(\s*x\s*\))\s*=\s*([^,.;\n]+)/i);
    if (!mF) return null;
    var expr = mF[1].trim();
    var mG = text.match(/g\s*\(\s*x\s*\)\s*=\s*([^,.;\n]+)/i);
    var mX0 = stripAccent(text).match(/x\s*_?\s*0?\s*=\s*(-?\d+(?:[.,]\d+)?)/i);
    var x0 = mX0 ? parseFloat(mX0[1].replace(',', '.')) : 1;
    var info = ['Hàm số: $y = ' + (global.MATH11_CASIO ? global.MATH11_CASIO.exprToTex(expr) : expr) + '$'];
    var answers = [];
    var C = global.MATH11_CASIO;
    if (C && C.evalExpr && /tiep tuyen|dao ham/i.test(stripAccent(text))) {
      try {
        var y0 = C.evalExpr(expr, { x: x0 }, false);
        var k = C.numDeriv(expr, x0, {}, false);
        var b = y0 - k * x0;
        if (isFinite(y0) && isFinite(k)) {
          info.push('Tiếp điểm: $M(' + toSym(x0).tex + '; ' + toSym(y0).tex + ')$');
          var eqTex = toSym(k).tex + 'x' + (Math.abs(b) < 1e-8 ? '' : (b > 0 ? ' + ' : ' - ') + toSym(Math.abs(b)).tex);
          answers.push({ label: 'Phương trình tiếp tuyến', tex: 'y = ' + eqTex });
          answers.push({ label: 'Hệ số góc k = f\'(' + toSym(x0).tex + ')', tex: toSym(k).tex });
        }
      } catch (e) {}
    }
    return { kind: '2d', expr: expr, gExpr: mG ? mG[1].trim() : '', x0: x0, info: info, answers: answers };
  }

  function parse3DProblem(text) {
    var norm = stripAccent(text);
    var lower = norm.toLowerCase();

    // Nhận diện khối & tên đỉnh linh hoạt
    var isPrism = /lang tru/.test(lower);
    var isBox = /hinh hop|lap phuong/.test(lower);
    var isCube = /lap phuong/.test(lower);
    var isRegularPyr = /chop deu/.test(lower);

    var apex = 'S';
    var baseNames = ['A', 'B', 'C', 'D'];
    var topNames = null;
    var shape = 'pyr4';

    var mPrism = text.match(/([A-Z])([A-Z])([A-Z])\.([A-Z]'?)([A-Z]'?)([A-Z]'?)/);
    var mBox = text.match(/([A-Z])([A-Z])([A-Z])([A-Z])\.([A-Z]'?)([A-Z]'?)([A-Z]'?)([A-Z]'?)/);
    var mPyr4 = text.match(/\b([A-Z])\.([A-Z])([A-Z])([A-Z])([A-Z])\b/);
    var mPyr3 = text.match(/\b([A-Z])\.([A-Z])([A-Z])([A-Z])\b/);
    var mTet = text.match(/tu dien\s+([A-Z])([A-Z])([A-Z])([A-Z])/i);

    if (mBox && (isBox || isPrism)) {
      shape = 'box';
      baseNames = [mBox[1], mBox[2], mBox[3], mBox[4]];
      topNames = [mBox[5], mBox[6], mBox[7], mBox[8]];
    } else if (mPrism && isPrism) {
      shape = 'prism3';
      baseNames = [mPrism[1], mPrism[2], mPrism[3]];
      topNames = [mPrism[4], mPrism[5], mPrism[6]];
    } else if (mPyr4) {
      shape = 'pyr4';
      apex = mPyr4[1];
      baseNames = [mPyr4[2], mPyr4[3], mPyr4[4], mPyr4[5]];
    } else if (mPyr3) {
      shape = 'pyr3';
      apex = mPyr3[1];
      baseNames = [mPyr3[2], mPyr3[3], mPyr3[4]];
    } else if (mTet) {
      shape = 'pyr3';
      apex = mTet[1].toUpperCase();
      baseNames = [mTet[2].toUpperCase(), mTet[3].toUpperCase(), mTet[4].toUpperCase()];
    } else if (isCube || isBox) {
      shape = 'box';
      baseNames = ['A', 'B', 'C', 'D'];
      topNames = ["A'", "B'", "C'", "D'"];
    } else if (isPrism) {
      shape = 'prism3';
      baseNames = ['A', 'B', 'C'];
      topNames = ["A'", "B'", "C'"];
    } else {
      return null;
    }

    // Nhận diện hình dạng đáy
    var baseType = shape === 'pyr3' || shape === 'prism3' ? 'tri_gen' : 'rect';
    if (shape === 'pyr3' || shape === 'prism3') {
      if (/tam giac deu/.test(lower)) baseType = 'tri_eq';
      else if (/vuong can/.test(lower)) baseType = 'tri_right_iso';
      else if (/tam giac vuong/.test(lower)) baseType = 'tri_right';
      else if (/tam giac can/.test(lower)) baseType = 'tri_iso';
    } else {
      if (isCube || /hinh vuong/.test(lower)) baseType = 'square';
      else if (/hinh chu nhat/.test(lower)) baseType = 'rect';
      else if (/hinh thoi/.test(lower)) baseType = 'rhombus';
      else if (/hinh binh hanh/.test(lower)) baseType = 'parallelogram';
      else if (/hinh thang/.test(lower)) baseType = 'trapezoid';
    }

    // Đọc độ dài cạnh mặc định a = 1
    var mEdgeAll = lower.match(/canh\s+(?:day\s+)?(?:bang\s+)?([0-9a-z\\/{}()√.\s]+?)(?=[,.;\n]|\s+(?:va|goc|vuong|chong|co)\b|$)/);
    var defSide = mEdgeAll ? (parseLen(mEdgeAll[1]) || 1) : 1;

    var s01 = extractLength(norm, baseNames[0] + baseNames[1]) || defSide;
    var s12 = extractLength(norm, baseNames[1] + baseNames[2]) || (baseType === 'square' || baseType === 'rhombus' || baseType === 'tri_eq' ? s01 : defSide);
    var s02 = baseNames.length === 3 ? (extractLength(norm, baseNames[0] + baseNames[2]) || s12) : null;
    var s03 = baseNames.length === 4 ? (extractLength(norm, baseNames[0] + baseNames[3]) || s12) : null;

    var mAng = lower.match(/goc\s*[a-z]?\s*(?:bang|=)?\s*(\d{2,3})\s*(?:do|°)/);
    var rhombDeg = mAng ? Number(mAng[1]) : 60;

    // Dựng tọa độ đáy trên mặt phẳng y = 0 (a = 1)
    var verts = {};
    var baseArea = 0;
    var baseDesc = '';

    if (shape === 'pyr3' || shape === 'prism3') {
      var B0 = baseNames[0], B1 = baseNames[1], B2 = baseNames[2];
      if (baseType === 'tri_eq') {
        verts[B0] = [0, 0, 0];
        verts[B1] = [s01, 0, 0];
        verts[B2] = [s01 / 2, 0, (s01 * Math.sqrt(3)) / 2];
        baseArea = (s01 * s01 * Math.sqrt(3)) / 4;
        baseDesc = 'Tam giác đều cạnh $' + toSym(s01).tex + 'a$';
      } else if (baseType === 'tri_right' || baseType === 'tri_right_iso') {
        var acLen = baseType === 'tri_right_iso' ? s01 : (s02 || s12);
        verts[B0] = [0, 0, 0];
        verts[B1] = [s01, 0, 0];
        verts[B2] = [0, 0, acLen];
        baseArea = (s01 * acLen) / 2;
        baseDesc = 'Tam giác vuông tại $' + B0 + '$ ($' + B0 + B1 + '=' + toSym(s01).tex + 'a, ' + B0 + B2 + '=' + toSym(acLen).tex + 'a$)';
      } else {
        verts[B0] = [0, 0, 0];
        verts[B1] = [s01, 0, 0];
        verts[B2] = [s01 * 0.45, 0, s02 || s01 * 0.9];
        baseArea = (s01 * verts[B2][2]) / 2;
        baseDesc = 'Tam giác $' + B0 + B1 + B2 + '$';
      }
    } else {
      var Q0 = baseNames[0], Q1 = baseNames[1], Q2 = baseNames[2], Q3 = baseNames[3];
      var wB = s01, dB = s03 || s12;
      if (baseType === 'square') {
        dB = wB;
        verts[Q0] = [0, 0, 0]; verts[Q1] = [wB, 0, 0]; verts[Q2] = [wB, 0, wB]; verts[Q3] = [0, 0, wB];
        baseArea = wB * wB;
        baseDesc = 'Hình vuông cạnh $' + toSym(wB).tex + 'a$';
      } else if (baseType === 'rhombus') {
        var rad = (rhombDeg * Math.PI) / 180;
        verts[Q0] = [0, 0, 0];
        verts[Q1] = [wB, 0, 0];
        verts[Q3] = [wB * Math.cos(rad), 0, wB * Math.sin(rad)];
        verts[Q2] = vAdd(verts[Q1], verts[Q3]);
        baseArea = wB * wB * Math.sin(rad);
        baseDesc = 'Hình thoi cạnh $' + toSym(wB).tex + 'a$, góc $' + rhombDeg + '^\\circ$';
      } else if (baseType === 'parallelogram') {
        var pAng = (65 * Math.PI) / 180;
        verts[Q0] = [0, 0, 0]; verts[Q1] = [wB, 0, 0];
        verts[Q3] = [dB * Math.cos(pAng), 0, dB * Math.sin(pAng)];
        verts[Q2] = vAdd(verts[Q1], verts[Q3]);
        baseArea = wB * dB * Math.sin(pAng);
        baseDesc = 'Hình bình hành ($' + toSym(wB).tex + 'a, ' + toSym(dB).tex + 'a$)';
      } else if (baseType === 'trapezoid') {
        var cd = wB * 0.55;
        verts[Q0] = [0, 0, 0]; verts[Q1] = [wB, 0, 0]; verts[Q2] = [cd, 0, dB]; verts[Q3] = [0, 0, dB];
        baseArea = ((wB + cd) * dB) / 2;
        baseDesc = 'Hình thang vuông';
      } else {
        verts[Q0] = [0, 0, 0]; verts[Q1] = [wB, 0, 0]; verts[Q2] = [wB, 0, dB]; verts[Q3] = [0, 0, dB];
        baseArea = wB * dB;
        baseDesc = 'Hình chữ nhật ($' + toSym(wB).tex + 'a \\times ' + toSym(dB).tex + 'a$)';
      }
    }

    // Chiều cao h
    var h = isCube ? s01 : 1.5;
    var hFoot = verts[baseNames[0]].slice();
    var hDesc = '';

    if (shape === 'prism3' || shape === 'box') {
      var hSeg = extractLength(norm, baseNames[0] + topNames[0]) || extractLength(norm, 'chieu cao');
      if (hSeg) h = hSeg;
      for (var ti = 0; ti < baseNames.length; ti++) {
        var bv = verts[baseNames[ti]];
        verts[topNames[ti]] = [bv[0], h, bv[2]];
      }
      hDesc = 'Cạnh bên vuông góc đáy, $h = ' + toSym(h).tex + 'a$';
    } else {
      // Tìm chân đường cao
      var mFoot = norm.match(new RegExp('\\b' + apex + '([A-Z])\\s*(?:⊥|\\\\perp|vuong goc)', 'i'));
      if (isRegularPyr) {
        var cx = 0, cz = 0;
        baseNames.forEach(function (bn) { cx += verts[bn][0]; cz += verts[bn][2]; });
        hFoot = [cx / baseNames.length, 0, cz / baseNames.length];
        hDesc = 'Chóp đều, chân đường cao tại tâm đáy $O$';
      } else if (mFoot && verts[mFoot[1].toUpperCase()]) {
        hFoot = verts[mFoot[1].toUpperCase()].slice();
        hDesc = '$' + apex + mFoot[1].toUpperCase() + ' \\perp$ đáy';
      } else {
        hDesc = '$' + apex + baseNames[0] + ' \\perp$ đáy';
      }
      var hLenFound = extractLength(norm, apex + (mFoot ? mFoot[1].toUpperCase() : baseNames[0]));
      if (hLenFound) h = hLenFound;
      verts[apex] = [hFoot[0], h, hFoot[2]];
    }

    // Canh giữa khối quanh gốc tọa độ để xoay đẹp
    var allKeys = Object.keys(verts);
    var mx = 0, my = 0, mz = 0;
    allKeys.forEach(function (k) { mx += verts[k][0]; my += verts[k][1]; mz += verts[k][2]; });
    mx /= allKeys.length; my /= allKeys.length; mz /= allKeys.length;
    var maxSpan = 1;
    allKeys.forEach(function (k) {
      verts[k] = [verts[k][0] - mx, verts[k][1] - my, verts[k][2] - mz];
      maxSpan = Math.max(maxSpan, vLen(verts[k]));
    });
    // Chuẩn hóa bán kính hiển thị (giữ riêng bản raw để tính toán chính xác)
    var rawVerts = {};
    allKeys.forEach(function (k) { rawVerts[k] = verts[k].slice(); });
    var dispScale = 2.0 / maxSpan;
    var dispVerts = {};
    allKeys.forEach(function (k) { dispVerts[k] = vScale(verts[k], dispScale); });

    // Danh sách mặt (CCW nhìn từ ngoài)
    var faces = [];
    if (shape === 'pyr3') {
      var p0 = baseNames[0], p1 = baseNames[1], p2 = baseNames[2];
      faces = [[p0, p1, p2], [apex, p1, p0], [apex, p2, p1], [apex, p0, p2]];
    } else if (shape === 'pyr4') {
      var r0 = baseNames[0], r1 = baseNames[1], r2 = baseNames[2], r3 = baseNames[3];
      faces = [[r0, r1, r2, r3], [apex, r1, r0], [apex, r2, r1], [apex, r3, r2], [apex, r0, r3]];
    } else if (shape === 'prism3') {
      var a0 = baseNames[0], a1 = baseNames[1], a2 = baseNames[2];
      var t0 = topNames[0], t1 = topNames[1], t2 = topNames[2];
      faces = [[a0, a2, a1], [t0, t1, t2], [a0, a1, t1, t0], [a1, a2, t2, t1], [a2, a0, t0, t2]];
    } else {
      var b0 = baseNames[0], b1 = baseNames[1], b2 = baseNames[2], b3 = baseNames[3];
      var u0 = topNames[0], u1 = topNames[1], u2 = topNames[2], u3 = topNames[3];
      faces = [[b0, b3, b2, b1], [u0, u1, u2, u3], [b0, b1, u1, u0], [b1, b2, u2, u1], [b2, b3, u3, u2], [b3, b0, u0, u3]];
    }

    // Tự động tính các đại lượng được hỏi
    var answers = [];
    var extraEdges = [], polys = [];
    var vol = (shape === 'prism3' || shape === 'box') ? baseArea * h : (baseArea * h) / 3;
    answers.push({ label: 'Thể tích $V$', tex: toSym(vol).tex + 'a^3 \\approx ' + String(Math.round(vol * 1000) / 1000).replace('.', '{,}') + 'a^3' });

    // Khoảng cách từ điểm P đến mặt phẳng (QRS)
    var mDist = norm.match(/khoang cach\s*(?:tu\s*)?([A-Z])\s*(?:den|toi)\s*(?:mat phang\s*)?\(\s*([A-Z])([A-Z])([A-Z])\s*\)|d\s*\(\s*([A-Z])\s*,\s*\(\s*([A-Z])([A-Z])([A-Z])\s*\)\s*\)/i);
    if (mDist) {
      var dp = (mDist[1] || mDist[5]).toUpperCase();
      var dq = (mDist[2] || mDist[6]).toUpperCase();
      var dr = (mDist[3] || mDist[7]).toUpperCase();
      var ds = (mDist[4] || mDist[8]).toUpperCase();
      if (rawVerts[dp] && rawVerts[dq] && rawVerts[dr] && rawVerts[ds]) {
        var distVal = pointToPlaneDist(rawVerts[dp], rawVerts[dq], rawVerts[dr], rawVerts[ds]);
        answers.push({
          label: 'Khoảng cách $d(' + dp + ', (' + dq + dr + ds + '))$',
          tex: toSym(distVal).tex + 'a \\approx ' + String(Math.round(distVal * 1000) / 1000).replace('.', '{,}') + 'a'
        });
        polys.push({ verts: [dq, dr, ds], color: 'rgba(225,29,72,0.18)' });
      }
    }

    // Góc giữa đường thẳng và mặt đáy
    var mAngLP = norm.match(/goc\s*giua\s*([A-Z]{2})\s*va\s*(?:mat phang\s*)?\(\s*([A-Z]{3,4})\s*\)/i);
    if (mAngLP) {
      var lA = mAngLP[1][0].toUpperCase(), lB = mAngLP[1][1].toUpperCase();
      var pl = mAngLP[2].toUpperCase();
      if (rawVerts[lA] && rawVerts[lB] && rawVerts[pl[0]] && rawVerts[pl[1]] && rawVerts[pl[2]]) {
        var angD = linePlaneAngleDeg(rawVerts[lA], rawVerts[lB], rawVerts[pl[0]], rawVerts[pl[1]], rawVerts[pl[2]]);
        answers.push({
          label: 'Góc $(' + lA + lB + ', (' + pl + '))$',
          tex: String(Math.round(angD * 100) / 100).replace('.', '{,}') + '^\\circ'
        });
        extraEdges.push({ a: lA, b: lB, color: '#d97706', dash: false, width: 2.8 });
      }
    }

    // Góc nhị diện [S, BC, A]
    var mDih = norm.match(/nhi dien\s*\[\s*([A-Z])\s*,\s*([A-Z])([A-Z])\s*,\s*([A-Z])\s*\]/i);
    if (mDih) {
      var P1 = mDih[1].toUpperCase(), E1 = mDih[2].toUpperCase(), E2 = mDih[3].toUpperCase(), P2 = mDih[4].toUpperCase();
      if (rawVerts[P1] && rawVerts[E1] && rawVerts[E2] && rawVerts[P2]) {
        var dihD = planesAngleDeg(rawVerts[P1], rawVerts[E1], rawVerts[E2], rawVerts[P2], rawVerts[E1], rawVerts[E2]);
        answers.push({
          label: 'Góc nhị diện $[' + P1 + ', ' + E1 + E2 + ', ' + P2 + ']$',
          tex: String(Math.round(dihD * 100) / 100).replace('.', '{,}') + '^\\circ'
        });
        extraEdges.push({ a: E1, b: E2, color: '#e11d48', dash: false, width: 2.8 });
      }
    }

    return {
      kind: '3d',
      shape: shape,
      apex: apex,
      baseNames: baseNames,
      baseType: baseType,
      dims: { s01: s01, s12: s12, h: h, baseArea: baseArea, volume: vol },
      scene: { verts: dispVerts, faces: faces, extraEdges: extraEdges, polys: polys, rightAngles: [], arcs: [] },
      info: [
        'Khối: <strong>' + (shape === 'prism3' ? 'Lăng trụ tam giác' : shape === 'box' ? 'Hình hộp' : shape === 'pyr3' ? 'Hình chóp tam giác' : 'Hình chóp tứ giác') + '</strong> (' + escapeHtml(shape === 'prism3' || shape === 'box' ? baseNames.join('') + '.' + topNames.join('') : apex + '.' + baseNames.join('')) + ')',
        'Đáy: ' + baseDesc,
        'Chiều cao: ' + hDesc + ' ($h = ' + toSym(h).tex + 'a$)'
      ],
      answers: answers
    };
  }

  function parseProblem(text) {
    if (!text || !text.trim()) return null;
    var p3 = parse3DProblem(text);
    if (p3) return p3;
    var p2 = parse2DProblem(text);
    if (p2) return p2;
    return null;
  }

  /* =========================================================
     GIAO DIỆN PANEL NHẬP ĐỀ -> TỰ DỰNG HÌNH 2D / 3D
     ========================================================= */
  var pState = {
    text: SAMPLES[0].text,
    parsed: null,
    cam: { yaw: -0.58, pitch: 0.36, zoom: 1, proj: 'cabinet', glass: true }
  };

  function renderParserHtml() {
    if (!pState.parsed) pState.parsed = parseProblem(pState.text);
    var res = pState.parsed;
    var resultHtml = '';
    if (!res) {
      resultHtml = '<div class="trap-box text-xs">Chưa nhận diện được cấu trúc hình. Thử bấm một trong các đề mẫu bên trên hoặc ghi rõ tên khối (VD: "hình chóp S.ABCD", "lăng trụ đứng ABC.A\'B\'C\'", hoặc "y = x^3 - 3x").</div>';
    } else {
      resultHtml =
        '<div class="card stack-sm">' +
          '<div class="stack-xs text-xs">' +
            res.info.map(function (ln) { return '<div>' + ln + '</div>'; }).join('') +
          '</div>' +
          (res.answers.length
            ? '<div class="solution-box text-xs stack-xs">' +
                '<strong>Đáp số kiểm chứng tự động (quy chuẩn $a = 1$):</strong>' +
                res.answers.map(function (a) { return '<div>' + a.label + ': $' + a.tex + '$</div>'; }).join('') +
              '</div>'
            : '') +
          '<div class="canvas-wrap">' +
            '<canvas id="ps-canvas" class="lab-canvas" style="height:295px;"></canvas>' +
          '</div>' +
          (res.kind === '3d'
            ? '<div class="row-wrap">' +
                '<button type="button" class="btn btn-subtle btn-sm" id="ps-proj">' + (pState.cam.proj === 'cabinet' ? 'Phép chiếu xiên SGK' : 'Phối cảnh 3D') + '</button>' +
                '<button type="button" class="btn btn-subtle btn-sm" id="ps-reset">Góc nhìn SGK</button>' +
              '</div>'
            : '<button type="button" class="btn btn-secondary btn-sm" id="ps-open-2d">Mở chi tiết trên Xưởng Đồ Thị 2D</button>') +
        '</div>';
    }
    return (
      '<div class="stack-md">' +
        '<div class="card stack-sm">' +
          '<div class="row-between"><strong class="text-sm">Nhập đề Toán tiếng Việt để tự dựng hình</strong><span class="badge badge-success">Offline 100%</span></div>' +
          '<div class="chip-scroll">' +
            SAMPLES.map(function (s, i) {
              return '<button type="button" class="chip" data-ps-sample="' + i + '">' + escapeHtml(s.label) + '</button>';
            }).join('') +
          '</div>' +
          '<textarea id="ps-input" class="textarea" style="min-height:86px;" placeholder="Dán đề bài hình không gian hoặc hàm số tiếng Việt...">' + escapeHtml(pState.text) + '</textarea>' +
          '<button type="button" class="btn btn-primary btn-full" id="ps-run">Phân tích &amp; dựng hình ngay</button>' +
        '</div>' +
        resultHtml +
      '</div>'
    );
  }

  function bindParser(root, callbacks) {
    callbacks = callbacks || {};
    var inp = root.querySelector('#ps-input');
    root.querySelectorAll('[data-ps-sample]').forEach(function (b) {
      b.addEventListener('click', function () {
        pState.text = SAMPLES[Number(b.getAttribute('data-ps-sample'))].text;
        pState.parsed = parseProblem(pState.text);
        if (callbacks.onReRender) callbacks.onReRender();
      });
    });
    var run = root.querySelector('#ps-run');
    if (run && inp) run.addEventListener('click', function () {
      pState.text = inp.value;
      pState.parsed = parseProblem(pState.text);
      if (callbacks.onReRender) callbacks.onReRender();
    });
    var pr = root.querySelector('#ps-proj');
    if (pr) pr.addEventListener('click', function () {
      pState.cam.proj = pState.cam.proj === 'cabinet' ? 'perspective' : 'cabinet';
      if (callbacks.onReRender) callbacks.onReRender();
    });
    var rs = root.querySelector('#ps-reset');
    if (rs) rs.addEventListener('click', function () {
      pState.cam.yaw = -0.58; pState.cam.pitch = 0.36; pState.cam.zoom = 1;
      drawParserCanvas();
    });
    var o2 = root.querySelector('#ps-open-2d');
    if (o2 && pState.parsed && pState.parsed.kind === '2d' && callbacks.onOpen2D) {
      o2.addEventListener('click', function () { callbacks.onOpen2D(pState.parsed.expr, pState.parsed.x0); });
    }
    var cv = root.querySelector('#ps-canvas');
    if (cv && pState.parsed && pState.parsed.kind === '3d' && global.MATH11_LABS) {
      global.MATH11_LABS.attachOrbitControls(cv, pState.cam, drawParserCanvas);
    }
    drawParserCanvas();
  }

  function drawParserCanvas() {
    var cv = typeof document !== 'undefined' ? document.getElementById('ps-canvas') : null;
    if (!cv || !pState.parsed) return;
    if (pState.parsed.kind === '3d' && global.MATH11_LABS) {
      global.MATH11_LABS.renderScene3D(cv, pState.parsed.scene, {
        yaw: pState.cam.yaw, pitch: pState.cam.pitch, zoom: pState.cam.zoom,
        proj: pState.cam.proj, glass: pState.cam.glass, height: 295
      });
    } else if (pState.parsed.kind === '2d' && global.MATH11_LABS) {
      global.MATH11_LABS.openFunction(pState.parsed.expr, pState.parsed.x0);
      global.MATH11_LABS.draw2D(cv);
    }
  }

  global.MATH11_PARSER = {
    SAMPLES: SAMPLES,
    parseProblem: parseProblem,
    parse3DProblem: parse3DProblem,
    parse2DProblem: parse2DProblem,
    renderParserHtml: renderParserHtml,
    bindParser: bindParser,
    drawParserCanvas: drawParserCanvas
  };
})(typeof window !== 'undefined' ? window : globalThis);

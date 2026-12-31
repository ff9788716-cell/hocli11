/*
 * Vật Lí 11 · Kết nối tri thức — 4 Phòng Thí Nghiệm Canvas High-DPI 60fps
 * (1) osc: CLLX / Con lắc đơn + Vòng tròn pha + Đồ thị x(t), v(t), a(t) + Wđ, Wt
 * (2) wave: Giao thoa sóng cơ 2 nguồn + Khe Young phổ màu thực (380-760 nm)
 * (3) field: Đường sức điện trường 2 điện tích điểm (RK2) + điểm thử
 * (4) circuit: Mạch kín (E, r) + hạt dòng điện + đồ thị P(R) đạt cực đại tại R = r
 * Xuất ra global.PHYS11_LABS.
 */
(function (global) {
  'use strict';

  function isDark() { return typeof document !== 'undefined' && document.documentElement.classList.contains('dark'); }
  function pal() {
    var d = isDark();
    return {
      bg: d ? '#0f172a' : '#ffffff',
      grid: d ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.08)',
      axis: d ? '#94a3b8' : '#334155',
      text: d ? '#e2e8f0' : '#0f172a',
      muted: d ? '#94a3b8' : '#64748b',
      brand: d ? '#60a5fa' : '#2563eb',
      red: d ? '#fb7185' : '#e11d48',
      green: d ? '#34d399' : '#059669',
      amber: d ? '#fbbf24' : '#d97706'
    };
  }

  function setupCanvas(cv, cssH) {
    var rect = cv.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || 320));
    var h = cssH || 280;
    var dpr = Math.min(3, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  // Chuyển bước sóng ánh sáng nhìn thấy 380-760 nm sang RGB thực
  function wavelengthToRgb(nm) {
    var r = 0, g = 0, b = 0, f = 1;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; g = 0; b = 1; }
    else if (nm >= 440 && nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
    else if (nm >= 490 && nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
    else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
    else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
    else if (nm >= 645 && nm <= 760) { r = 1; g = 0; b = 0; }
    if (nm >= 380 && nm < 420) f = 0.3 + (0.7 * (nm - 380)) / 40;
    else if (nm > 700 && nm <= 760) f = 0.3 + (0.7 * (760 - nm)) / 60;
    return [Math.round(255 * r * f), Math.round(255 * g * f), Math.round(255 * b * f)];
  }

  var state = {
    mode: 'osc', // osc | wave | field | circuit
    running: true,
    t: 0,
    rafId: null,
    // osc
    oscKind: 'spring', A: 1, w: 2.2, phi: 0,
    // wave
    waveSub: 'young', // young | mech
    lamNm: 550, aMm: 1.0, D_m: 2.0,
    sDist: 9, lamCm: 2.5,
    // field
    q1: 3, q2: -3,
    // circuit
    E: 12, r: 2, R: 2
  };
  var cb = {};

  function stopAnim() {
    if (state.rafId && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  function fmt(v, dp) {
    var m = Math.pow(10, dp == null ? 2 : dp);
    return String(Math.round(v * m) / m).replace('.', ',');
  }

  function renderHtml(callbacks) {
    if (callbacks) cb = callbacks;
    var tabs =
      '<div class="segmented segmented-4">' +
        '<button type="button" class="seg-btn ' + (state.mode === 'osc' ? 'is-active' : '') + '" data-pl-mode="osc">Con lắc</button>' +
        '<button type="button" class="seg-btn ' + (state.mode === 'wave' ? 'is-active' : '') + '" data-pl-mode="wave">Giao thoa</button>' +
        '<button type="button" class="seg-btn ' + (state.mode === 'field' ? 'is-active' : '') + '" data-pl-mode="field">Điện trường</button>' +
        '<button type="button" class="seg-btn ' + (state.mode === 'circuit' ? 'is-active' : '') + '" data-pl-mode="circuit">Mạch kín</button>' +
      '</div>';

    var ctrl = '';
    if (state.mode === 'osc') {
      ctrl =
        '<div class="row-wrap">' +
          '<button type="button" class="chip ' + (state.oscKind === 'spring' ? 'is-active' : '') + '" data-pl-ok="spring">Con lắc lò xo</button>' +
          '<button type="button" class="chip ' + (state.oscKind === 'pendulum' ? 'is-active' : '') + '" data-pl-ok="pendulum">Con lắc đơn</button>' +
        '</div>' +
        '<div class="calc-grid">' +
          '<label class="text-xs">A = <span id="pl-A-v">' + fmt(state.A, 1) + '</span><input type="range" id="pl-A" min="0.4" max="1.2" step="0.1" value="' + state.A + '"></label>' +
          '<label class="text-xs">ω = <span id="pl-w-v">' + fmt(state.w, 1) + '</span><input type="range" id="pl-w" min="1" max="5" step="0.2" value="' + state.w + '"></label>' +
          '<label class="text-xs">φ₀ = <span id="pl-p-v">' + fmt(state.phi, 2) + '</span><input type="range" id="pl-p" min="-3.14" max="3.14" step="0.157" value="' + state.phi + '"></label>' +
        '</div>';
    } else if (state.mode === 'wave') {
      ctrl =
        '<div class="row-wrap">' +
          '<button type="button" class="chip ' + (state.waveSub === 'young' ? 'is-active' : '') + '" data-pl-ws="young">Khe Young (quang phổ thật)</button>' +
          '<button type="button" class="chip ' + (state.waveSub === 'mech' ? 'is-active' : '') + '" data-pl-ws="mech">Sóng cơ 2 nguồn</button>' +
        '</div>' +
        (state.waveSub === 'young'
          ? '<div class="calc-grid">' +
              '<label class="text-xs">λ = <span id="pl-ln-v">' + state.lamNm + '</span> nm<input type="range" id="pl-ln" min="380" max="760" step="5" value="' + state.lamNm + '"></label>' +
              '<label class="text-xs">a = <span id="pl-am-v">' + fmt(state.aMm, 1) + '</span> mm<input type="range" id="pl-am" min="0.5" max="2.5" step="0.1" value="' + state.aMm + '"></label>' +
              '<label class="text-xs">D = <span id="pl-dm-v">' + fmt(state.D_m, 1) + '</span> m<input type="range" id="pl-dm" min="1" max="3" step="0.1" value="' + state.D_m + '"></label>' +
            '</div>'
          : '<div class="calc-grid-2">' +
              '<label class="text-xs">S₁S₂ = <span id="pl-sd-v">' + fmt(state.sDist, 1) + '</span> cm<input type="range" id="pl-sd" min="4" max="16" step="0.5" value="' + state.sDist + '"></label>' +
              '<label class="text-xs">λ = <span id="pl-lc-v">' + fmt(state.lamCm, 1) + '</span> cm<input type="range" id="pl-lc" min="1.2" max="5" step="0.1" value="' + state.lamCm + '"></label>' +
            '</div>');
    } else if (state.mode === 'field') {
      ctrl =
        '<div class="calc-grid-2">' +
          '<label class="text-xs">q₁ = <span id="pl-q1-v">' + state.q1 + '</span> μC<input type="range" id="pl-q1" min="-5" max="5" step="1" value="' + state.q1 + '"></label>' +
          '<label class="text-xs">q₂ = <span id="pl-q2-v">' + state.q2 + '</span> μC<input type="range" id="pl-q2" min="-5" max="5" step="1" value="' + state.q2 + '"></label>' +
        '</div>';
    } else {
      ctrl =
        '<div class="calc-grid">' +
          '<label class="text-xs">E = <span id="pl-E-v">' + state.E + '</span> V<input type="range" id="pl-E" min="6" max="24" step="1" value="' + state.E + '"></label>' +
          '<label class="text-xs">r = <span id="pl-r-v">' + state.r + '</span> Ω<input type="range" id="pl-r" min="1" max="5" step="0.5" value="' + state.r + '"></label>' +
          '<label class="text-xs">R = <span id="pl-R-v">' + state.R + '</span> Ω<input type="range" id="pl-R" min="0.5" max="12" step="0.5" value="' + state.R + '"></label>' +
        '</div>';
    }

    return (
      '<div class="card stack-sm">' +
        tabs + ctrl +
        '<div class="canvas-wrap"><canvas id="pl-canvas" class="lab-canvas" style="height:285px;"></canvas></div>' +
        '<div class="row-between" style="flex-wrap:wrap; gap:6px;">' +
          '<span class="text-xs text-muted" id="pl-status"></span>' +
          '<div class="row" style="gap:6px;">' +
            '<button type="button" class="btn ' + (state.running ? 'btn-danger' : 'btn-primary') + ' btn-sm" id="pl-toggle">' + (state.running ? 'Tạm dừng' : 'Chạy') + '</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="pl-png">Tải PNG</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="pl-toscr">Đẩy sang nháp</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function draw(cv) {
    var target = cv || (typeof document !== 'undefined' ? document.getElementById('pl-canvas') : null);
    if (!target) return;
    var r = setupCanvas(target, 285);
    var ctx = r.ctx, w = r.w, h = r.h, c = pal();
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
    var infoEl = document.getElementById('pl-status');

    if (state.mode === 'osc') {
      var ph = state.w * state.t + state.phi;
      var xN = Math.cos(ph), vN = -Math.sin(ph), aN = -Math.cos(ph);
      var cx = 66, cy = 86, rad = Math.min(48, 42 * state.A);
      // Vòng tròn pha
      ctx.strokeStyle = c.grid; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = c.axis; ctx.beginPath(); ctx.moveTo(cx - rad - 10, cy); ctx.lineTo(cx + rad + 10, cy); ctx.moveTo(cx, cy - rad - 10); ctx.lineTo(cx, cy + rad + 10); ctx.stroke();
      var px = cx + xN * rad, py = cy - Math.sin(ph) * rad;
      ctx.strokeStyle = c.brand; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = c.red; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

      // Đồ thị x(t), v(t), a(t) bên phải
      var gx0 = 132, gw = w - gx0 - 12, gy0 = 86, amp = 42 * state.A;
      ctx.strokeStyle = c.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0 + gw, gy0); ctx.stroke();
      [[c.brand, function (u) { return Math.cos(ph - u); }], [c.green, function (u) { return -Math.sin(ph - u); }], [c.red, function (u) { return -Math.cos(ph - u); }]].forEach(function (cur, idx) {
        ctx.save(); ctx.strokeStyle = cur[0]; ctx.lineWidth = idx === 0 ? 2.2 : 1.4; if (idx === 2) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (var i = 0; i <= gw; i += 2) {
          var y = gy0 - cur[1]((i / gw) * Math.PI * 4) * amp * (idx === 0 ? 1 : 0.72);
          if (i === 0) ctx.moveTo(gx0 + i, y); else ctx.lineTo(gx0 + i, y);
        }
        ctx.stroke(); ctx.restore();
      });

      // Con lắc thực + thanh năng lượng Wđ / Wt
      if (state.oscKind === 'spring') {
        var sy = 195, sx0 = 26, sxEnd = 140 + xN * 48 * state.A;
        ctx.strokeStyle = c.axis; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx0, sy - 18); ctx.lineTo(sx0, sy + 18); ctx.stroke();
        ctx.strokeStyle = c.brand; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx0, sy);
        for (var s = 1; s < 14; s++) ctx.lineTo(sx0 + (sxEnd - sx0) * (s / 14), sy + (s % 2 === 0 ? -9 : 9));
        ctx.lineTo(sxEnd, sy); ctx.stroke();
        ctx.fillStyle = c.brand; ctx.fillRect(sxEnd - 12, sy - 12, 24, 24);
      } else {
        var ppx = 110, ppy = 152, pLen = 78, theta = xN * 0.65 * state.A;
        var bx = ppx + Math.sin(theta) * pLen, by = ppy + Math.cos(theta) * pLen;
        ctx.strokeStyle = c.axis; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ppx - 20, ppy); ctx.lineTo(ppx + 20, ppy); ctx.stroke();
        ctx.strokeStyle = c.brand; ctx.beginPath(); ctx.moveTo(ppx, ppy); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = c.red; ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
      }
      // Energy bars
      var wtFrac = xN * xN, wdFrac = Math.max(0, 1 - wtFrac);
      var ex = 26, ey = 250, ew = w - 52;
      ctx.fillStyle = c.brand; ctx.fillRect(ex, ey, ew * wtFrac, 12);
      ctx.fillStyle = c.green; ctx.fillRect(ex + ew * wtFrac, ey, ew * wdFrac, 12);
      ctx.fillStyle = c.muted; ctx.font = '10px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Wt: ' + Math.round(wtFrac * 100) + '%', ex, ey - 4);
      ctx.textAlign = 'right'; ctx.fillText('Wđ: ' + Math.round(wdFrac * 100) + '%', ex + ew, ey - 4);
      ctx.textAlign = 'left';
      if (infoEl) infoEl.textContent = 'x (xanh) · v (lá) · a (đỏ nét đứt) · W = Wt + Wđ = hằng số';
    } else if (state.mode === 'wave') {
      if (state.waveSub === 'young') {
        var rgb = wavelengthToRgb(state.lamNm);
        var iMm = ((state.lamNm / 1000) * state.D_m) / state.aMm;
        var spanMm = 8;
        // Dải vân giao thoa màu thực
        for (var xPx = 0; xPx < w; xPx++) {
          var xm = ((xPx - w / 2) / (w / 2)) * spanMm;
          var inten = Math.pow(Math.cos((Math.PI * xm) / iMm), 2);
          ctx.fillStyle = 'rgb(' + Math.round(rgb[0] * inten) + ',' + Math.round(rgb[1] * inten) + ',' + Math.round(rgb[2] * inten) + ')';
          ctx.fillRect(xPx, 28, 1.5, 118);
        }
        // Đồ thị cường độ sáng I(x)
        var iy0 = 232, ih = 64;
        ctx.strokeStyle = c.axis; ctx.beginPath(); ctx.moveTo(0, iy0); ctx.lineTo(w, iy0); ctx.stroke();
        ctx.strokeStyle = 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var xP2 = 0; xP2 < w; xP2 += 2) {
          var xm2 = ((xP2 - w / 2) / (w / 2)) * spanMm;
          var yy = iy0 - Math.pow(Math.cos((Math.PI * xm2) / iMm), 2) * ih;
          if (xP2 === 0) ctx.moveTo(xP2, yy); else ctx.lineTo(xP2, yy);
        }
        ctx.stroke();
        ctx.fillStyle = c.text; ctx.font = 'bold 11px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Vân trung tâm (k=0) · i = ' + fmt(iMm, 2) + ' mm', w / 2, 260);
        if (infoEl) infoEl.textContent = 'λ = ' + state.lamNm + ' nm · i = λD/a = ' + fmt(iMm, 3) + ' mm';
      } else {
        // Sóng cơ 2 nguồn: cực đại nét liền, cực tiểu nét đứt
        var s1x = w / 2 - 58, s2x = w / 2 + 58, sy = h / 2;
        var ratio = state.sDist / state.lamCm;
        var kMax = Math.floor(ratio);
        for (var k = -kMax; k <= kMax; k++) {
          ctx.save(); ctx.strokeStyle = c.brand; ctx.lineWidth = k === 0 ? 2.2 : 1.5;
          ctx.beginPath();
          for (var a = 0; a <= h; a += 4) {
            var y = a - sy;
            var u = (k / (ratio * 2)) * 116;
            var xOff = u * Math.sqrt(1 + (y * y) / (116 * 116 * 0.25 + 1));
            var xx = w / 2 + Math.max(-w / 2, Math.min(w / 2, xOff));
            if (a === 0) ctx.moveTo(xx, a); else ctx.lineTo(xx, a);
          }
          ctx.stroke(); ctx.restore();
        }
        for (var m = -kMax; m < kMax; m++) {
          ctx.save(); ctx.strokeStyle = c.red; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
          ctx.beginPath();
          for (var a2 = 0; a2 <= h; a2 += 4) {
            var y2 = a2 - sy;
            var u2 = ((m + 0.5) / (ratio * 2)) * 116;
            var x2 = w / 2 + u2 * Math.sqrt(1 + (y2 * y2) / (116 * 116 * 0.25 + 1));
            if (a2 === 0) ctx.moveTo(x2, a2); else ctx.lineTo(x2, a2);
          }
          ctx.stroke(); ctx.restore();
        }
        // Circular ripples
        var phaseR = (state.t * 18) % 24;
        for (var rr = phaseR; rr < 130; rr += 24) {
          ctx.strokeStyle = 'rgba(37,99,235,0.16)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(s1x, sy, rr, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(s2x, sy, rr, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = c.red; ctx.beginPath(); ctx.arc(s1x, sy, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s2x, sy, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.text; ctx.font = 'bold 11px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('S₁', s1x, sy + 18); ctx.fillText('S₂', s2x, sy + 18);
        if (infoEl) infoEl.textContent = 'Số cực đại trên S₁S₂: ' + (2 * kMax + 1) + ' (nét liền) · Cực tiểu (nét đứt)';
      }
    } else if (state.mode === 'field') {
      var q1x = w / 2 - 64, q2x = w / 2 + 64, qy = h / 2;
      function Evec(x, y) {
        var dx1 = x - q1x, dy1 = y - qy, r1 = Math.pow(dx1 * dx1 + dy1 * dy1 + 40, 1.5);
        var dx2 = x - q2x, dy2 = y - qy, r2 = Math.pow(dx2 * dx2 + dy2 * dy2 + 40, 1.5);
        return [state.q1 * dx1 / r1 + state.q2 * dx2 / r2, state.q1 * dy1 / r1 + state.q2 * dy2 / r2];
      }
      function trace(sx, sy, dir) {
        var x = sx, y = sy;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (var i = 0; i < 90; i++) {
          var e1 = Evec(x, y), l1 = Math.hypot(e1[0], e1[1]) || 1;
          var mx = x + dir * 4 * (e1[0] / l1), my = y + dir * 4 * (e1[1] / l1);
          var e2 = Evec(mx, my), l2 = Math.hypot(e2[0], e2[1]) || 1;
          x += dir * 6 * (e2[0] / l2); y += dir * 6 * (e2[1] / l2);
          ctx.lineTo(x, y);
          if (x < 0 || x > w || y < 0 || y > h || Math.hypot(x - q1x, y - qy) < 10 || Math.hypot(x - q2x, y - qy) < 10) break;
        }
        ctx.stroke();
      }
      ctx.strokeStyle = c.brand; ctx.lineWidth = 1.4;
      [[q1x, state.q1], [q2x, state.q2]].forEach(function (src) {
        if (src[1] === 0) return;
        var dir = src[1] > 0 ? 1 : -1;
        for (var a = 0; a < 10; a++) {
          var ang = (a / 10) * Math.PI * 2;
          trace(src[0] + Math.cos(ang) * 14, qy + Math.sin(ang) * 14, dir);
        }
      });
      [[q1x, state.q1, 'q₁'], [q2x, state.q2, 'q₂']].forEach(function (src) {
        ctx.fillStyle = src[1] > 0 ? c.red : src[1] < 0 ? c.brand : c.muted;
        ctx.beginPath(); ctx.arc(src[0], qy, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(src[1] > 0 ? '+' + src[1] : String(src[1]), src[0], qy);
      });
      if (infoEl) infoEl.textContent = 'Đường sức đi ra từ điện tích (+) và đi vào điện tích (−)';
    } else {
      // Mạch kín + đồ thị P(R) đạt cực đại tại R = r
      var mx = 22, my = 24, mw = w - 44, mh = 92;
      ctx.strokeStyle = c.axis; ctx.lineWidth = 2.2;
      ctx.strokeRect(mx, my, mw, mh);
      // Điện trở R trên cạnh trên
      ctx.fillStyle = c.bg; ctx.fillRect(w / 2 - 26, my - 9, 52, 18);
      ctx.strokeStyle = c.brand; ctx.strokeRect(w / 2 - 26, my - 9, 52, 18);
      ctx.fillStyle = c.text; ctx.font = 'bold 10px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('R=' + state.R + 'Ω', w / 2, my + 3);
      // Nguồn (E, r) cạnh dưới
      ctx.fillStyle = c.bg; ctx.fillRect(w / 2 - 36, my + mh - 10, 72, 20);
      ctx.fillStyle = c.red; ctx.fillText('E=' + state.E + 'V, r=' + state.r + 'Ω', w / 2, my + mh + 4);
      // Hạt dòng điện chạy quanh mạch
      var I = state.E / (state.R + state.r);
      var perim = 2 * (mw + mh);
      ctx.fillStyle = c.amber;
      for (var p = 0; p < 10; p++) {
        var pos = ((p / 10) * perim + state.t * I * 36) % perim;
        var px2, py2;
        if (pos < mw) { px2 = mx + pos; py2 = my; }
        else if (pos < mw + mh) { px2 = mx + mw; py2 = my + (pos - mw); }
        else if (pos < 2 * mw + mh) { px2 = mx + mw - (pos - mw - mh); py2 = my + mh; }
        else { px2 = mx; py2 = my + mh - (pos - 2 * mw - mh); }
        ctx.beginPath(); ctx.arc(px2, py2, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      // Đồ thị P(R)
      var gx = 36, gy = 258, gw = w - 58, gh = 104, rMax = 12;
      var Pmax = (state.E * state.E) / (4 * state.r);
      ctx.strokeStyle = c.axis; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
      ctx.strokeStyle = c.brand; ctx.lineWidth = 2.2; ctx.beginPath();
      for (var i = 0; i <= gw; i += 2) {
        var Rv = (i / gw) * rMax;
        var Pv = (state.E * state.E * Rv) / Math.pow(Rv + state.r, 2);
        var yy = gy - (Pv / Pmax) * (gh - 12);
        if (i === 0) ctx.moveTo(gx + i, yy); else ctx.lineTo(gx + i, yy);
      }
      ctx.stroke();
      // Đánh dấu điểm hiện tại R và đỉnh Pmax tại R = r
      var cxR = gx + (Math.min(rMax, state.R) / rMax) * gw;
      var curP = (state.E * state.E * state.R) / Math.pow(state.R + state.r, 2);
      var cyP = gy - (curP / Pmax) * (gh - 12);
      ctx.fillStyle = c.red; ctx.beginPath(); ctx.arc(cxR, cyP, 5, 0, Math.PI * 2); ctx.fill();
      var peakX = gx + (Math.min(rMax, state.r) / rMax) * gw;
      ctx.save(); ctx.strokeStyle = c.green; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(peakX, gy); ctx.lineTo(peakX, gy - (gh - 12)); ctx.stroke(); ctx.restore();
      ctx.fillStyle = c.green; ctx.font = 'bold 10px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Pmax=' + fmt(Pmax, 1) + 'W (R=r)', Math.min(w - 56, Math.max(gx + 54, peakX)), gy - gh + 8);
      if (infoEl) infoEl.textContent = 'I=' + fmt(I, 2) + 'A · P_N=' + fmt(curP, 2) + 'W · H=' + fmt((state.R / (state.R + state.r)) * 100, 1) + '%';
    }
  }

  function bind(root, onReRender) {
    stopAnim();
    root.querySelectorAll('[data-pl-mode]').forEach(function (b) {
      b.addEventListener('click', function () { state.mode = b.getAttribute('data-pl-mode'); if (onReRender) onReRender(); });
    });
    root.querySelectorAll('[data-pl-ok]').forEach(function (b) {
      b.addEventListener('click', function () { state.oscKind = b.getAttribute('data-pl-ok'); if (onReRender) onReRender(); });
    });
    root.querySelectorAll('[data-pl-ws]').forEach(function (b) {
      b.addEventListener('click', function () { state.waveSub = b.getAttribute('data-pl-ws'); if (onReRender) onReRender(); });
    });
    [['pl-A', 'A', 'pl-A-v', 1], ['pl-w', 'w', 'pl-w-v', 1], ['pl-p', 'phi', 'pl-p-v', 2],
     ['pl-ln', 'lamNm', 'pl-ln-v', 0], ['pl-am', 'aMm', 'pl-am-v', 1], ['pl-dm', 'D_m', 'pl-dm-v', 1],
     ['pl-sd', 'sDist', 'pl-sd-v', 1], ['pl-lc', 'lamCm', 'pl-lc-v', 1],
     ['pl-q1', 'q1', 'pl-q1-v', 0], ['pl-q2', 'q2', 'pl-q2-v', 0],
     ['pl-E', 'E', 'pl-E-v', 0], ['pl-r', 'r', 'pl-r-v', 1], ['pl-R', 'R', 'pl-R-v', 1]
    ].forEach(function (it) {
      var el = root.querySelector('#' + it[0]);
      if (el) el.addEventListener('input', function () {
        state[it[1]] = Number(el.value);
        var lb = document.getElementById(it[2]); if (lb) lb.textContent = fmt(state[it[1]], it[3]);
        draw();
      });
    });
    var tog = root.querySelector('#pl-toggle');
    if (tog) tog.addEventListener('click', function () {
      state.running = !state.running;
      tog.textContent = state.running ? 'Tạm dừng' : 'Chạy';
      tog.className = 'btn ' + (state.running ? 'btn-danger' : 'btn-primary') + ' btn-sm';
    });
    var cv = root.querySelector('#pl-canvas');
    var png = root.querySelector('#pl-png');
    if (png && cv) png.addEventListener('click', function () {
      try { var a = document.createElement('a'); a.download = 'vatli11-thi-nghiem.png'; a.href = cv.toDataURL('image/png'); a.click(); } catch (e) {}
    });
    var scr = root.querySelector('#pl-toscr');
    if (scr && cv && cb.onSendToScratchpad) scr.addEventListener('click', function () { cb.onSendToScratchpad(cv.toDataURL('image/png'), 'Thí nghiệm Vật Lí'); });

    draw(cv);
    var last = 0;
    function loop(ts) {
      if (!document.getElementById('pl-canvas')) { stopAnim(); return; }
      if (state.running && (!last || ts - last >= 16)) {
        state.t += 0.016;
        draw();
        last = ts;
      }
      state.rafId = requestAnimationFrame(loop);
    }
    if (typeof requestAnimationFrame !== 'undefined') state.rafId = requestAnimationFrame(loop);
  }

  global.PHYS11_LABS = {
    wavelengthToRgb: wavelengthToRgb,
    renderHtml: renderHtml,
    bind: bind,
    draw: draw,
    stopAnim: stopAnim,
    setMode: function (m) { state.mode = m; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

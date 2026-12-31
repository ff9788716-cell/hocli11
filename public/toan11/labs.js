/*
 * Toán 11 KNTT — Xưởng Đồ Thị 2D (5 chế độ + hàm tự do) & Phòng Hình Không Gian 3D (8 kịch bản)
 * Chuẩn High-DPI Retina, Light/Dark mode tự động, Pan/Pinch-to-Zoom, Xuất PNG & Đẩy sang Bảng nháp.
 * Xuất ra global.MATH11_LABS.
 */
(function (global) {
  'use strict';

  function isDark() {
    return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  }

  function palette() {
    var d = isDark();
    return {
      bg: d ? '#0f172a' : '#ffffff',
      grid: d ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.08)',
      axis: d ? '#94a3b8' : '#334155',
      text: d ? '#e2e8f0' : '#0f172a',
      muted: d ? '#94a3b8' : '#64748b',
      brand: d ? '#60a5fa' : '#2563eb',
      brandSoft: d ? 'rgba(96,165,250,0.22)' : 'rgba(37,99,235,0.14)',
      red: d ? '#fb7185' : '#e11d48',
      green: d ? '#34d399' : '#059669',
      amber: d ? '#fbbf24' : '#d97706',
      purple: d ? '#a78bfa' : '#7c3aed',
      faceFill: d ? 'rgba(59,130,246,0.10)' : 'rgba(37,99,235,0.06)',
      faceFill2: d ? 'rgba(16,185,129,0.22)' : 'rgba(5,150,105,0.18)',
      faceFill3: d ? 'rgba(245,158,11,0.22)' : 'rgba(217,119,6,0.18)',
      edgeVis: d ? '#e2e8f0' : '#1e293b',
      edgeHid: d ? '#64748b' : '#94a3b8',
      chipBg: d ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.92)'
    };
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmt(v, dp) {
    if (!isFinite(v)) return 'KXD';
    if (Math.abs(v) < 1e-9) return '0';
    var m = Math.pow(10, dp == null ? 2 : dp);
    return String(Math.round(v * m) / m).replace('.', ',');
  }

  function setupRetinaCanvas(cv, cssH) {
    var rect = cv.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || 320));
    var h = cssH || Math.round(rect.height || 300);
    var dpr = Math.min(3, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function evalMath(expr, x) {
    var C = global.MATH11_CASIO;
    if (C && C.evalExpr) {
      try { return C.evalExpr(expr, { x: x }, false); } catch (e) { return NaN; }
    }
    return NaN;
  }

  function numDerivLocal(expr, x) {
    var h = 1e-4;
    var y1 = evalMath(expr, x + h), y2 = evalMath(expr, x - h);
    if (!isFinite(y1) || !isFinite(y2)) return NaN;
    return (y1 - y2) / (2 * h);
  }

  function downloadPng(cv, name) {
    try {
      var a = document.createElement('a');
      a.download = name || 'toan11-hinh.png';
      a.href = cv.toDataURL('image/png');
      a.click();
    } catch (e) {}
  }

  /* =========================================================
     PHẦN A: XƯỞNG ĐỒ THỊ TƯƠNG TÁC 2D (5 CHẾ ĐỘ + HÀM TỰ DO)
     ========================================================= */
  var s2 = {
    mode: 'unit',      // unit | transform | limit | explog | secant | custom
    alpha: 45,         // deg
    waveM: 0.5,
    autoPlay: false,
    rafId: null,
    // transform
    tA: 1.5, tW: 1, tPhi: 0, tD: 0,
    // limit
    limM: 1, limX0: 1,
    // explog
    baseA: 2, showIneq: false, ineqY: 1,
    // secant
    secFn: 'x^3 - 3*x',
    secX0: 1.2,
    secDx: 1.0,
    // custom
    customF: 'x^2 - 2',
    customG: 'x',
    // viewport
    panX: 0, panY: 0, zoom: 1,
    hover: null        // { px, py, x, y, label }
  };

  var cb2 = {};
  var cb3 = {};

  function stopAutoPlay() {
    if (s2.rafId && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(s2.rafId);
    s2.rafId = null;
    s2.autoPlay = false;
  }

  function render2D(containerCallbacks) {
    if (containerCallbacks) cb2 = containerCallbacks;
    var modes = [
      ['unit', 'Lượng giác'],
      ['transform', 'Biến đổi'],
      ['limit', 'Giới hạn'],
      ['explog', 'Mũ - Log'],
      ['secant', 'Cát tuyến'],
      ['custom', 'Hàm tự do']
    ];
    var tabs = '<div class="chip-scroll">' + modes.map(function (m) {
      return '<button type="button" class="chip ' + (s2.mode === m[0] ? 'is-active' : '') + '" data-l2-mode="' + m[0] + '">' + m[1] + '</button>';
    }).join('') + '</div>';

    var ctrl = '';
    if (s2.mode === 'unit') {
      var rad = (s2.alpha * Math.PI) / 180;
      var sv = Math.sin(rad), cv = Math.cos(rad);
      var cnt = Math.abs(s2.waveM) > 1 ? 0 : (Math.abs(s2.waveM) === 1 ? 1 : (Math.abs(s2.waveM) < 1e-9 ? 3 : 2));
      ctrl =
        '<div class="stack-xs">' +
          '<div class="row-between">' +
            '<label class="text-xs font-bold">Góc α = <span id="l2-a-lbl" class="tabular-nums">' + s2.alpha + '°</span></label>' +
            '<button type="button" class="btn ' + (s2.autoPlay ? 'btn-danger' : 'btn-primary') + ' btn-sm" id="l2-play">' + (s2.autoPlay ? 'Dừng quay' : 'Tự quay') + '</button>' +
          '</div>' +
          '<input type="range" id="l2-alpha" min="-360" max="720" step="1" value="' + s2.alpha + '" style="width:100%;">' +
          '<label class="text-xs">Đường ngang $y = m$ (<span id="l2-m-lbl" class="tabular-nums">' + fmt(s2.waveM, 2) + '</span>) — số nghiệm trên $[0; 2\\pi]$: <strong id="l2-roots" class="tabular-nums">' + cnt + '</strong>' +
            '<input type="range" id="l2-m" min="-1.2" max="1.2" step="0.05" value="' + s2.waveM + '" style="width:100%;"></label>' +
          '<div class="lab-stats">' +
            '<div class="stat-tile"><div class="stat-label" style="color:var(--color-error);">sin α</div><div class="stat-value" id="l2-sin">' + fmt(sv, 3) + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label" style="color:var(--accent-ch1);">cos α</div><div class="stat-value" id="l2-cos">' + fmt(cv, 3) + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label" style="color:var(--color-success);">tan α</div><div class="stat-value" id="l2-tan">' + (Math.abs(cv) < 1e-3 ? 'KXD' : fmt(sv / cv, 3)) + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label" style="color:var(--color-warn);">cot α</div><div class="stat-value" id="l2-cot">' + (Math.abs(sv) < 1e-3 ? 'KXD' : fmt(cv / sv, 3)) + '</div></div>' +
          '</div>' +
        '</div>';
    } else if (s2.mode === 'transform') {
      ctrl =
        '<div class="calc-grid">' +
          '<label class="text-xs">A = <span id="l2-tA-v" class="tabular-nums">' + fmt(s2.tA, 1) + '</span><input type="range" id="l2-tA" min="0.5" max="3" step="0.1" value="' + s2.tA + '"></label>' +
          '<label class="text-xs">ω = <span id="l2-tW-v" class="tabular-nums">' + fmt(s2.tW, 1) + '</span><input type="range" id="l2-tW" min="0.5" max="3" step="0.5" value="' + s2.tW + '"></label>' +
          '<label class="text-xs">φ = <span id="l2-tP-v" class="tabular-nums">' + fmt(s2.tPhi, 2) + '</span><input type="range" id="l2-tP" min="-3.14" max="3.14" step="0.157" value="' + s2.tPhi + '"></label>' +
          '<label class="text-xs">D = <span id="l2-tD-v" class="tabular-nums">' + fmt(s2.tD, 1) + '</span><input type="range" id="l2-tD" min="-2" max="2" step="0.2" value="' + s2.tD + '"></label>' +
        '</div>' +
        '<div class="text-xs text-muted">Đường nét đứt mờ là $y = \\sin x$ gốc; đường xanh đậm là $y = A\\sin(\\omega x + \\varphi) + D$.</div>';
    } else if (s2.mode === 'limit') {
      var cont = Math.abs(s2.limM - 2) < 0.06;
      ctrl =
        '<div class="stack-xs">' +
          '<div class="row-between"><span class="text-xs">$f(x) = \\begin{cases} x^2 + 1 & (x < 1) \\\\ m & (x = 1) \\\\ 3 - x & (x > 1) \\end{cases}$</span><span id="l2-lim-badge" class="badge ' + (cont ? 'badge-success' : 'badge-warn') + '">' + (cont ? 'Liên tục tại x=1' : 'Gián đoạn tại x=1') + '</span></div>' +
          '<label class="text-xs font-bold">Tham số $m = f(1) =$ <span id="l2-lm-v" class="tabular-nums">' + fmt(s2.limM, 2) + '</span>' +
            '<input type="range" id="l2-lm" min="-1" max="4" step="0.05" value="' + s2.limM + '" style="width:100%;"></label>' +
          '<div class="text-xs text-muted">Chấm rỗng khi $m \\ne 2$; chấm đặc nối liền nhánh trái ($1^-$) và nhánh phải ($1^+$) khi $m = 2$.</div>' +
        '</div>';
    } else if (s2.mode === 'explog') {
      ctrl =
        '<div class="stack-xs">' +
          '<div class="row-between">' +
            '<label class="text-xs font-bold">Cơ số $a =$ <span id="l2-a2-v" class="tabular-nums">' + fmt(s2.baseA, 2) + '</span></label>' +
            '<span id="l2-a2-b" class="badge ' + (s2.baseA > 1 ? 'badge-success' : 'badge-warn') + '">' + (s2.baseA > 1 ? 'a > 1 · Đồng biến' : '0 < a < 1 · Nghịch biến') + '</span>' +
          '</div>' +
          '<input type="range" id="l2-baseA" min="0.2" max="4" step="0.05" value="' + s2.baseA + '" style="width:100%;">' +
          '<div class="row-wrap">' +
            '<button type="button" class="chip" data-l2-seta="0.5">a = 1/2</button>' +
            '<button type="button" class="chip" data-l2-seta="2">a = 2</button>' +
            '<button type="button" class="chip" data-l2-seta="2.72">a = e</button>' +
            '<label class="text-xs" style="display:inline-flex; gap:4px; align-items:center;"><input type="checkbox" id="l2-ineq"' + (s2.showIneq ? ' checked' : '') + '>Miền $a^x > ' + fmt(s2.ineqY, 1) + '$</label>' +
          '</div>' +
        '</div>';
    } else if (s2.mode === 'secant') {
      ctrl =
        '<div class="stack-xs">' +
          '<label class="text-xs">Hàm số f(x)<input id="l2-sec-f" class="input" value="' + escapeHtml(s2.secFn) + '" placeholder="x^3 - 3*x"></label>' +
          '<div class="calc-grid-2">' +
            '<label class="text-xs">$x_0 =$ <span id="l2-sx0-v" class="tabular-nums">' + fmt(s2.secX0, 2) + '</span><input type="range" id="l2-sx0" min="-2.5" max="2.5" step="0.05" value="' + s2.secX0 + '"></label>' +
            '<label class="text-xs">$\\Delta x =$ <span id="l2-sdx-v" class="tabular-nums">' + fmt(s2.secDx, 2) + '</span><input type="range" id="l2-sdx" min="0.02" max="2.2" step="0.02" value="' + s2.secDx + '"></label>' +
          '</div>' +
          '<div class="text-xs" id="l2-sec-info"></div>' +
        '</div>';
    } else {
      ctrl =
        '<div class="stack-xs">' +
          '<div class="calc-grid-2">' +
            '<label class="text-xs">f(x) (xanh)<input id="l2-cf" class="input" value="' + escapeHtml(s2.customF) + '" placeholder="x^2 - 2"></label>' +
            '<label class="text-xs">g(x) (đỏ, tùy chọn)<input id="l2-cg" class="input" value="' + escapeHtml(s2.customG) + '" placeholder="x"></label>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="l2-cplot">Vẽ &amp; tìm giao điểm</button>' +
        '</div>';
    }

    return (
      '<div class="card stack-sm">' +
        tabs +
        ctrl +
        '<div class="canvas-wrap">' +
          '<canvas id="l2-canvas" class="lab-canvas" style="height:295px;"></canvas>' +
        '</div>' +
        '<div class="row-wrap" style="justify-content:space-between;">' +
          '<span class="text-xs text-muted">Kéo để di chuyển · Chụm 2 ngón / cuộn để zoom · Chạm đồ thị để dò điểm</span>' +
          '<div class="row" style="gap:6px;">' +
            '<button type="button" class="btn btn-subtle btn-sm" id="l2-reset">Góc nhìn chuẩn</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="l2-png">Tải PNG</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="l2-toscr">Đẩy sang nháp</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function piLabel(k) {
    if (k === 0) return '0';
    if (k === 1) return 'π/2';
    if (k === -1) return '-π/2';
    if (k % 2 === 0) {
      var m = k / 2;
      return m === 1 ? 'π' : m === -1 ? '-π' : m + 'π';
    }
    return k + 'π/2';
  }

  function drawAxes(ctx, w, h, cx, cy, scale, pal, trigTicks) {
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    var stepX = trigTicks ? Math.PI / 2 : 1;
    var startX = Math.floor((-cx / scale) / stepX) - 1;
    var endX = Math.ceil(((w - cx) / scale) / stepX) + 1;
    ctx.beginPath();
    for (var i = startX; i <= endX; i++) {
      var px = cx + i * stepX * scale;
      ctx.moveTo(px, 0); ctx.lineTo(px, h);
    }
    var startY = Math.floor((-(h - cy) / scale)) - 1;
    var endY = Math.ceil((cy / scale)) + 1;
    for (var j = startY; j <= endY; j++) {
      var py = cy - j * scale;
      ctx.moveTo(0, py); ctx.lineTo(w, py);
    }
    ctx.stroke();

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
    ctx.stroke();

    ctx.fillStyle = pal.muted;
    ctx.font = '10px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    for (var ix = startX; ix <= endX; ix++) {
      if (ix === 0) continue;
      var xPos = cx + ix * stepX * scale;
      if (xPos < 14 || xPos > w - 14) continue;
      ctx.fillText(trigTicks ? piLabel(ix) : String(ix), xPos, Math.min(h - 4, Math.max(12, cy + 12)));
    }
    ctx.textAlign = 'right';
    for (var iy = startY; iy <= endY; iy++) {
      if (iy === 0) continue;
      var yPos = cy - iy * scale;
      if (yPos < 10 || yPos > h - 8) continue;
      ctx.fillText(String(iy), Math.max(18, Math.min(w - 4, cx - 5)), yPos + 3);
    }
  }

  function plotCurve(ctx, w, cx, cy, scale, fn, color, width, dash) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 2.2;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    var started = false, prevY = null;
    for (var px = 0; px <= w; px += 1.5) {
      var x = (px - cx) / scale;
      var y = fn(x);
      if (!isFinite(y) || Math.abs(y) > 40) { started = false; prevY = null; continue; }
      var py = cy - y * scale;
      if (!started || (prevY !== null && Math.abs(py - prevY) > 120)) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
      prevY = py;
    }
    ctx.stroke();
    ctx.restore();
  }

  function draw2D(canvasEl) {
    var cv = canvasEl || (typeof document !== 'undefined' ? document.getElementById('l2-canvas') : null);
    if (!cv) return;
    var r = setupRetinaCanvas(cv, 295);
    var ctx = r.ctx, w = r.w, h = r.h, pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (s2.mode === 'unit') {
      // Vòng tròn đơn vị bên trái + sóng sin bên phải
      var unitR = Math.min(72, w * 0.19, h * 0.34);
      var ux = unitR + 24;
      var uy = h / 2;
      var rad = (s2.alpha * Math.PI) / 180;
      var cA = Math.cos(rad), sA = Math.sin(rad);
      var mx = ux + cA * unitR, my = uy - sA * unitR;

      // Axes & circle
      ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ux, uy, unitR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ux - unitR - 14, uy); ctx.lineTo(ux + unitR + 14, uy);
      ctx.moveTo(ux, uy - unitR - 14); ctx.lineTo(ux, uy + unitR + 14);
      ctx.stroke();

      // cos, sin, tan, cot segments
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = pal.brand;
      ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(mx, uy); ctx.stroke(); // cos
      ctx.strokeStyle = pal.red;
      ctx.beginPath(); ctx.moveTo(mx, uy); ctx.lineTo(mx, my); ctx.stroke(); // sin

      if (Math.abs(cA) > 0.18) {
        var tv = Math.max(-2, Math.min(2, sA / cA));
        ctx.strokeStyle = pal.green; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(ux + unitR, uy); ctx.lineTo(ux + unitR, uy - tv * unitR); ctx.stroke();
      }
      if (Math.abs(sA) > 0.18) {
        var ctv = Math.max(-2, Math.min(2, cA / sA));
        ctx.strokeStyle = pal.amber; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(ux, uy - unitR); ctx.lineTo(ux + ctv * unitR, uy - unitR); ctx.stroke();
      }

      // Radius & M point
      ctx.strokeStyle = pal.edgeVis; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(mx, my); ctx.stroke();
      ctx.fillStyle = pal.red; ctx.beginPath(); ctx.arc(mx, my, 4.5, 0, Math.PI * 2); ctx.fill();

      // Wave plot right side: [0, 2π]
      var wx0 = ux + unitR + 24;
      var ww = Math.max(80, w - wx0 - 12);
      var wy0 = uy;
      var wAmp = unitR;
      ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(wx0, wy0); ctx.lineTo(wx0 + ww, wy0);
      ctx.moveTo(wx0, wy0 - wAmp - 18); ctx.lineTo(wx0, wy0 + wAmp + 18);
      ctx.stroke();

      // π ticks
      ctx.fillStyle = pal.muted; ctx.font = '10px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
      [0, 0.5, 1, 1.5, 2].forEach(function (k) {
        var tx = wx0 + (k / 2) * ww;
        ctx.strokeStyle = pal.grid; ctx.beginPath(); ctx.moveTo(tx, wy0 - wAmp - 10); ctx.lineTo(tx, wy0 + wAmp + 10); ctx.stroke();
        ctx.fillText(k === 0 ? '0' : k === 0.5 ? 'π/2' : k === 1 ? 'π' : k === 1.5 ? '3π/2' : '2π', tx, wy0 + wAmp + 22);
      });

      // Sine wave
      ctx.strokeStyle = pal.red; ctx.lineWidth = 2.2; ctx.beginPath();
      for (var px = 0; px <= ww; px += 2) {
        var ang = (px / ww) * Math.PI * 2;
        var py = wy0 - Math.sin(ang) * wAmp;
        if (px === 0) ctx.moveTo(wx0 + px, py); else ctx.lineTo(wx0 + px, py);
      }
      ctx.stroke();

      // Horizontal y = m + intersections
      var mY = wy0 - s2.waveM * wAmp;
      ctx.save(); ctx.strokeStyle = pal.purple; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(wx0, mY); ctx.lineTo(wx0 + ww, mY); ctx.stroke(); ctx.restore();
      if (Math.abs(s2.waveM) <= 1) {
        var a0 = Math.asin(s2.waveM);
        var roots = a0 === 0 ? [0, Math.PI, Math.PI * 2] : a0 > 0 ? [a0, Math.PI - a0] : [Math.PI - a0, Math.PI * 2 + a0];
        ctx.fillStyle = pal.purple;
        roots.forEach(function (rt) {
          var rx = wx0 + (rt / (Math.PI * 2)) * ww;
          ctx.beginPath(); ctx.arc(rx, mY, 4.2, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Sync dashed line from M to wave point
      var normAng = ((rad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      var syncX = wx0 + (normAng / (Math.PI * 2)) * ww;
      ctx.save(); ctx.strokeStyle = pal.red; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(syncX, my); ctx.stroke(); ctx.restore();
      ctx.fillStyle = pal.brand; ctx.beginPath(); ctx.arc(syncX, my, 4.5, 0, Math.PI * 2); ctx.fill();
      return;
    }

    var scale = 38 * s2.zoom;
    var cx = w / 2 + s2.panX;
    var cy = h / 2 + s2.panY;

    if (s2.mode === 'transform') {
      drawAxes(ctx, w, h, cx, cy, scale, pal, true);
      plotCurve(ctx, w, cx, cy, scale, function (x) { return Math.sin(x); }, pal.muted, 1.5, [5, 4]);
      plotCurve(ctx, w, cx, cy, scale, function (x) { return s2.tA * Math.sin(s2.tW * x + s2.tPhi) + s2.tD; }, pal.brand, 2.5);
    } else if (s2.mode === 'limit') {
      drawAxes(ctx, w, h, cx, cy, scale, pal, false);
      var x0 = 1;
      plotCurve(ctx, w, cx, cy, scale, function (x) { return x < x0 ? x * x + 1 : NaN; }, pal.brand, 2.4);
      plotCurve(ctx, w, cx, cy, scale, function (x) { return x > x0 ? 3 - x : NaN; }, pal.green, 2.4);
      var px0 = cx + x0 * scale, pyLim = cy - 2 * scale, pyM = cy - s2.limM * scale;
      // arrows approaching x0- and x0+
      ctx.fillStyle = pal.muted; ctx.font = '10px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('x → 1⁻', px0 - 26, pyLim - 12);
      ctx.fillText('x → 1⁺', px0 + 26, pyLim - 12);
      if (Math.abs(s2.limM - 2) < 0.06) {
        ctx.fillStyle = pal.green;
        ctx.beginPath(); ctx.arc(px0, pyLim, 5.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = pal.bg; ctx.strokeStyle = pal.brand; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(px0, pyLim, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = pal.red;
        ctx.beginPath(); ctx.arc(px0, pyM, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (s2.mode === 'explog') {
      drawAxes(ctx, w, h, cx, cy, scale, pal, false);
      if (s2.showIneq) {
        var iy = cy - s2.ineqY * scale;
        ctx.fillStyle = pal.brandSoft;
        ctx.fillRect(0, 0, w, Math.max(0, iy));
        ctx.save(); ctx.strokeStyle = pal.purple; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(0, iy); ctx.lineTo(w, iy); ctx.stroke(); ctx.restore();
      }
      plotCurve(ctx, w, cx, cy, scale, function (x) { return x; }, pal.muted, 1.3, [4, 4]);
      plotCurve(ctx, w, cx, cy, scale, function (x) { return Math.pow(s2.baseA, x); }, pal.brand, 2.4);
      plotCurve(ctx, w, cx, cy, scale, function (x) { return x > 0 ? Math.log(x) / Math.log(s2.baseA) : NaN; }, pal.red, 2.4);
      // Key points (0;1) and (1;0)
      ctx.fillStyle = pal.brand; ctx.beginPath(); ctx.arc(cx, cy - scale, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.red; ctx.beginPath(); ctx.arc(cx + scale, cy, 4, 0, Math.PI * 2); ctx.fill();
    } else if (s2.mode === 'secant') {
      drawAxes(ctx, w, h, cx, cy, scale, pal, false);
      plotCurve(ctx, w, cx, cy, scale, function (x) { return evalMath(s2.secFn, x); }, pal.brand, 2.4);
      var sx0 = s2.secX0, y0 = evalMath(s2.secFn, sx0);
      var sx1 = sx0 + s2.secDx, y1 = evalMath(s2.secFn, sx1);
      var kTan = numDerivLocal(s2.secFn, sx0);
      if (isFinite(y0) && isFinite(kTan)) {
        plotCurve(ctx, w, cx, cy, scale, function (x) { return y0 + kTan * (x - sx0); }, pal.green, 1.8, [6, 4]);
      }
      if (isFinite(y0) && isFinite(y1)) {
        var kSec = (y1 - y0) / s2.secDx;
        plotCurve(ctx, w, cx, cy, scale, function (x) { return y0 + kSec * (x - sx0); }, pal.red, 2.0);
        var p0x = cx + sx0 * scale, p0y = cy - y0 * scale;
        var p1x = cx + sx1 * scale, p1y = cy - y1 * scale;
        // Triangle Δx, Δy
        ctx.save(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p0y); ctx.lineTo(p1x, p1y); ctx.stroke(); ctx.restore();
        ctx.fillStyle = pal.green; ctx.beginPath(); ctx.arc(p0x, p0y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.red; ctx.beginPath(); ctx.arc(p1x, p1y, 5, 0, Math.PI * 2); ctx.fill();
        var infoEl = document.getElementById('l2-sec-info');
        if (infoEl) {
          infoEl.innerHTML = 'Hệ số góc cát tuyến: <strong>' + fmt(kSec, 3) + '</strong> · Đạo hàm f\'(x₀): <strong>' + fmt(kTan, 3) + '</strong> · PT tiếp tuyến: <strong>y = ' + fmt(kTan, 2) + 'x ' + (y0 - kTan * sx0 >= 0 ? '+ ' : '- ') + fmt(Math.abs(y0 - kTan * sx0), 2) + '</strong>';
        }
      }
    } else if (s2.mode === 'custom') {
      drawAxes(ctx, w, h, cx, cy, scale, pal, false);
      var hasG = s2.customG.trim().length > 0;
      plotCurve(ctx, w, cx, cy, scale, function (x) { return evalMath(s2.customF, x); }, pal.brand, 2.4);
      if (hasG) {
        plotCurve(ctx, w, cx, cy, scale, function (x) { return evalMath(s2.customG, x); }, pal.red, 2.2);
        // Tìm giao điểm đổi dấu f(x) - g(x) = 0
        ctx.fillStyle = pal.green;
        var prevD = null, prevX = null;
        for (var qx = -8; qx <= 8; qx += 0.08) {
          var dVal = evalMath(s2.customF, qx) - evalMath(s2.customG, qx);
          if (isFinite(dVal) && isFinite(prevD) && prevD * dVal <= 0 && Math.abs(dVal - prevD) < 10) {
            var ix0 = (prevX + qx) / 2, iy0 = evalMath(s2.customF, ix0);
            ctx.beginPath(); ctx.arc(cx + ix0 * scale, cy - iy0 * scale, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = pal.text; ctx.font = '10px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'left';
            ctx.fillText('(' + fmt(ix0, 2) + '; ' + fmt(iy0, 2) + ')', cx + ix0 * scale + 6, cy - iy0 * scale - 5);
            ctx.fillStyle = pal.green;
          }
          prevD = dVal; prevX = qx;
        }
      }
    }

    // Crosshair snap hover
    if (s2.hover) {
      var hv = s2.hover;
      ctx.save(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(hv.px, 0); ctx.lineTo(hv.px, h); ctx.moveTo(0, hv.py); ctx.lineTo(w, hv.py); ctx.stroke(); ctx.restore();
      ctx.fillStyle = pal.amber; ctx.beginPath(); ctx.arc(hv.px, hv.py, 4, 0, Math.PI * 2); ctx.fill();
      var lbl = '(' + fmt(hv.x, 2) + '; ' + fmt(hv.y, 2) + ')' + (hv.tag ? ' ' + hv.tag : '');
      ctx.font = 'bold 10px "Be Vietnam Pro", sans-serif';
      var tw = ctx.measureText(lbl).width + 10;
      var bx = Math.min(w - tw - 4, Math.max(4, hv.px + 8));
      var by = Math.max(18, hv.py - 8);
      ctx.fillStyle = pal.chipBg; ctx.fillRect(bx, by - 13, tw, 18);
      ctx.strokeStyle = pal.amber; ctx.strokeRect(bx, by - 13, tw, 18);
      ctx.fillStyle = pal.text; ctx.textAlign = 'left'; ctx.fillText(lbl, bx + 5, by);
    }
  }

  function bind2D(root, onReRender) {
    root.querySelectorAll('[data-l2-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        stopAutoPlay();
        s2.mode = b.getAttribute('data-l2-mode');
        s2.hover = null;
        if (onReRender) onReRender();
      });
    });
    var cv = root.querySelector('#l2-canvas');
    var playBtn = root.querySelector('#l2-play');
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (s2.autoPlay) {
          stopAutoPlay();
          playBtn.textContent = 'Tự quay';
          playBtn.className = 'btn btn-primary btn-sm';
        } else {
          s2.autoPlay = true;
          playBtn.textContent = 'Dừng quay';
          playBtn.className = 'btn btn-danger btn-sm';
          var lastT = 0;
          function tick(t) {
            if (!s2.autoPlay) return;
            if (!lastT || t - lastT >= 16) {
              s2.alpha = (s2.alpha + 1) % 360;
              var sl = document.getElementById('l2-alpha');
              var lb = document.getElementById('l2-a-lbl');
              if (sl) sl.value = String(s2.alpha);
              if (lb) lb.textContent = s2.alpha + '°';
              updateUnitStats();
              draw2D();
              lastT = t;
            }
            s2.rafId = requestAnimationFrame(tick);
          }
          s2.rafId = requestAnimationFrame(tick);
        }
      });
    }
    function updateUnitStats() {
      var rad = (s2.alpha * Math.PI) / 180;
      var sv = Math.sin(rad), cv0 = Math.cos(rad);
      var eS = document.getElementById('l2-sin'), eC = document.getElementById('l2-cos');
      var eT = document.getElementById('l2-tan'), eCt = document.getElementById('l2-cot');
      if (eS) eS.textContent = fmt(sv, 3);
      if (eC) eC.textContent = fmt(cv0, 3);
      if (eT) eT.textContent = Math.abs(cv0) < 1e-3 ? 'KXD' : fmt(sv / cv0, 3);
      if (eCt) eCt.textContent = Math.abs(sv) < 1e-3 ? 'KXD' : fmt(cv0 / sv, 3);
    }
    var slA = root.querySelector('#l2-alpha');
    if (slA) slA.addEventListener('input', function () {
      s2.alpha = Number(slA.value);
      var lb = document.getElementById('l2-a-lbl'); if (lb) lb.textContent = s2.alpha + '°';
      updateUnitStats(); draw2D();
    });
    var slM = root.querySelector('#l2-m');
    if (slM) slM.addEventListener('input', function () {
      s2.waveM = Number(slM.value);
      var lb = document.getElementById('l2-m-lbl'); if (lb) lb.textContent = fmt(s2.waveM, 2);
      var rt = document.getElementById('l2-roots');
      if (rt) rt.textContent = String(Math.abs(s2.waveM) > 1 ? 0 : (Math.abs(s2.waveM) === 1 ? 1 : (Math.abs(s2.waveM) < 1e-9 ? 3 : 2)));
      draw2D();
    });
    [['l2-tA', 'tA', 'l2-tA-v'], ['l2-tW', 'tW', 'l2-tW-v'], ['l2-tP', 'tPhi', 'l2-tP-v'], ['l2-tD', 'tD', 'l2-tD-v']].forEach(function (it) {
      var el = root.querySelector('#' + it[0]);
      if (el) el.addEventListener('input', function () {
        s2[it[1]] = Number(el.value);
        var lb = document.getElementById(it[2]); if (lb) lb.textContent = fmt(s2[it[1]], 2);
        draw2D();
      });
    });
    var lm = root.querySelector('#l2-lm');
    if (lm) lm.addEventListener('input', function () {
      s2.limM = Number(lm.value);
      var lb = document.getElementById('l2-lm-v'); if (lb) lb.textContent = fmt(s2.limM, 2);
      var bg = document.getElementById('l2-lim-badge');
      var cont = Math.abs(s2.limM - 2) < 0.06;
      if (bg) { bg.textContent = cont ? 'Liên tục tại x=1' : 'Gián đoạn tại x=1'; bg.className = 'badge ' + (cont ? 'badge-success' : 'badge-warn'); }
      draw2D();
    });
    var ba = root.querySelector('#l2-baseA');
    if (ba) ba.addEventListener('input', function () {
      s2.baseA = Number(ba.value);
      var lb = document.getElementById('l2-a2-v'); if (lb) lb.textContent = fmt(s2.baseA, 2);
      var bg = document.getElementById('l2-a2-b');
      if (bg) { bg.textContent = s2.baseA > 1 ? 'a > 1 · Đồng biến' : '0 < a < 1 · Nghịch biến'; bg.className = 'badge ' + (s2.baseA > 1 ? 'badge-success' : 'badge-warn'); }
      draw2D();
    });
    root.querySelectorAll('[data-l2-seta]').forEach(function (b) {
      b.addEventListener('click', function () { s2.baseA = Number(b.getAttribute('data-l2-seta')); if (onReRender) onReRender(); });
    });
    var ineqChk = root.querySelector('#l2-ineq');
    if (ineqChk) ineqChk.addEventListener('change', function () { s2.showIneq = ineqChk.checked; draw2D(); });
    var sf = root.querySelector('#l2-sec-f');
    if (sf) sf.addEventListener('change', function () { s2.secFn = sf.value; draw2D(); });
    var sx0 = root.querySelector('#l2-sx0');
    if (sx0) sx0.addEventListener('input', function () {
      s2.secX0 = Number(sx0.value);
      var lb = document.getElementById('l2-sx0-v'); if (lb) lb.textContent = fmt(s2.secX0, 2);
      draw2D();
    });
    var sdx = root.querySelector('#l2-sdx');
    if (sdx) sdx.addEventListener('input', function () {
      s2.secDx = Number(sdx.value);
      var lb = document.getElementById('l2-sdx-v'); if (lb) lb.textContent = fmt(s2.secDx, 2);
      draw2D();
    });
    var cp = root.querySelector('#l2-cplot');
    if (cp) cp.addEventListener('click', function () {
      s2.customF = root.querySelector('#l2-cf').value;
      s2.customG = root.querySelector('#l2-cg').value;
      draw2D();
    });
    var rst = root.querySelector('#l2-reset');
    if (rst) rst.addEventListener('click', function () { s2.panX = 0; s2.panY = 0; s2.zoom = 1; s2.hover = null; draw2D(); });
    var png = root.querySelector('#l2-png');
    if (png && cv) png.addEventListener('click', function () { downloadPng(cv, 'toan11-do-thi-2d.png'); });
    var scr = root.querySelector('#l2-toscr');
    if (scr && cv && cb2.onSendToScratchpad) scr.addEventListener('click', function () { cb2.onSendToScratchpad(cv.toDataURL('image/png'), 'Đồ thị 2D'); });

    if (cv) {
      var drag = false, lx = 0, ly = 0, pinchDist = 0;
      cv.addEventListener('pointerdown', function (e) {
        drag = true; lx = e.clientX; ly = e.clientY;
        var rect = cv.getBoundingClientRect();
        var px = e.clientX - rect.left, py = e.clientY - rect.top;
        if (s2.mode !== 'unit') {
          var scale = 38 * s2.zoom;
          var x = (px - (rect.width / 2 + s2.panX)) / scale;
          var y = s2.mode === 'custom' ? evalMath(s2.customF, x)
            : s2.mode === 'secant' ? evalMath(s2.secFn, x)
              : s2.mode === 'transform' ? s2.tA * Math.sin(s2.tW * x + s2.tPhi) + s2.tD
                : s2.mode === 'explog' ? Math.pow(s2.baseA, x)
                  : (x < 1 ? x * x + 1 : 3 - x);
          if (isFinite(y)) {
            var tag = Math.abs(y) < 0.08 ? '≈ Giao Ox' : Math.abs(x) < 0.08 ? '≈ Giao Oy' : '';
            s2.hover = { px: px, py: rect.height / 2 + s2.panY - y * scale, x: x, y: y, tag: tag };
            draw2D();
          }
        }
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drag || s2.mode === 'unit') return;
        s2.panX += e.clientX - lx; s2.panY += e.clientY - ly;
        lx = e.clientX; ly = e.clientY;
        draw2D();
      });
      cv.addEventListener('pointerup', function () { drag = false; });
      cv.addEventListener('wheel', function (e) {
        e.preventDefault();
        s2.zoom = Math.max(0.45, Math.min(3, s2.zoom * (e.deltaY < 0 ? 1.12 : 0.9)));
        draw2D();
      }, { passive: false });
      cv.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2) {
          e.preventDefault();
          var dx = e.touches[0].clientX - e.touches[1].clientX;
          var dy = e.touches[0].clientY - e.touches[1].clientY;
          var dist = Math.hypot(dx, dy);
          if (pinchDist > 0) {
            s2.zoom = Math.max(0.45, Math.min(3, s2.zoom * (dist / pinchDist)));
            draw2D();
          }
          pinchDist = dist;
        }
      }, { passive: false });
      cv.addEventListener('touchend', function () { pinchDist = 0; });
    }
    draw2D(cv);
  }

  function openFunction(fExpr, x0) {
    s2.mode = 'secant';
    s2.secFn = fExpr || 'x^3 - 3*x';
    s2.secX0 = isFinite(x0) ? x0 : 1;
    s2.secDx = 0.05;
  }

  /* =========================================================
     PHẦN B: PHÒNG HÌNH KHÔNG GIAN 3D CHUẨN SGK (8 KỊCH BẢN)
     ========================================================= */
  var s3 = {
    guideId: 'intersection',
    step: 2,
    proj: 'cabinet',   // cabinet | perspective
    glass: true,       // true = kính mờ, false = khung dây
    yaw: -0.58,
    pitch: 0.36,
    zoom: 1,
    paramA: 2.0,
    paramH: 2.4,
    paramM: 0.5,       // tỉ số SM / SA
    playing: false,
    playTimer: null,
    customScene: null
  };

  var GUIDES_3D = [
    {
      id: 'intersection', title: '1. Giao tuyến & giao điểm (mp phụ)',
      steps: [
        'Vẽ hình chóp $S.ABCD$ đáy lồi có $AC \\cap BD = O$.',
        'Tìm giao tuyến $(SAC) \\cap (SBD)$: có 2 điểm chung $S$ và $O$.',
        'Nối $SO$ nằm trong lòng khối (nét đứt) — giao tuyến là đường thẳng $SO$.'
      ]
    },
    {
      id: 'section', title: '2. Thiết diện song song đáy (quét M)',
      steps: [
        'Lấy $M \\in SA$ sao cho $SM = k\\cdot SA$ (kéo thanh trượt $M$ bên dưới).',
        'Qua $M$ kẻ $MN \\parallel AB$ ($N \\in SB$), $NP \\parallel BC$ ($P \\in SC$), $PQ \\parallel CD$ ($Q \\in SD$).',
        'Tô màu thiết diện $MNPQ \\sim ABCD$ với $S_{MNPQ} = k^2 S_{ABCD}$.'
      ]
    },
    {
      id: 'parallel_planes', title: '3. Hai mp chéo song song (hình hộp)',
      steps: [
        'Xét hình hộp $ABCD.A\'B\'C\'D\'$, nối đường chéo $AC\'$.',
        'Dựng mặt phẳng chéo $(BDA\')$ và $(B\'D\'C)$.',
        'Hai mặt phẳng song song chia đường chéo $AC\'$ thành 3 đoạn bằng nhau.'
      ]
    },
    {
      id: 'skew_angle', title: '4. Góc giữa 2 đường thẳng chéo nhau',
      steps: [
        'Xét $SA$ và $BC$ trong hình chóp $S.ABCD$ có $SA \\perp (ABCD)$, đáy chữ nhật.',
        'Thay $BC$ bằng $AD \\parallel BC$ (đi qua $A$ cắt $SA$).',
        'Góc $(SA, BC) = (SA, AD) = \\widehat{SAD} = 90^\\circ$ (luôn $\\le 90^\\circ$).'
      ]
    },
    {
      id: 'line_plane_angle', title: '5. Góc đường xiên - mặt đáy & mặt đứng',
      steps: [
        'Có $SA \\perp (ABCD)$ nên hình chiếu của $SC$ lên đáy là $AC$.',
        'Tô sáng tam giác vuông $SAC$ (vuông tại $A$).',
        'Góc $(SC, (ABCD)) = \\widehat{SCA}$ với $\\tan\\varphi = \\frac{SA}{AC}$.'
      ]
    },
    {
      id: 'dihedral', title: '6. Góc phẳng nhị diện [S, BC, A]',
      steps: [
        'Giao tuyến của $(SBC)$ và $(ABCD)$ là $BC$.',
        'Trong đáy có $AB \\perp BC$; do $BC \\perp (SAB)$ nên $SB \\perp BC$.',
        'Góc phẳng nhị diện $[S, BC, A] = \\widehat{SBA}$ với $\\tan\\alpha = \\frac{SA}{AB}$.'
      ]
    },
    {
      id: 'distance', title: '7. Khoảng cách 2 bước từ chân đường cao',
      steps: [
        'Muốn tìm $d(A, (SBC))$: bước 1 kẻ $AB \\perp BC$ (đã vuông sẵn tại $B$).',
        'Bước 2 kẻ $AH \\perp SB$ ($H \\in SB$), chứng minh $AH \\perp (SBC)$.',
        'Áp dụng hệ thức: $\\frac{1}{AH^2} = \\frac{1}{SA^2} + \\frac{1}{AB^2}$.'
      ]
    },
    {
      id: 'common_perp', title: '8. Đoạn vuông góc chung & tách khối',
      steps: [
        'Xét hai đường chéo nhau $SA$ và $BC$ ($SA \\perp (ABCD)$, đáy chữ nhật).',
        'Đoạn $AB$ vừa vuông góc $SA$ (tại $A$) vừa vuông góc $BC$ (tại $B$).',
        'Nên $d(SA, BC) = AB$; tách $S.ABCD$ thành 2 khối chóp tam giác bằng nhau qua $(SAC)$.'
      ]
    }
  ];

  function vSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vCross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function vNorm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function vAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vScale(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  function rotPoint(p, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var x1 = p[0] * cy + p[2] * sy;
    var z1 = -p[0] * sy + p[2] * cy;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var y2 = p[1] * cp - z1 * sp;
    var z2 = p[1] * sp + z1 * cp;
    return [x1, y2, z2];
  }

  function buildGuideScene() {
    var a = s3.paramA, h = s3.paramH, k = s3.paramM;
    var g = s3.guideId, st = s3.step;
    if (g === 'parallel_planes') {
      var V = {
        A: [-a / 2, -h / 2, a / 2], B: [a / 2, -h / 2, a / 2],
        C: [a / 2, -h / 2, -a / 2], D: [-a / 2, -h / 2, -a / 2],
        "A'": [-a / 2, h / 2, a / 2], "B'": [a / 2, h / 2, a / 2],
        "C'": [a / 2, h / 2, -a / 2], "D'": [-a / 2, h / 2, -a / 2]
      };
      var faces = [
        ['A', 'D', 'C', 'B'], ["A'", "B'", "C'", "D'"],
        ['A', 'B', "B'", "A'"], ['B', 'C', "C'", "B'"],
        ['C', 'D', "D'", "C'"], ['D', 'A', "A'", "D'"]
      ];
      var extraEdges = [], polys = [], ra = [], arcs = [];
      if (st >= 1) extraEdges.push({ a: 'A', b: "C'", color: '#d97706', dash: true });
      if (st >= 2) {
        polys.push({ verts: ['B', 'D', "A'"], color: 'rgba(37,99,235,0.22)' });
        polys.push({ verts: ["B'", "D'", 'C'], color: 'rgba(5,150,105,0.22)' });
      }
      if (st >= 3) {
        V.I = lerp3(V.A, V["C'"], 1 / 3);
        V.J = lerp3(V.A, V["C'"], 2 / 3);
      }
      return { verts: V, faces: faces, extraEdges: extraEdges, polys: polys, rightAngles: ra, arcs: arcs };
    }

    // Hình chóp S.ABCD đáy chữ nhật a x (0.75a), SA ⊥ (ABCD), SA = h
    var b = a * 0.78;
    var VP = {
      A: [-a / 2, -h * 0.4, -b / 2],
      B: [a / 2, -h * 0.4, -b / 2],
      C: [a / 2, -h * 0.4, b / 2],
      D: [-a / 2, -h * 0.4, b / 2],
      S: [-a / 2, h * 0.6, -b / 2]
    };
    var fp = [
      ['A', 'B', 'C', 'D'],
      ['S', 'B', 'A'], ['S', 'C', 'B'], ['S', 'D', 'C'], ['S', 'A', 'D']
    ];
    var ee = [], pl = [], ra2 = [], arc2 = [];

    if (g === 'intersection') {
      VP.O = lerp3(VP.A, VP.C, 0.5);
      if (st >= 1) {
        ee.push({ a: 'A', b: 'C', color: '#64748b', dash: true });
        ee.push({ a: 'B', b: 'D', color: '#64748b', dash: true });
      }
      if (st >= 3) ee.push({ a: 'S', b: 'O', color: '#e11d48', dash: true, width: 2.6 });
    } else if (g === 'section') {
      VP.M = lerp3(VP.S, VP.A, k);
      VP.N = lerp3(VP.S, VP.B, k);
      VP.P = lerp3(VP.S, VP.C, k);
      VP.Q = lerp3(VP.S, VP.D, k);
      if (st >= 2) {
        ee.push({ a: 'M', b: 'N', color: '#059669', dash: false, width: 2.4 });
        ee.push({ a: 'N', b: 'P', color: '#059669', dash: false, width: 2.4 });
        ee.push({ a: 'P', b: 'Q', color: '#059669', dash: false, width: 2.4 });
        ee.push({ a: 'Q', b: 'M', color: '#059669', dash: true, width: 2.2 });
      }
      if (st >= 3) pl.push({ verts: ['M', 'N', 'P', 'Q'], color: 'rgba(5,150,105,0.28)' });
    } else if (g === 'skew_angle') {
      if (st >= 1) {
        ee.push({ a: 'S', b: 'A', color: '#2563eb', dash: false, width: 3 });
        ee.push({ a: 'B', b: 'C', color: '#e11d48', dash: false, width: 3 });
      }
      if (st >= 2) ee.push({ a: 'A', b: 'D', color: '#059669', dash: false, width: 2.8 });
      if (st >= 3) ra2.push({ v: 'A', u1: 'S', u2: 'D' });
    } else if (g === 'line_plane_angle') {
      if (st >= 1) ee.push({ a: 'A', b: 'C', color: '#2563eb', dash: true, width: 2.2 });
      if (st >= 2) {
        pl.push({ verts: ['S', 'A', 'C'], color: 'rgba(217,119,6,0.22)' });
        ra2.push({ v: 'A', u1: 'S', u2: 'C' });
      }
      if (st >= 3) arc2.push({ v: 'C', u1: 'S', u2: 'A', color: '#d97706' });
    } else if (g === 'dihedral') {
      if (st >= 2) {
        ee.push({ a: 'A', b: 'B', color: '#2563eb', dash: false, width: 2.6 });
        ee.push({ a: 'S', b: 'B', color: '#e11d48', dash: false, width: 2.6 });
        ra2.push({ v: 'B', u1: 'A', u2: 'C' });
      }
      if (st >= 3) arc2.push({ v: 'B', u1: 'S', u2: 'A', color: '#e11d48' });
    } else if (g === 'distance') {
      var sa = a, sh = h, tH = (sh * sh) / (sa * sa + sh * sh);
      VP.H = lerp3(VP.S, VP.B, tH);
      if (st >= 1) ra2.push({ v: 'B', u1: 'A', u2: 'C' });
      if (st >= 2) {
        ee.push({ a: 'A', b: 'H', color: '#e11d48', dash: true, width: 2.8 });
        ra2.push({ v: 'H', u1: 'A', u2: 'B' });
      }
      if (st >= 3) pl.push({ verts: ['S', 'B', 'C'], color: 'rgba(225,29,72,0.16)' });
    } else if (g === 'common_perp') {
      if (st >= 2) {
        ee.push({ a: 'A', b: 'B', color: '#e11d48', dash: false, width: 3.2 });
        ra2.push({ v: 'A', u1: 'S', u2: 'B' });
        ra2.push({ v: 'B', u1: 'A', u2: 'C' });
      }
      if (st >= 3) {
        ee.push({ a: 'A', b: 'C', color: '#059669', dash: true, width: 2.2 });
        pl.push({ verts: ['S', 'A', 'C'], color: 'rgba(5,150,105,0.20)' });
      }
    }
    return { verts: VP, faces: fp, extraEdges: ee, polys: pl, rightAngles: ra2, arcs: arc2 };
  }

  function renderScene3D(cv, scene, opts) {
    if (!cv || !scene) return;
    opts = opts || {};
    var yaw = opts.yaw != null ? opts.yaw : s3.yaw;
    var pitch = opts.pitch != null ? opts.pitch : s3.pitch;
    var projMode = opts.proj || s3.proj;
    var glass = opts.glass != null ? opts.glass : s3.glass;
    var zoom = opts.zoom || s3.zoom;
    var r = setupRetinaCanvas(cv, opts.height || 305);
    var ctx = r.ctx, w = r.w, h = r.h, pal = palette();
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);

    var scale = Math.min(w, h) * 0.23 * zoom;
    var verts = scene.verts, keys = Object.keys(verts);
    var rVerts = {}, pVerts = {};
    var cx3 = 0, cy3 = 0, cz3 = 0;
    keys.forEach(function (k) {
      cx3 += verts[k][0]; cy3 += verts[k][1]; cz3 += verts[k][2];
    });
    cx3 /= keys.length; cy3 /= keys.length; cz3 /= keys.length;

    function project(p) {
      if (projMode === 'cabinet') {
        // Phép chiếu xiên chuẩn SGK (giữ song song)
        return [w / 2 + (p[0] + p[2] * 0.36) * scale, h / 2 - (p[1] - p[2] * 0.24) * scale, p[2]];
      }
      var fov = 6.5;
      var dz = fov / Math.max(1.2, fov - p[2]);
      return [w / 2 + p[0] * scale * dz, h / 2 - p[1] * scale * dz, p[2]];
    }

    keys.forEach(function (k) {
      var rp = rotPoint(verts[k], yaw, pitch);
      rVerts[k] = rp;
      pVerts[k] = project(rp);
    });

    // Tính pháp tuyến từng mặt và gom cạnh
    var edgeMap = {};
    var faceInfo = scene.faces.map(function (fv) {
      var p0 = rVerts[fv[0]], p1 = rVerts[fv[1]], p2 = rVerts[fv[2]];
      var n = vCross(vSub(p1, p0), vSub(p2, p0));
      var zAvg = 0;
      fv.forEach(function (id) { zAvg += rVerts[id][2]; });
      zAvg /= fv.length;
      var visible = n[2] > 0;
      for (var i = 0; i < fv.length; i++) {
        var a = fv[i], b = fv[(i + 1) % fv.length];
        var ek = a < b ? a + '|' + b : b + '|' + a;
        if (!edgeMap[ek]) edgeMap[ek] = { a: a, b: b, vis: false };
        if (visible) edgeMap[ek].vis = true;
      }
      return { fv: fv, zAvg: zAvg, visible: visible };
    });

    // Painter's algorithm: vẽ mặt xa trước
    faceInfo.sort(function (f1, f2) { return f1.zAvg - f2.zAvg; });
    if (glass) {
      faceInfo.forEach(function (fi) {
        ctx.beginPath();
        fi.fv.forEach(function (id, idx) {
          var pp = pVerts[id];
          if (idx === 0) ctx.moveTo(pp[0], pp[1]); else ctx.lineTo(pp[0], pp[1]);
        });
        ctx.closePath();
        ctx.fillStyle = fi.visible ? pal.faceFill : 'rgba(148,163,184,0.03)';
        ctx.fill();
      });
    }

    // Các mặt thiết diện phụ
    (scene.polys || []).forEach(function (pl) {
      ctx.beginPath();
      pl.verts.forEach(function (id, idx) {
        if (!pVerts[id]) return;
        var pp = pVerts[id];
        if (idx === 0) ctx.moveTo(pp[0], pp[1]); else ctx.lineTo(pp[0], pp[1]);
      });
      ctx.closePath();
      ctx.fillStyle = pl.color || pal.faceFill2;
      ctx.fill();
    });

    // Vẽ cạnh: ẩn = nét đứt, thấy = nét liền
    Object.keys(edgeMap).forEach(function (ek) {
      var ed = edgeMap[ek];
      var pa = pVerts[ed.a], pb = pVerts[ed.b];
      ctx.save();
      if (ed.vis) {
        ctx.strokeStyle = pal.edgeVis;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = pal.edgeHid;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 5]);
      }
      ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
      ctx.restore();
    });

    // Đường phụ
    (scene.extraEdges || []).forEach(function (ed) {
      if (!pVerts[ed.a] || !pVerts[ed.b]) return;
      var pa = pVerts[ed.a], pb = pVerts[ed.b];
      ctx.save();
      ctx.strokeStyle = ed.color || pal.red;
      ctx.lineWidth = ed.width || 2.2;
      if (ed.dash) ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
      ctx.restore();
    });

    // Ô vuông ký hiệu góc vuông 3D
    (scene.rightAngles || []).forEach(function (ra) {
      if (!verts[ra.v] || !verts[ra.u1] || !verts[ra.u2]) return;
      var V0 = verts[ra.v];
      var d1 = vScale(vNorm(vSub(verts[ra.u1], V0)), 0.28);
      var d2 = vScale(vNorm(vSub(verts[ra.u2], V0)), 0.28);
      var q1 = project(rotPoint(vAdd(V0, d1), yaw, pitch));
      var q2 = project(rotPoint(vAdd(vAdd(V0, d1), d2), yaw, pitch));
      var q3 = project(rotPoint(vAdd(V0, d2), yaw, pitch));
      ctx.save(); ctx.strokeStyle = pal.red; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.lineTo(q3[0], q3[1]); ctx.stroke();
      ctx.restore();
    });

    // Cung tròn tô màu ký hiệu góc 3D
    (scene.arcs || []).forEach(function (ar) {
      if (!verts[ar.v] || !verts[ar.u1] || !verts[ar.u2]) return;
      var V0 = verts[ar.v];
      var d1 = vNorm(vSub(verts[ar.u1], V0));
      var d2 = vNorm(vSub(verts[ar.u2], V0));
      var rad = 0.45;
      ctx.save();
      ctx.beginPath();
      var pv = pVerts[ar.v];
      ctx.moveTo(pv[0], pv[1]);
      for (var t = 0; t <= 12; t++) {
        var dir = vNorm(lerp3(d1, d2, t / 12));
        var qp = project(rotPoint(vAdd(V0, vScale(dir, rad)), yaw, pitch));
        ctx.lineTo(qp[0], qp[1]);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(217,119,6,0.28)';
      ctx.fill();
      ctx.strokeStyle = ar.color || pal.amber; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    });

    // Nhãn đỉnh tự động đẩy ra ngoài tâm khối để không bị nét cắt chữ
    var ctrP = project(rotPoint([cx3, cy3, cz3], yaw, pitch));
    ctx.font = 'bold 12px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    keys.forEach(function (k) {
      var pp = pVerts[k];
      var dx = pp[0] - ctrP[0], dy = pp[1] - ctrP[1];
      var len = Math.hypot(dx, dy) || 1;
      var lx = pp[0] + (dx / len) * 14;
      var ly = pp[1] + (dy / len) * 14;
      ctx.fillStyle = pal.brand;
      ctx.beginPath(); ctx.arc(pp[0], pp[1], 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.chipBg;
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.text;
      ctx.fillText(k, lx, ly);
    });
  }

  function render3D(callbacks) {
    if (callbacks) cb3 = callbacks;
    var g = GUIDES_3D.find(function (x) { return x.id === s3.guideId; }) || GUIDES_3D[0];
    return (
      '<div class="card stack-sm">' +
        '<select id="l3-guide" class="select">' +
          GUIDES_3D.map(function (it) {
            return '<option value="' + it.id + '"' + (s3.guideId === it.id ? ' selected' : '') + '>' + escapeHtml(it.title) + '</option>';
          }).join('') +
        '</select>' +
        '<div class="row-wrap">' +
          '<button type="button" class="btn ' + (s3.proj === 'cabinet' ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="l3-proj">' + (s3.proj === 'cabinet' ? 'Phép chiếu xiên SGK' : 'Phối cảnh 3D') + '</button>' +
          '<button type="button" class="btn ' + (s3.glass ? 'btn-secondary' : 'btn-subtle') + ' btn-sm" id="l3-glass">' + (s3.glass ? 'Kính mờ' : 'Khung dây') + '</button>' +
          '<button type="button" class="btn btn-subtle btn-sm" id="l3-reset">Góc nhìn SGK</button>' +
          '<button type="button" class="btn btn-subtle btn-sm" id="l3-png">Tải PNG</button>' +
          '<button type="button" class="btn btn-subtle btn-sm" id="l3-toscr">Đẩy sang nháp</button>' +
        '</div>' +
        '<div class="canvas-wrap">' +
          '<canvas id="l3-canvas" class="lab-canvas" style="height:305px;"></canvas>' +
        '</div>' +
        '<div class="row-between" style="flex-wrap:wrap; gap:6px;">' +
          '<div class="row" style="gap:4px;">' +
            '<button type="button" class="btn btn-subtle btn-sm" id="l3-first">|&lt;</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="l3-prev">Lùi</button>' +
            '<span class="badge badge-brand tabular-nums">Bước ' + s3.step + '/' + g.steps.length + '</span>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="l3-next">Tiếp</button>' +
            '<button type="button" class="btn ' + (s3.playing ? 'btn-danger' : 'btn-primary') + ' btn-sm" id="l3-play">' + (s3.playing ? 'Dừng' : 'Tự chạy') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="solution-box text-xs stack-xs">' +
          g.steps.slice(0, s3.step).map(function (st, i) {
            return '<div><strong>Bước ' + (i + 1) + ':</strong> ' + st + '</div>';
          }).join('') +
        '</div>' +
        '<div class="calc-grid">' +
          '<label class="text-xs">a = <span id="l3-a-v" class="tabular-nums">' + fmt(s3.paramA, 1) + '</span><input type="range" id="l3-pa" min="1.2" max="3" step="0.1" value="' + s3.paramA + '"></label>' +
          '<label class="text-xs">h = <span id="l3-h-v" class="tabular-nums">' + fmt(s3.paramH, 1) + '</span><input type="range" id="l3-ph" min="1.2" max="3.4" step="0.1" value="' + s3.paramH + '"></label>' +
          '<label class="text-xs">k (M/SA) = <span id="l3-m-v" class="tabular-nums">' + fmt(s3.paramM, 2) + '</span><input type="range" id="l3-pm" min="0.2" max="0.85" step="0.05" value="' + s3.paramM + '"></label>' +
        '</div>' +
      '</div>'
    );
  }

  function draw3D(cv) {
    var target = cv || (typeof document !== 'undefined' ? document.getElementById('l3-canvas') : null);
    if (!target) return;
    renderScene3D(target, s3.customScene || buildGuideScene());
  }

  function stop3DPlay() {
    if (s3.playTimer) { clearInterval(s3.playTimer); s3.playTimer = null; }
    s3.playing = false;
  }

  function bind3D(root, onReRender) {
    var cv = root.querySelector('#l3-canvas');
    var gSel = root.querySelector('#l3-guide');
    if (gSel) gSel.addEventListener('change', function () {
      stop3DPlay(); s3.customScene = null; s3.guideId = gSel.value; s3.step = 3; if (onReRender) onReRender();
    });
    var pBtn = root.querySelector('#l3-proj');
    if (pBtn) pBtn.addEventListener('click', function () { s3.proj = s3.proj === 'cabinet' ? 'perspective' : 'cabinet'; if (onReRender) onReRender(); });
    var glBtn = root.querySelector('#l3-glass');
    if (glBtn) glBtn.addEventListener('click', function () { s3.glass = !s3.glass; if (onReRender) onReRender(); });
    var rst = root.querySelector('#l3-reset');
    if (rst) rst.addEventListener('click', function () { s3.yaw = -0.58; s3.pitch = 0.36; s3.zoom = 1; draw3D(); });
    var png = root.querySelector('#l3-png');
    if (png && cv) png.addEventListener('click', function () { downloadPng(cv, 'toan11-hinh-3d.png'); });
    var scr = root.querySelector('#l3-toscr');
    if (scr && cv && cb3.onSendToScratchpad) scr.addEventListener('click', function () { cb3.onSendToScratchpad(cv.toDataURL('image/png'), 'Hình 3D'); });

    var g = GUIDES_3D.find(function (x) { return x.id === s3.guideId; }) || GUIDES_3D[0];
    var fB = root.querySelector('#l3-first'), pvB = root.querySelector('#l3-prev'), nxB = root.querySelector('#l3-next'), plB = root.querySelector('#l3-play');
    if (fB) fB.addEventListener('click', function () { stop3DPlay(); s3.step = 1; if (onReRender) onReRender(); });
    if (pvB) pvB.addEventListener('click', function () { stop3DPlay(); s3.step = Math.max(1, s3.step - 1); if (onReRender) onReRender(); });
    if (nxB) nxB.addEventListener('click', function () { stop3DPlay(); s3.step = Math.min(g.steps.length, s3.step + 1); if (onReRender) onReRender(); });
    if (plB) plB.addEventListener('click', function () {
      if (s3.playing) { stop3DPlay(); if (onReRender) onReRender(); return; }
      s3.playing = true; s3.step = 1;
      s3.playTimer = setInterval(function () {
        if (s3.step >= g.steps.length) { stop3DPlay(); if (onReRender) onReRender(); return; }
        s3.step++;
        if (onReRender) onReRender();
      }, 1400);
      if (onReRender) onReRender();
    });

    [['l3-pa', 'paramA', 'l3-a-v'], ['l3-ph', 'paramH', 'l3-h-v'], ['l3-pm', 'paramM', 'l3-m-v']].forEach(function (it) {
      var el = root.querySelector('#' + it[0]);
      if (el) el.addEventListener('input', function () {
        s3[it[1]] = Number(el.value);
        var lb = document.getElementById(it[2]); if (lb) lb.textContent = fmt(s3[it[1]], 2);
        draw3D();
      });
    });

    if (cv) attachOrbitControls(cv, s3, function () { draw3D(cv); });
    draw3D(cv);
  }

  function attachOrbitControls(cv, cam, onDraw) {
    var drag = false, lx = 0, ly = 0, pinchDist = 0;
    cv.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      cam.yaw += (e.clientX - lx) * 0.012;
      cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + (e.clientY - ly) * 0.012));
      lx = e.clientX; ly = e.clientY;
      onDraw();
    });
    cv.addEventListener('pointerup', function () { drag = false; });
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      cam.zoom = Math.max(0.55, Math.min(2.2, (cam.zoom || 1) * (e.deltaY < 0 ? 1.1 : 0.9)));
      onDraw();
    }, { passive: false });
    cv.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2) {
        e.preventDefault();
        var dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (pinchDist > 0) {
          cam.zoom = Math.max(0.55, Math.min(2.2, (cam.zoom || 1) * (dist / pinchDist)));
          onDraw();
        }
        pinchDist = dist;
      }
    }, { passive: false });
    cv.addEventListener('touchend', function () { pinchDist = 0; });
  }

  global.MATH11_LABS = {
    GUIDES_3D: GUIDES_3D,
    render2D: render2D,
    bind2D: bind2D,
    draw2D: draw2D,
    openFunction: openFunction,
    render3D: render3D,
    bind3D: bind3D,
    draw3D: draw3D,
    renderScene3D: renderScene3D,
    attachOrbitControls: attachOrbitControls,
    setGuide3D: function (id, step) { s3.guideId = id; s3.step = step || 3; s3.customScene = null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

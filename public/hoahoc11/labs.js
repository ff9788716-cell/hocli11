/*
 * Hóa Học 11 · Kết nối tri thức (IUPAC) — 4 Phòng Thí Nghiệm Canvas High-DPI 60fps
 * (1) titration: Chuẩn độ NaOH -> HCl + phenolphthalein + đường cong pH
 * (2) lechatelier: Cân bằng 2NO2 (nâu đỏ) <=> N2O4 (không màu) theo t° & áp suất
 * (3) testtube: Ống nghiệm nhận biết thuốc thử (Tollens, Cu(OH)2, Iodoform, Br2, BaCl2)
 * (4) molecule: Mô hình không gian phân tử 3D xoay chạm (CH4, NH3, C2H4, C2H2, C6H6, HCHO)
 * Xuất ra global.CHEM11_LABS.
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
      brand: d ? '#2dd4bf' : '#0f766e',
      red: d ? '#fb7185' : '#e11d48',
      amber: d ? '#fbbf24' : '#d97706'
    };
  }

  function setupCanvas(cv, cssH) {
    var rect = cv.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || 320));
    var h = cssH || 285;
    var dpr = Math.min(3, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  var TESTS = {
    tollens: { label: 'Tollens + CH₃CHO', color: '#e2e8f0', effect: 'silver', eq: 'CH₃CHO + 2[Ag(NH₃)₂]OH → CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O', note: 'Lớp bạc (Ag) sáng bóng bám thành ống nghiệm.' },
    cuoh2: { label: 'Cu(OH)₂/OH⁻ + RCHO (t°)', color: '#c2410c', effect: 'ppt', eq: 'CH₃CHO + 2Cu(OH)₂ + NaOH → CH₃COONa + Cu₂O↓ + 3H₂O', note: 'Kết tủa đỏ gạch Cu₂O.' },
    iodoform: { label: 'I₂/NaOH + Acetone', color: '#facc15', effect: 'ppt', eq: 'CH₃COCH₃ + 3I₂ + 4NaOH → CHI₃↓ + CH₃COONa + 3NaI + 3H₂O', note: 'Kết tủa vàng CHI₃ (mùi sát trùng).' },
    phenol: { label: 'Br₂ + Phenol', color: '#f8fafc', effect: 'ppt', eq: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr', note: 'Nước Br₂ mất màu, xuất hiện kết tủa trắng.' },
    alkene: { label: 'Br₂ + Ethylene', color: '#e0f2fe', effect: 'fade', eq: 'CH₂=CH₂ + Br₂ → CH₂Br−CH₂Br', note: 'Màu nâu đỏ nước Br₂ nhạt dần đến mất màu.' },
    ba: { label: 'BaCl₂ + Na₂SO₄', color: '#f8fafc', effect: 'ppt', eq: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl', note: 'Kết tủa trắng BaSO₄ không tan trong acid.' }
  };

  var MOLS = {
    CH4: { label: 'CH₄ (109,5° · sp³)', atoms: [['C', 0, 0, 0], ['H', 1, 1, 1], ['H', -1, -1, 1], ['H', -1, 1, -1], ['H', 1, -1, -1]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
    NH3: { label: 'NH₃ (107° · Chóp tam giác)', atoms: [['N', 0, -0.3, 0], ['H', 0.95, 0.45, 0], ['H', -0.47, 0.45, 0.82], ['H', -0.47, 0.45, -0.82]], bonds: [[0, 1], [0, 2], [0, 3]] },
    C2H4: { label: 'C₂H₄ (120° · sp²)', atoms: [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.2, 0.85, 0], ['H', -1.2, -0.85, 0], ['H', 1.2, 0.85, 0], ['H', 1.2, -0.85, 0]], bonds: [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]] },
    C2H2: { label: 'C₂H₂ (180° · sp)', atoms: [['C', -0.5, 0, 0], ['C', 0.5, 0, 0], ['H', -1.35, 0, 0], ['H', 1.35, 0, 0]], bonds: [[0, 1, 3], [0, 2], [1, 3]] },
    HCHO: { label: 'HCHO (120° · Tam giác phẳng)', atoms: [['C', 0, 0, 0], ['O', 0, -1.0, 0], ['H', -0.9, 0.6, 0], ['H', 0.9, 0.6, 0]], bonds: [[0, 1, 2], [0, 2], [0, 3]] },
    C6H6: {
      label: 'C₆H₆ (120° · Lục giác đều)',
      atoms: (function () {
        var a = [];
        for (var i = 0; i < 6; i++) {
          var ag = (i * Math.PI) / 3;
          a.push(['C', Math.cos(ag) * 0.9, Math.sin(ag) * 0.9, 0]);
        }
        for (var j = 0; j < 6; j++) {
          var ag2 = (j * Math.PI) / 3;
          a.push(['H', Math.cos(ag2) * 1.45, Math.sin(ag2) * 1.45, 0]);
        }
        return a;
      })(),
      bonds: [[0, 1, 2], [1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 0], [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]]
    }
  };

  var state = {
    mode: 'titration', // titration | lechatelier | testtube | molecule
    t: 0, running: true, rafId: null,
    // titration
    vNaOH: 12,
    // lechatelier
    tempC: 25, pressure: 1.0,
    // testtube
    testId: 'tollens',
    // molecule
    molId: 'CH4', rotX: 0.45, rotY: 0.6
  };
  var cb = {};

  function titrationPH(vMl) {
    // 20 mL HCl 0.1M + vMl NaOH 0.1M
    var nH = 0.002, nOH = (vMl / 1000) * 0.1, vTot = (20 + vMl) / 1000;
    if (Math.abs(nH - nOH) < 1e-6) return 7;
    if (nH > nOH) return -Math.log10((nH - nOH) / vTot);
    return 14 + Math.log10((nOH - nH) / vTot);
  }

  function stopAnim() {
    if (state.rafId && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  function renderHtml(callbacks) {
    if (callbacks) cb = callbacks;
    var tabs =
      '<div class="segmented segmented-4">' +
        '<button type="button" class="seg-btn ' + (state.mode === 'titration' ? 'is-active' : '') + '" data-hl-mode="titration">Chuẩn độ</button>' +
        '<button type="button" class="seg-btn ' + (state.mode === 'lechatelier' ? 'is-active' : '') + '" data-hl-mode="lechatelier">Le Chatelier</button>' +
        '<button type="button" class="seg-btn ' + (state.mode === 'testtube' ? 'is-active' : '') + '" data-hl-mode="testtube">Ống nghiệm</button>' +
        '<button type="button" class="seg-btn ' + (state.mode === 'molecule' ? 'is-active' : '') + '" data-hl-mode="molecule">Phân tử 3D</button>' +
      '</div>';

    var ctrl = '';
    if (state.mode === 'titration') {
      ctrl = '<label class="text-xs">V(NaOH 0,1 M) nhỏ vào 20 mL HCl 0,1 M: <strong id="hl-v-lbl">' + state.vNaOH + '</strong> mL<input type="range" id="hl-v" min="0" max="40" step="0.5" value="' + state.vNaOH + '"></label>';
    } else if (state.mode === 'lechatelier') {
      ctrl =
        '<div class="calc-grid-2">' +
          '<label class="text-xs">Nhiệt độ: <strong id="hl-t-lbl">' + state.tempC + '</strong>°C<input type="range" id="hl-t" min="0" max="80" step="5" value="' + state.tempC + '"></label>' +
          '<label class="text-xs">Áp suất: <strong id="hl-p-lbl">' + state.pressure.toFixed(1) + '</strong> atm<input type="range" id="hl-p" min="0.5" max="3" step="0.1" value="' + state.pressure + '"></label>' +
        '</div>';
    } else if (state.mode === 'testtube') {
      ctrl = '<div class="row-wrap">' + Object.keys(TESTS).map(function (k) {
        return '<button type="button" class="chip ' + (state.testId === k ? 'is-active' : '') + '" data-hl-test="' + k + '">' + TESTS[k].label + '</button>';
      }).join('') + '</div>';
    } else {
      ctrl = '<div class="row-wrap">' + Object.keys(MOLS).map(function (k) {
        return '<button type="button" class="chip ' + (state.molId === k ? 'is-active' : '') + '" data-hl-mol="' + k + '">' + k + '</button>';
      }).join('') + '</div><div class="text-xs text-muted">Kéo/vuốt trực tiếp trên hình để xoay phân tử 3D.</div>';
    }

    return '<div class="card stack-sm">' + tabs +
      '<div class="canvas-wrap"><canvas id="hl-canvas" style="width:100%; height:285px; display:block; touch-action:none;"></canvas></div>' +
      ctrl +
      '<div id="hl-readout" class="solution-box text-xs tabular-nums"></div>' +
      '<div class="row-wrap">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="hl-png">Tải PNG</button>' +
        '<button type="button" class="btn btn-subtle btn-sm" id="hl-toscr">Đẩy sang nháp</button>' +
      '</div></div>';
  }

  function draw(cvEl) {
    var cv = cvEl || (typeof document !== 'undefined' && document.getElementById('hl-canvas'));
    if (!cv) return;
    var s = setupCanvas(cv, 285), ctx = s.ctx, w = s.w, h = s.h, c = pal();
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);

    var ro = typeof document !== 'undefined' ? document.getElementById('hl-readout') : null;

    if (state.mode === 'titration') {
      var ph = titrationPH(state.vNaOH);
      // Left: Burette + Erlenmeyer flask
      var fx = Math.min(82, w * 0.25);
      ctx.strokeStyle = c.axis; ctx.lineWidth = 2;
      // Burette
      ctx.strokeRect(fx - 7, 16, 14, 96);
      ctx.fillStyle = 'rgba(56,189,248,0.45)';
      var bFill = Math.max(8, 86 * (1 - state.vNaOH / 40));
      ctx.fillRect(fx - 6, 16 + (96 - bFill), 12, bFill);
      // Drip
      var dropY = 116 + ((state.t * 90) % 70);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(fx, dropY, 2.5, 0, Math.PI * 2); ctx.fill();
      // Flask
      ctx.beginPath();
      ctx.moveTo(fx - 14, 155); ctx.lineTo(fx - 14, 185); ctx.lineTo(fx - 44, 250);
      ctx.lineTo(fx + 44, 250); ctx.lineTo(fx + 14, 185); ctx.lineTo(fx + 14, 155);
      ctx.stroke();
      // Liquid color (phenolphthalein turns pink above pH 8.2)
      var pinkA = ph >= 8.2 ? Math.min(0.85, 0.25 + (ph - 8.2) * 0.22) : 0.12;
      ctx.fillStyle = ph >= 8.2 ? 'rgba(236,72,153,' + pinkA.toFixed(2) + ')' : 'rgba(186,230,253,0.45)';
      ctx.beginPath(); ctx.moveTo(fx - 26, 212); ctx.lineTo(fx - 42, 248); ctx.lineTo(fx + 42, 248); ctx.lineTo(fx + 26, 212); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.text; ctx.font = 'bold 11px Be Vietnam Pro, sans-serif';
      ctx.fillText('pH = ' + ph.toFixed(2), fx - 28, 270);

      // Right: pH curve
      var gx = Math.max(145, w * 0.45), gy = 26, gw = w - gx - 16, gh = 215;
      ctx.strokeStyle = c.grid; ctx.lineWidth = 1;
      for (var p = 0; p <= 14; p += 2) {
        var yy = gy + gh - (p / 14) * gh;
        ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke();
      }
      ctx.strokeStyle = c.axis; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      ctx.strokeStyle = c.brand; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (var v = 0; v <= 40; v += 0.5) {
        var px = gx + (v / 40) * gw, py = gy + gh - (titrationPH(v) / 14) * gh;
        if (v === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Current marker
      var mx = gx + (state.vNaOH / 40) * gw, my = gy + gh - (ph / 14) * gh;
      ctx.fillStyle = c.red; ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.muted; ctx.font = '10px Be Vietnam Pro, sans-serif';
      ctx.fillText('V_NaOH (mL)', gx + gw - 62, gy + gh + 16);
      ctx.fillText('pH', gx + 4, gy + 10);
      ctx.fillText('14', gx - 16, gy + 4); ctx.fillText('7', gx - 10, gy + gh / 2 + 3);
      if (ro) ro.textContent = 'V(NaOH) = ' + state.vNaOH + ' mL · pH = ' + ph.toFixed(2).replace('.', ',') + ' · ' + (ph < 8.2 ? 'Không màu (acid/gần trung tính)' : 'Màu hồng (dư base, vượt điểm tương đương 20 mL)');
    } else if (state.mode === 'lechatelier') {
      // 2NO2 (brown, exothermic forward) <=> N2O4 (colorless)
      var brownFactor = Math.min(1, Math.max(0.08, (state.tempC / 80) * 0.72 + (1 / state.pressure) * 0.28));
      var cylW = Math.min(200, w - 70), cx = (w - cylW) / 2;
      var pistonY = 38 + Math.min(95, (state.pressure - 0.5) * 34);
      var botY = 248;
      // Gas fill
      ctx.fillStyle = 'rgba(180,83,9,' + (0.12 + brownFactor * 0.72).toFixed(2) + ')';
      ctx.fillRect(cx, pistonY, cylW, botY - pistonY);
      // Cylinder walls
      ctx.strokeStyle = c.axis; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(cx, 26); ctx.lineTo(cx, botY); ctx.lineTo(cx + cylW, botY); ctx.lineTo(cx + cylW, 26); ctx.stroke();
      // Piston
      ctx.fillStyle = '#64748b'; ctx.fillRect(cx + 2, pistonY - 12, cylW - 4, 12);
      ctx.fillRect(w / 2 - 4, 10, 8, pistonY - 22);
      // Animated NO2 molecules
      var count = Math.round(6 + brownFactor * 18);
      for (var i = 0; i < count; i++) {
        var x = cx + 10 + ((Math.sin(i * 12.7 + state.t * (1 + state.tempC / 40)) * 0.5 + 0.5) * (cylW - 20));
        var y = pistonY + 10 + ((Math.cos(i * 9.3 + state.t * (0.9 + state.tempC / 50)) * 0.5 + 0.5) * (botY - pistonY - 20));
        ctx.fillStyle = i % 3 === 0 ? '#f8fafc' : '#7c2d12';
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = c.text; ctx.font = 'bold 12px Be Vietnam Pro, sans-serif';
      ctx.fillText('2NO₂ (nâu đỏ) ⇌ N₂O₄ (không màu)', cx - 2, 268);
      if (ro) ro.textContent = 't° = ' + state.tempC + '°C · p = ' + state.pressure.toFixed(1).replace('.', ',') + ' atm · Màu hỗn hợp: ' + (brownFactor > 0.55 ? 'Nâu đỏ đậm (ưu tiên nghịch, tăng NO₂)' : brownFactor < 0.35 ? 'Nhạt màu (ưu tiên thuận, tăng N₂O₄)' : 'Trung bình (cân bằng)');
    } else if (state.mode === 'testtube') {
      var ti = TESTS[state.testId] || TESTS.tollens;
      var tx = w / 2, ty = 42, tw = 58, th = 190;
      ctx.strokeStyle = c.axis; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx - tw / 2, ty); ctx.lineTo(tx - tw / 2, ty + th - 28);
      ctx.arc(tx, ty + th - 28, tw / 2, Math.PI, 0, true);
      ctx.lineTo(tx + tw / 2, ty); ctx.stroke();

      var prog = (Math.sin(state.t * 1.2) * 0.5 + 0.5);
      // Liquid body
      var liqTop = ty + 68;
      if (ti.effect === 'silver') {
        var gr = ctx.createLinearGradient(tx - tw / 2, 0, tx + tw / 2, 0);
        gr.addColorStop(0, '#94a3b8'); gr.addColorStop(0.5, '#f8fafc'); gr.addColorStop(1, '#64748b');
        ctx.fillStyle = gr;
      } else if (ti.effect === 'fade') {
        ctx.fillStyle = 'rgba(217,119,6,' + (0.75 * (1 - prog)).toFixed(2) + ')';
      } else {
        ctx.fillStyle = 'rgba(186,230,253,0.45)';
      }
      ctx.beginPath();
      ctx.moveTo(tx - tw / 2 + 2, liqTop); ctx.lineTo(tx - tw / 2 + 2, ty + th - 28);
      ctx.arc(tx, ty + th - 28, tw / 2 - 2, Math.PI, 0, true);
      ctx.lineTo(tx + tw / 2 - 2, liqTop); ctx.closePath(); ctx.fill();

      if (ti.effect === 'ppt') {
        ctx.fillStyle = ti.color;
        for (var j = 0; j < 26; j++) {
          var px2 = tx - 20 + ((j * 17) % 40);
          var py2 = ty + th - 14 - ((j * 11 + state.t * 15) % (28 + prog * 30));
          ctx.beginPath(); ctx.arc(px2, py2, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = c.text; ctx.font = 'bold 12px Be Vietnam Pro, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(ti.label, tx, 26); ctx.textAlign = 'left';
      if (ro) ro.innerHTML = '<strong>' + ti.note + '</strong><br>' + ti.eq;
    } else {
      var mol = MOLS[state.molId] || MOLS.CH4;
      var cx3 = w / 2, cy3 = h / 2, scale = 68;
      var sx = Math.sin(state.rotX), cax = Math.cos(state.rotX);
      var sy = Math.sin(state.rotY), cay = Math.cos(state.rotY);
      var proj = mol.atoms.map(function (a, i) {
        var x = a[1], y = a[2], z = a[3];
        var x1 = x * cay - z * sy, z1 = x * sy + z * cay;
        var y2 = y * cax - z1 * sx, z2 = y * sx + z1 * cax;
        var p = 4.2 / (4.2 - z2 * 0.65);
        return { el: a[0], x: cx3 + x1 * scale * p, y: cy3 + y2 * scale * p, z: z2, i: i };
      });
      // Draw bonds
      mol.bonds.forEach(function (b) {
        var p1 = proj[b[0]], p2 = proj[b[1]], order = b[2] || 1;
        ctx.strokeStyle = c.axis; ctx.lineWidth = order > 1 ? 2 : 3;
        if (order === 1) {
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        } else {
          var dx = p2.x - p1.x, dy = p2.y - p1.y, ln = Math.hypot(dx, dy) || 1;
          var nx = -dy / ln, ny = dx / ln;
          var offs = order === 2 ? [-3.5, 3.5] : [-5, 0, 5];
          offs.forEach(function (o) {
            ctx.beginPath(); ctx.moveTo(p1.x + nx * o, p1.y + ny * o); ctx.lineTo(p2.x + nx * o, p2.y + ny * o); ctx.stroke();
          });
        }
      });
      // Painter's sort atoms
      var sorted = proj.slice().sort(function (a, b) { return a.z - b.z; });
      var colMap = { C: '#334155', H: '#e2e8f0', N: '#2563eb', O: '#e11d48' };
      sorted.forEach(function (a) {
        var rad = a.el === 'H' ? 11 : 17;
        ctx.fillStyle = colMap[a.el] || '#64748b';
        ctx.beginPath(); ctx.arc(a.x, a.y, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = isDark() ? '#94a3b8' : '#0f172a'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = a.el === 'H' ? '#0f172a' : '#ffffff';
        ctx.font = 'bold 11px Be Vietnam Pro, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(a.el, a.x, a.y);
      });
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      if (ro) ro.textContent = mol.label + ' — Kéo/vuốt để xoay góc nhìn 3D.';
    }
  }

  function bind(root, onRerender) {
    stopAnim();
    root.querySelectorAll('[data-hl-mode]').forEach(function (b) {
      b.addEventListener('click', function () { state.mode = b.getAttribute('data-hl-mode'); if (onRerender) onRerender(); });
    });
    root.querySelectorAll('[data-hl-test]').forEach(function (b) {
      b.addEventListener('click', function () { state.testId = b.getAttribute('data-hl-test'); if (onRerender) onRerender(); });
    });
    root.querySelectorAll('[data-hl-mol]').forEach(function (b) {
      b.addEventListener('click', function () { state.molId = b.getAttribute('data-hl-mol'); if (onRerender) onRerender(); });
    });
    [['hl-v', 'vNaOH', 'hl-v-lbl', 1], ['hl-t', 'tempC', 'hl-t-lbl', 0], ['hl-p', 'pressure', 'hl-p-lbl', 1]].forEach(function (it) {
      var el = root.querySelector('#' + it[0]);
      if (el) el.addEventListener('input', function () {
        state[it[1]] = Number(el.value);
        var lb = document.getElementById(it[2]); if (lb) lb.textContent = state[it[1]].toFixed(it[3]);
        draw();
      });
    });

    var cv = root.querySelector('#hl-canvas');
    if (cv) {
      var drag = null;
      cv.addEventListener('pointerdown', function (e) {
        if (state.mode !== 'molecule') return;
        drag = { x: e.clientX, y: e.clientY, rx: state.rotX, ry: state.rotY };
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drag) return;
        state.rotY = drag.ry + (e.clientX - drag.x) * 0.012;
        state.rotX = drag.rx + (e.clientY - drag.y) * 0.012;
        draw(cv);
      });
      var end = function () { drag = null; };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);
    }
    var png = root.querySelector('#hl-png');
    if (png && cv) png.addEventListener('click', function () {
      try { var a = document.createElement('a'); a.download = 'hoahoc11-thi-nghiem.png'; a.href = cv.toDataURL('image/png'); a.click(); } catch (e) {}
    });
    var scr = root.querySelector('#hl-toscr');
    if (scr && cv && cb.onSendToScratchpad) scr.addEventListener('click', function () { cb.onSendToScratchpad(cv.toDataURL('image/png'), 'Thí nghiệm Hóa Học'); });

    draw(cv);
    var last = 0;
    function loop(ts) {
      if (!document.getElementById('hl-canvas')) { stopAnim(); return; }
      if (!last || ts - last >= 20) {
        state.t += 0.02;
        draw();
        last = ts;
      }
      state.rafId = requestAnimationFrame(loop);
    }
    if (typeof requestAnimationFrame !== 'undefined') state.rafId = requestAnimationFrame(loop);
  }

  global.CHEM11_LABS = {
    TESTS: TESTS,
    MOLS: MOLS,
    titrationPH: titrationPH,
    renderHtml: renderHtml,
    bind: bind,
    draw: draw,
    stopAnim: stopAnim,
    setMode: function (m) { state.mode = m; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

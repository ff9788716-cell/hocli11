/*
 * Portal Tổng Hợp Lớp 11 · Kết Nối Tri Thức (Static SPA)
 * - Tổng quan & thẻ tiến độ realtime 4 môn (Toán, Lí, Hóa, Anh)
 * - Trình lập lịch ôn thi tổ hợp (A00, A01, D07, D01, ALL4)
 * - Chế độ Thi thử liên hoàn tổ hợp + Bảng điểm tổng kết
 * - Pomodoro 25/5 & Sao lưu/Khôi phục JSON gộp 4 môn
 */
(function () {
  'use strict';

  var HUB = window.HUB11;
  var FONT_OPTS = [
    { px: 14, val: '0.875' },
    { px: 15, val: '0.9375' },
    { px: 16, val: '1' },
    { px: 17, val: '1.0625' },
    { px: 18, val: '1.125' },
    { px: 20, val: '1.25' },
    { px: 22, val: '1.375' }
  ];

  var state = {
    tab: 'overview', // overview | schedule | combo
    comboId: 'A00',
    doneCombo: readJson('hub11_global_combo_done', {}),
    // Thi thử liên hoàn
    examCombo: 'A00',
    examPreset: 'quick', // standard | quick
    examBreakMin: 1,
    comboSession: null,  // { stages: [{id, name, href, seconds, kind}], idx, remainingSec, running, scores: {} }
    comboTimerId: null,
    comboHistory: readJson('hub11_global_combo_exams', [])
  };

  function readJson(k, fb) {
    try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; }
  }
  function writeJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function icon(name, size) {
    var s = size || 18;
    var map = {
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'
    };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (map[name] || '') + '</svg>';
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('portal-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2600);
  }

  function fmtClock(sec) {
    if (sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function renderNav() {
    var items = [
      { id: 'overview', label: '4 Môn học', icon: 'grid' },
      { id: 'schedule', label: 'Lịch tổ hợp', icon: 'calendar' },
      { id: 'combo', label: 'Thi liên hoàn', icon: 'clock' }
    ];
    var ul = document.getElementById('portal-nav');
    if (!ul) return;
    ul.innerHTML = items.map(function (it) {
      return '<li><button type="button" class="bottom-nav-btn ' + (state.tab === it.id ? 'is-active' : '') + '" data-pt-tab="' + it.id + '">' +
        icon(it.icon, 20) + '<span>' + escapeHtml(it.label) + '</span></button></li>';
    }).join('');
    ul.querySelectorAll('[data-pt-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = b.getAttribute('data-pt-tab');
        renderNav();
        render();
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    });
  }

  function renderOverview() {
    var snaps = HUB.getAllSnapshots();
    var streak = HUB.getGlobalStreak();
    var targetDate = HUB.getTargetExamDate();
    var dLeft = HUB.daysUntil(targetDate);
    var totalDone = snaps.reduce(function (s, x) { return s + x.doneLessons; }, 0);
    var totalAll = snaps.reduce(function (s, x) { return s + x.totalLessons; }, 0);
    var totalPct = totalAll > 0 ? Math.round((totalDone / totalAll) * 100) : 0;
    var totalMistakes = snaps.reduce(function (s, x) { return s + x.mistakeCount; }, 0);

    return (
      '<div class="stack-md">' +
        '<section class="hero-card stack-sm">' +
          '<div class="row-between" style="flex-wrap:wrap;">' +
            '<div><h1 class="page-title">Hệ Sinh Thái Học Tập Lớp 11</h1>' +
            '<p class="text-sm text-muted" style="margin:4px 0 0;">Kết nối tri thức với cuộc sống · Đồng bộ 4 môn Offline.</p></div>' +
            '<span class="badge badge-brand tabular-nums">Chuỗi học: ' + (streak.count || 0) + ' ngày</span>' +
          '</div>' +
          '<div class="stat-grid">' +
            '<div class="stat-tile"><div class="stat-label">Tổng tiến độ</div><div class="stat-value tabular-nums">' + totalPct + '%</div></div>' +
            '<div class="stat-tile"><div class="stat-label">Đã hoàn thành</div><div class="stat-value tabular-nums">' + totalDone + '/' + totalAll + '</div></div>' +
            '<div class="stat-tile"><div class="stat-label">Giỏ câu sai</div><div class="stat-value tabular-nums">' + totalMistakes + ' câu</div></div>' +
          '</div>' +
          '<div class="row-between" style="flex-wrap:wrap; gap:8px;">' +
            '<label class="text-xs font-semibold text-muted" for="pt-exam-date">Ngày thi mục tiêu chung</label>' +
            '<div class="row" style="gap:6px;">' +
              '<input type="date" id="pt-exam-date" class="input" style="width:162px;" value="' + escapeHtml(targetDate) + '">' +
              (dLeft !== null ? '<span class="badge ' + (dLeft <= 7 ? 'badge-warn' : 'badge-success') + ' tabular-nums">' + (dLeft >= 0 ? 'Còn ' + dLeft + ' ngày' : 'Đã qua') + '</span>' : '<span class="badge">Chưa đặt</span>') +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="stack-sm">' +
          '<h2 class="section-title">4 Môn học Lớp 11</h2>' +
          '<div class="subjects-grid">' +
            snaps.map(function (s) {
              return (
                '<article class="subject-card">' +
                  '<div class="stack-xs">' +
                    '<div class="row" style="gap:10px;">' +
                      '<span class="subject-glyph" style="background:' + s.color + ';" aria-hidden="true">' + escapeHtml(s.glyph) + '</span>' +
                      '<div style="min-width:0; flex:1;">' +
                        '<strong style="font-size:1rem; display:block;">' + escapeHtml(s.name) + '</strong>' +
                        '<span class="text-xs text-muted">' + escapeHtml(s.book) + ' · ' + escapeHtml(s.chaptersLabel) + '</span>' +
                      '</div>' +
                    '</div>' +
                    '<div class="row-between text-xs"><span class="text-muted">Tiến độ bài học</span><strong class="tabular-nums">' + s.pct + '% (' + s.doneLessons + '/' + s.totalLessons + ')</strong></div>' +
                    '<div class="progress-track"><div class="progress-fill" style="width:' + s.pct + '%; background:' + s.color + ';"></div></div>' +
                    '<div class="subject-meta">' +
                      '<div><div class="text-xs text-muted">Điểm gần nhất</div><strong class="text-xs tabular-nums">' + (s.latestScore === null ? '—' : String(s.latestScore).replace('.', ',')) + '</strong></div>' +
                      '<div><div class="text-xs text-muted">Lượt thi</div><strong class="text-xs tabular-nums">' + s.examCount + '</strong></div>' +
                      '<div><div class="text-xs text-muted">Câu sai</div><strong class="text-xs tabular-nums" style="color:' + (s.mistakeCount > 0 ? 'var(--color-error)' : 'inherit') + ';">' + s.mistakeCount + '</strong></div>' +
                    '</div>' +
                  '</div>' +
                  '<a href="' + s.href + '" class="btn btn-primary btn-full"><span>Vào học ' + escapeHtml(s.name) + '</span>' + icon('arrow', 16) + '</a>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>' +

        HUB.renderPomodoroCard() +

        '<section class="card stack-sm">' +
          '<h2 class="section-title">Sao lưu &amp; Khôi phục gộp cả 4 môn</h2>' +
          '<p class="text-xs text-muted" style="margin:0;">Xuất toàn bộ tiến độ, điểm thi, giỏ câu sai và lịch học dưới 5 khóa <code>hub11_global_</code>, <code>math11_kntt_</code>, <code>phys11_kntt_</code>, <code>chem11_kntt_</code>, <code>eng11_gs_</code> ra 1 file JSON duy nhất.</p>' +
          '<div class="row-wrap">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="pt-export">' + icon('download', 15) + '<span>Xuất backup 4 môn (.json)</span></button>' +
            '<label class="btn btn-subtle btn-sm" style="cursor:pointer;">' + icon('upload', 15) + '<span>Nhập file backup</span><input type="file" id="pt-import" accept=".json,application/json" style="display:none;"></label>' +
          '</div>' +
        '</section>' +
      '</div>'
    );
  }

  function renderSchedule() {
    var targetDate = HUB.getTargetExamDate();
    var plan = HUB.buildComboSchedule(state.comboId, targetDate);
    return (
      '<div class="stack-md">' +
        '<div><h1 class="page-title">Lập lịch ôn thi tổ hợp</h1>' +
        '<p class="text-sm text-muted" style="margin:4px 0 0;">Tự động phân bổ xen kẽ các bài chưa hoàn thành theo tổ hợp mục tiêu.</p></div>' +
        '<div class="card stack-sm">' +
          '<label class="text-xs font-semibold text-muted">Chọn tổ hợp môn</label>' +
          '<select id="pt-combo-sel" class="select">' +
            HUB.COMBOS.map(function (c) {
              return '<option value="' + c.id + '"' + (state.comboId === c.id ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>';
            }).join('') +
          '</select>' +
          '<div class="row-between text-xs text-muted tabular-nums">' +
            '<span>Tổng mục còn lại: <strong>' + plan.totalItems + '</strong> bài</span>' +
            '<span>Chia trong <strong>' + plan.numDays + '</strong> ngày' + (targetDate ? ' (đến ' + targetDate + ')' : ' (mặc định 14 ngày)') + '</span>' +
          '</div>' +
        '</div>' +
        (plan.days.length === 0
          ? '<div class="card text-sm text-muted" style="text-align:center;">Em đã hoàn thành hết các bài trong tổ hợp này.</div>'
          : '<div class="stack-sm">' + plan.days.map(function (day) {
              return (
                '<div class="schedule-day stack-xs">' +
                  '<div class="row-between"><strong class="text-sm">Ngày ' + day.dayNumber + '</strong><span class="badge tabular-nums">' + day.dateIso + '</span></div>' +
                  day.items.map(function (it) {
                    var k = state.comboId + '_' + it.id;
                    var chk = !!state.doneCombo[k];
                    return (
                      '<label class="schedule-item" style="cursor:pointer;">' +
                        '<input type="checkbox" data-sc-chk="' + escapeHtml(k) + '"' + (chk ? ' checked' : '') + '>' +
                        '<span class="schedule-dot" style="background:' + it.color + ';"></span>' +
                        '<span style="flex:1;' + (chk ? ' text-decoration:line-through; opacity:0.6;' : '') + '"><strong>' + escapeHtml(it.subjectName) + ' · ' + escapeHtml(it.ch) + ':</strong> ' + escapeHtml(it.title) + '</span>' +
                      '</label>'
                    );
                  }).join('') +
                '</div>'
              );
            }).join('') + '</div>') +
      '</div>'
    );
  }

  function stopComboTimer() {
    if (state.comboTimerId) { clearInterval(state.comboTimerId); state.comboTimerId = null; }
  }

  function startComboExam() {
    var combo = HUB.COMBOS.find(function (c) { return c.id === state.examCombo; }) || HUB.COMBOS[0];
    var stages = [];
    combo.subjects.forEach(function (sid, i) {
      var sub = HUB.SUBJECTS.find(function (s) { return s.id === sid; });
      var mins = state.examPreset === 'quick' ? 15 : (sid === 'toan11' ? 90 : 50);
      stages.push({ kind: 'exam', id: sid, name: sub.name, examHref: sub.examHref, color: sub.color, seconds: mins * 60 });
      if (i < combo.subjects.length - 1) {
        stages.push({ kind: 'break', id: 'break_' + i, name: 'Nghỉ chuyển môn', seconds: state.examBreakMin * 60 });
      }
    });
    stopComboTimer();
    state.comboSession = { comboId: combo.id, comboLabel: combo.label, stages: stages, idx: 0, remainingSec: stages[0].seconds, running: true, done: false, scores: {} };
    state.comboTimerId = setInterval(function () {
      var cs = state.comboSession;
      if (!cs || !cs.running || cs.done) return;
      cs.remainingSec -= 1;
      var clk = document.getElementById('combo-clock-val');
      if (clk) clk.textContent = fmtClock(cs.remainingSec);
      if (cs.remainingSec <= 0) {
        if (cs.idx < cs.stages.length - 1) {
          cs.idx += 1;
          cs.remainingSec = cs.stages[cs.idx].seconds;
          showToast('Chuyển sang: ' + cs.stages[cs.idx].name);
          render();
        } else {
          cs.done = true;
          cs.running = false;
          stopComboTimer();
          showToast('Hoàn thành kỳ thi liên hoàn! Hãy nhập điểm tổng kết.');
          render();
        }
      }
    }, 1000);
    render();
  }

  function renderComboExam() {
    var cs = state.comboSession;
    if (!cs) {
      return (
        '<div class="stack-md">' +
          '<div><h1 class="page-title">Thi thử liên hoàn tổ hợp</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">Bấm giờ liên tiếp nhiều môn có thời gian nghỉ chuyển môn như kỳ thi thật.</p></div>' +
          '<div class="card stack-sm">' +
            '<label class="text-xs font-semibold text-muted">Tổ hợp thi</label>' +
            '<select id="ce-combo" class="select">' +
              HUB.COMBOS.map(function (c) {
                return '<option value="' + c.id + '"' + (state.examCombo === c.id ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>';
              }).join('') +
            '</select>' +
            '<div class="row-wrap">' +
              '<select id="ce-preset" class="select" style="flex:1; min-width:150px;">' +
                '<option value="standard"' + (state.examPreset === 'standard' ? ' selected' : '') + '>Chuẩn thi (Toán 90p · Môn khác 50p)</option>' +
                '<option value="quick"' + (state.examPreset === 'quick' ? ' selected' : '') + '>Chạy thử nhanh (15p/môn)</option>' +
              '</select>' +
              '<select id="ce-break" class="select" style="width:120px;">' +
                '<option value="5"' + (state.examBreakMin === 5 ? ' selected' : '') + '>Nghỉ 5p</option>' +
                '<option value="1"' + (state.examBreakMin === 1 ? ' selected' : '') + '>Nghỉ 1p</option>' +
              '</select>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-full" id="ce-start">Bắt đầu thi thử liên hoàn</button>' +
          '</div>' +
          (state.comboHistory.length
            ? '<div class="card stack-xs"><h2 class="section-title">Lịch sử thi tổ hợp gần đây</h2>' +
                state.comboHistory.slice(-5).reverse().map(function (h) {
                  return '<div class="row-between text-xs" style="padding:6px 0; border-top:1px dashed var(--border-subtle);">' +
                    '<span><strong>' + escapeHtml(h.comboId) + '</strong> · ' + escapeHtml(h.date) + '</span>' +
                    '<span class="badge badge-brand tabular-nums">Tổng: ' + String(h.total).replace('.', ',') + 'đ</span></div>';
                }).join('') + '</div>'
            : '') +
        '</div>'
      );
    }

    if (cs.done) {
      var examStages = cs.stages.filter(function (st) { return st.kind === 'exam'; });
      var totalScore = examStages.reduce(function (s, st) { return s + (Number(cs.scores[st.id]) || 0); }, 0);
      return (
        '<div class="stack-md">' +
          '<div class="card stack-sm">' +
            '<span class="badge badge-success" style="align-self:flex-start;">Hoàn tất tổ hợp ' + escapeHtml(cs.comboId) + '</span>' +
            '<h1 class="page-title">Bảng điểm tổng kết tổ hợp</h1>' +
            examStages.map(function (st) {
              return '<div class="row-between"><strong class="text-sm">' + escapeHtml(st.name) + '</strong>' +
                '<input type="number" step="0.25" min="0" max="10" class="input tabular-nums" style="width:90px;" data-cs-score="' + st.id + '" value="' + (cs.scores[st.id] == null ? '' : cs.scores[st.id]) + '" placeholder="0–10"></div>';
            }).join('') +
            '<div class="row-between" style="padding-top:6px; border-top:1px solid var(--border-subtle);">' +
              '<strong>Tổng điểm tổ hợp</strong><span class="badge badge-brand tabular-nums" style="font-size:0.95rem;" id="cs-total-lbl">' + String(Math.round(totalScore * 100) / 100).replace('.', ',') + 'đ</span>' +
            '</div>' +
            '<div class="row-wrap">' +
              '<button type="button" class="btn btn-primary btn-sm" id="cs-save-history">Lưu bảng điểm</button>' +
              '<button type="button" class="btn btn-subtle btn-sm" id="cs-exit">Kết thúc</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    var cur = cs.stages[cs.idx];
    return (
      '<div class="stack-md">' +
        '<div class="card stack-sm" style="text-align:center;">' +
          '<span class="badge ' + (cur.kind === 'exam' ? 'badge-brand' : 'badge-warn') + '" style="margin:0 auto;">' +
            escapeHtml(cs.comboId) + ' · Bước ' + (cs.idx + 1) + '/' + cs.stages.length +
          '</span>' +
          '<h1 class="page-title">' + escapeHtml(cur.name) + '</h1>' +
          '<div class="combo-clock tabular-nums" id="combo-clock-val">' + fmtClock(cs.remainingSec) + '</div>' +
          (cur.kind === 'exam'
            ? '<a href="' + cur.examHref + '" class="btn btn-primary btn-full" target="_blank" rel="noopener">Mở phòng thi ' + escapeHtml(cur.name) + ' (tab mới)</a>'
            : '<p class="text-sm text-muted" style="margin:0;">Hít thở sâu và chuẩn bị cho môn thi tiếp theo.</p>') +
          '<div class="row-wrap" style="justify-content:center; margin-top:4px;">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cs-toggle-run">' + (cs.running ? 'Tạm dừng' : 'Tiếp tục') + '</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="cs-next-stage">' + (cs.idx < cs.stages.length - 1 ? 'Chuyển môn kế tiếp' : 'Kết thúc & nhập điểm') + '</button>' +
            '<button type="button" class="btn btn-danger btn-sm" id="cs-exit">Hủy phiên</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function render() {
    var main = document.getElementById('portal-main');
    if (!main) return;
    main.innerHTML = state.tab === 'overview' ? renderOverview() : state.tab === 'schedule' ? renderSchedule() : renderComboExam();
    bindEvents(main);
  }

  function bindEvents(main) {
    if (state.tab === 'overview') {
      var dt = main.querySelector('#pt-exam-date');
      if (dt) dt.addEventListener('change', function () {
        HUB.setTargetExamDate(dt.value);
        showToast('Đã đồng bộ ngày thi mục tiêu chung cho cả 4 môn.');
        render();
      });
      HUB.bindPomodoro(main, showToast);
      var ex = main.querySelector('#pt-export');
      if (ex) ex.addEventListener('click', function () {
        var json = HUB.exportEcosystemJson();
        var blob = new Blob([json], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'lop11-backup-4mon-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Đã xuất file backup JSON cho cả 4 môn.');
      });
      var im = main.querySelector('#pt-import');
      if (im) im.addEventListener('change', function () {
        var file = im.files && im.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var res = HUB.importEcosystemJson(String(reader.result || ''));
          showToast(res.ok ? ('Đã khôi phục ' + res.count + ' mục dữ liệu.') : res.message);
          if (res.ok) render();
        };
        reader.readAsText(file);
      });
    } else if (state.tab === 'schedule') {
      var sel = main.querySelector('#pt-combo-sel');
      if (sel) sel.addEventListener('change', function () { state.comboId = sel.value; render(); });
      main.querySelectorAll('[data-sc-chk]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          state.doneCombo[chk.getAttribute('data-sc-chk')] = chk.checked;
          writeJson('hub11_global_combo_done', state.doneCombo);
          HUB.touchGlobalStreak();
          render();
        });
      });
    } else {
      var cSel = main.querySelector('#ce-combo');
      var pSel = main.querySelector('#ce-preset');
      var bSel = main.querySelector('#ce-break');
      if (cSel) cSel.addEventListener('change', function () { state.examCombo = cSel.value; });
      if (pSel) pSel.addEventListener('change', function () { state.examPreset = pSel.value; });
      if (bSel) bSel.addEventListener('change', function () { state.examBreakMin = Number(bSel.value); });
      var stBtn = main.querySelector('#ce-start');
      if (stBtn) stBtn.addEventListener('click', startComboExam);
      var tgBtn = main.querySelector('#cs-toggle-run');
      if (tgBtn && state.comboSession) tgBtn.addEventListener('click', function () { state.comboSession.running = !state.comboSession.running; render(); });
      var nxBtn = main.querySelector('#cs-next-stage');
      if (nxBtn && state.comboSession) nxBtn.addEventListener('click', function () {
        if (state.comboSession.idx < state.comboSession.stages.length - 1) {
          state.comboSession.idx += 1;
          state.comboSession.remainingSec = state.comboSession.stages[state.comboSession.idx].seconds;
        } else {
          state.comboSession.done = true;
          state.comboSession.running = false;
          stopComboTimer();
        }
        render();
      });
      var exBtn = main.querySelector('#cs-exit');
      if (exBtn) exBtn.addEventListener('click', function () { stopComboTimer(); state.comboSession = null; render(); });
      main.querySelectorAll('[data-cs-score]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          state.comboSession.scores[inp.getAttribute('data-cs-score')] = inp.value;
          var tot = state.comboSession.stages.filter(function (s) { return s.kind === 'exam'; })
            .reduce(function (sum, s) { return sum + (Number(state.comboSession.scores[s.id]) || 0); }, 0);
          var lbl = document.getElementById('cs-total-lbl');
          if (lbl) lbl.textContent = String(Math.round(tot * 100) / 100).replace('.', ',') + 'đ';
        });
      });
      var svBtn = main.querySelector('#cs-save-history');
      if (svBtn && state.comboSession) svBtn.addEventListener('click', function () {
        var tot = state.comboSession.stages.filter(function (s) { return s.kind === 'exam'; })
          .reduce(function (sum, s) { return sum + (Number(state.comboSession.scores[s.id]) || 0); }, 0);
        state.comboHistory.push({ comboId: state.comboSession.comboId, date: new Date().toISOString().slice(0, 10), total: Math.round(tot * 100) / 100 });
        writeJson('hub11_global_combo_exams', state.comboHistory);
        HUB.touchGlobalStreak();
        stopComboTimer();
        state.comboSession = null;
        showToast('Đã lưu bảng điểm thi tổ hợp.');
        render();
      });
    }
  }

  function initHeader() {
    var fBtn = document.getElementById('btn-font-menu');
    var fPop = document.getElementById('font-popover');
    var fGrid = document.getElementById('font-grid');
    var fLbl = document.getElementById('font-current-label');
    function drawFonts() {
      var cur = HUB.getFontScale();
      var match = FONT_OPTS.find(function (o) { return o.val === cur; }) || FONT_OPTS[2];
      if (fLbl) fLbl.textContent = match.px + 'px';
      if (fGrid) {
        fGrid.innerHTML = FONT_OPTS.map(function (o) {
          return '<button type="button" class="font-chip ' + (o.val === cur ? 'is-active' : '') + '" data-fs="' + o.val + '">' + o.px + 'px</button>';
        }).join('');
        fGrid.querySelectorAll('[data-fs]').forEach(function (b) {
          b.addEventListener('click', function () { HUB.setFontScale(b.getAttribute('data-fs')); drawFonts(); });
        });
      }
    }
    drawFonts();
    if (fBtn && fPop) {
      fBtn.addEventListener('click', function () {
        var open = fPop.classList.toggle('hidden') === false;
        fBtn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', function (e) {
        if (!fBtn.contains(e.target) && !fPop.contains(e.target)) fPop.classList.add('hidden');
      });
    }
    var thBtn = document.getElementById('btn-theme-toggle');
    if (thBtn) thBtn.addEventListener('click', function () { HUB.toggleTheme(); });
  }

  initHeader();
  renderNav();
  render();
})();

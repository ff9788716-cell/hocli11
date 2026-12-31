/*
 * Vật Lí 11 · Kết nối tri thức — Static Vanilla SPA (6 tab đồng bộ Toán 11 & Portal Hub)
 * Prefix lưu trữ độc lập: phys11_kntt_
 */
(function (global) {
  'use strict';

  var PFX = 'phys11_kntt_';
  var FONT_OPTS = [
    { px: 14, v: '0.875' }, { px: 15, v: '0.9375' }, { px: 16, v: '1' },
    { px: 17, v: '1.0625' }, { px: 18, v: '1.125' }, { px: 20, v: '1.25' }, { px: 22, v: '1.375' }
  ];

  function readJson(k, fb) {
    try { var r = localStorage.getItem(PFX + k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; }
  }
  function writeJson(k, v) {
    try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtVi(v, dp) {
    if (!isFinite(v)) return '—';
    var m = Math.pow(10, dp == null ? 2 : dp);
    return String(Math.round(v * m) / m).replace('.', ',');
  }
  function renderRich(s) {
    var safe = esc(s);
    var parts = safe.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
    return parts.map(function (p) {
      if ((p.startsWith('$$') && p.endsWith('$$')) || (p.startsWith('$') && p.endsWith('$'))) return p;
      return p.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    }).join('');
  }
  function renderMath(el) {
    if (el && global.renderMathInElement) {
      try {
        global.renderMathInElement(el, {
          delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
          throwOnError: false, strict: false
        });
      } catch (e) {}
    }
  }
  function icon(name, size) {
    var s = size || 18;
    var map = {
      home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
      book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      pen: '<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
      exam: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
      formula: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/>',
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
      image: '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
      warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
      trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>'
    };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (map[name] || '') + '</svg>';
  }

  var state = {
    tab: 'home', subView: null,
    learnSub: 'lessons', learnCh: 'all', learnQ: '', openLesson: 'p_c1-b01',
    pMode: 'chunk', pCh: 'all', pType: 'all', pGenCh: 'adaptive', pChunk: 0,
    pList: [], pAns: {}, pChk: {}, pHint: {},
    fcMode: 'cards', fcCh: 'all', fcIdx: 0, fcFlip: false, fcQueue: [], fcDynQ: null, fcDynAns: null, fcDynRes: null,
    fmCh: 'all', fmQ: '', fmStarOnly: false,
    examPreset: 'E', examSession: null, examTimer: null,
    diagIdx: 0, diagAns: {}, diagDone: false,
    sprintDone: readJson('sprint_done', {}),
    doneLessons: readJson('done_lessons', {}),
    attempts: readJson('attempts', {}),
    mistakes: readJson('mistakes', {}),
    mistakeSnaps: readJson('mistake_snaps', {}),
    fcStatus: readJson('fc_status', {}),
    fmStars: readJson('formula_stars', {}),
    examHistory: readJson('exam_history', []),
    streak: readJson('streak', { count: 0, lastDate: '' }),
    examDate: readJson('exam_date', ''),
    // Scratchpad
    scratchStrokes: {}, scratchBg: {}, scratchColor: '#2563eb', scratchErasing: false,
    // Study Guide Pro (IndexedDB)
    sgPages: readJson('sg_pages', []), sgZoom: 100, sgRot: 0, sgKey: readJson('sg_key', ''), sgAns: {}
  };

  function getChapters() { return global.PHYS11_DATA || []; }
  function getFormulas() { return global.PHYS11_FORMULAS || []; }
  function getExams() { return global.PHYS11_EXAMS || []; }
  function getAllLessons() {
    var out = [];
    getChapters().forEach(function (c) { c.lessons.forEach(function (l) { out.push(Object.assign({ chapterId: c.id, chapterNumber: c.number }, l)); }); });
    return out;
  }
  function getAllQs() {
    var out = [];
    getChapters().forEach(function (c) { c.questions.forEach(function (q) { out.push(Object.assign({ chapterId: c.id, chapterNumber: c.number }, q)); }); });
    return out;
  }
  function getAllFc() {
    var out = [];
    getChapters().forEach(function (c) { c.flashcards.forEach(function (f) { out.push(Object.assign({ chapterId: c.id, chapterNumber: c.number }, f)); }); });
    return out;
  }
  function getMistakePool() {
    var out = getAllQs();
    getExams().forEach(function (e) { e.questions.forEach(function (q) { out.push(q); }); });
    var seen = {}; out.forEach(function (q) { seen[q.id] = 1; });
    Object.keys(state.mistakeSnaps).forEach(function (id) { if (!seen[id]) out.push(state.mistakeSnaps[id]); });
    return out;
  }

  var toastT = null;
  function showToast(msg) {
    var el = document.getElementById('app-toast'); if (!el) return;
    el.textContent = msg; el.classList.remove('hidden');
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.add('hidden'); }, 2600);
  }
  function touchStreak() {
    var today = new Date().toISOString().slice(0, 10);
    if (state.streak.lastDate === today) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    state.streak.count = state.streak.lastDate === y.toISOString().slice(0, 10) ? (state.streak.count || 0) + 1 : 1;
    state.streak.lastDate = today;
    writeJson('streak', state.streak);
    if (global.HUB11) global.HUB11.touchGlobalStreak();
  }
  function recordAttempt(q, ok) {
    if (!q || !q.id) return;
    touchStreak();
    if (!q.isGenerated) {
      var cur = state.attempts[q.id] || { correct: 0, total: 0, chapterId: q.chapterId };
      cur.total++; if (ok) cur.correct++;
      state.attempts[q.id] = cur; writeJson('attempts', state.attempts);
    } else {
      var gs = readJson('gen_stats', {});
      var c = gs[q.chapterId] || { ok: 0, total: 0 };
      c.total++; if (ok) c.ok++;
      gs[q.chapterId] = c; writeJson('gen_stats', gs);
    }
    if (ok) {
      if (state.mistakes[q.id]) {
        state.mistakes[q.id].consecutiveCorrect = (state.mistakes[q.id].consecutiveCorrect || 0) + 1;
        if (state.mistakes[q.id].consecutiveCorrect >= 2) {
          delete state.mistakes[q.id]; delete state.mistakeSnaps[q.id];
          writeJson('mistake_snaps', state.mistakeSnaps);
          showToast('Đã trả lời đúng 2 lần liên tiếp — xóa khỏi Giỏ câu sai!');
        }
        writeJson('mistakes', state.mistakes);
      }
    } else {
      if (q.isGenerated) { state.mistakeSnaps[q.id] = q; writeJson('mistake_snaps', state.mistakeSnaps); }
      var m = state.mistakes[q.id] || { count: 0, consecutiveCorrect: 0 };
      m.count++; m.consecutiveCorrect = 0;
      state.mistakes[q.id] = m; writeJson('mistakes', state.mistakes);
    }
  }
  function getAdaptiveStats() {
    var out = readJson('gen_stats', {});
    Object.keys(state.attempts).forEach(function (id) {
      var a = state.attempts[id]; if (!a || !a.chapterId) return;
      var c = out[a.chapterId] || { ok: 0, total: 0 };
      c.ok += Math.min(a.correct, a.total); c.total += a.total;
      out[a.chapterId] = c;
    });
    return out;
  }
  function chapterPct(chId) {
    var ch = getChapters().find(function (c) { return c.id === chId; });
    if (!ch) return 0;
    var doneL = ch.lessons.filter(function (l) { return !!state.doneLessons[l.id]; }).length;
    return ch.lessons.length ? Math.round((doneL / ch.lessons.length) * 100) : 0;
  }
  function scoreTF(stmts, ansObj) {
    var m = 0;
    stmts.forEach(function (s) { if (ansObj && ansObj[s.label] === s.answer) m++; });
    return { matched: m, points: m === 4 ? 1 : m === 3 ? 0.5 : m === 2 ? 0.25 : m === 1 ? 0.1 : 0 };
  }
  function checkSA(raw, expected, tol) {
    var s = String(raw == null ? '' : raw).trim().replace(/,/g, '.');
    if (!s) return { invalid: true, message: 'Hãy nhập đáp số trước khi kiểm tra.' };
    var v = parseFloat(s);
    if (!isFinite(v)) return { invalid: true, message: 'Đáp số phải là số hợp lệ.' };
    var ok = Math.abs(v - expected) <= (tol || Math.max(0.01, Math.abs(expected) * 0.01));
    return { ok: ok, message: ok ? '' : 'Đáp án đúng: ' + String(expected).replace('.', ',') };
  }
  function fmtClock(sec) {
    if (sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function daysUntil(ds) {
    if (!ds || !/^\d{4}-\d{2}-\d{2}$/.test(ds)) return null;
    var now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var p = ds.split('-').map(Number);
    return Math.round((new Date(p[0], p[1] - 1, p[2]).getTime() - t0) / 86400000);
  }

  /* ---------- Navigation & Shell ---------- */
  var NAV = [
    { id: 'home', label: 'Trang chủ', icon: 'home' },
    { id: 'learn', label: 'Học', icon: 'book' },
    { id: 'practice', label: 'Luyện', icon: 'pen' },
    { id: 'exam', label: 'Thi', icon: 'exam' },
    { id: 'formulas', label: 'Sổ CT', icon: 'formula' },
    { id: 'profile', label: 'Tôi', icon: 'user' }
  ];
  function renderNav() {
    var d = document.getElementById('desktop-nav'), m = document.getElementById('bottom-nav-list');
    if (d) d.innerHTML = NAV.map(function (it) { return '<button type="button" class="desktop-nav-btn ' + (state.tab === it.id ? 'is-active' : '') + '" data-nav="' + it.id + '">' + it.label + '</button>'; }).join('');
    if (m) m.innerHTML = NAV.map(function (it) { return '<li><button type="button" class="bottom-nav-btn ' + (state.tab === it.id ? 'is-active' : '') + '" data-nav="' + it.id + '">' + icon(it.icon, 20) + '<span>' + it.label + '</span></button></li>'; }).join('');
    document.querySelectorAll('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { navigate(b.getAttribute('data-nav'), null); });
    });
  }
  function updateFabs() {
    var show = state.tab === 'practice' || (state.tab === 'exam' && state.examSession) || state.subView === 'diagnostic';
    var sf = document.getElementById('scratchpad-fab'), pf = document.getElementById('phys-fab');
    if (sf) sf.classList.toggle('hidden', !show);
    if (pf) pf.classList.toggle('hidden', !show);
  }
  function navigate(tab, sub) {
    if (state.tab === 'exam' && state.examSession && !state.examSession.submitted && tab !== 'exam') {
      if (!global.confirm('Đang làm bài thi. Rời trang sẽ lưu nháp để tiếp tục sau?')) return;
      saveDraft(); clearInterval(state.examTimer); state.examTimer = null; state.examSession = null;
    }
    if (global.PHYS11_LABS) global.PHYS11_LABS.stopAnim();
    state.tab = tab; state.subView = sub || null;
    renderNav(); render(); updateFabs(); window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- Views ---------- */
  function renderHome() {
    var chs = getChapters(), totalL = getAllLessons().length;
    var ed = state.examDate || (global.HUB11 ? global.HUB11.getTargetExamDate() : '');
    var dl = daysUntil(ed);
    return (
      '<div class="stack-md">' +
        '<section class="card stack-md">' +
          '<div class="row-between" style="flex-wrap:wrap; gap:8px;">' +
            '<div><h1 class="page-title">Vật Lí 11 · Kết nối tri thức</h1>' +
            '<p class="text-sm text-muted" style="margin:4px 0 0;">Chọn một chuyên đề hoặc cụm 5 câu bài tập tự luyện để bắt đầu.</p></div>' +
            '<span class="streak-pill">' + icon('flame', 16) + '<span class="tabular-nums">' + (state.streak.count || 0) + ' ngày</span></span>' +
          '</div>' +
          '<div class="row-between card-subtle" style="flex-wrap:wrap; gap:8px;">' +
            '<span class="text-xs font-semibold text-muted">Ngày thi mục tiêu</span>' +
            '<div class="row" style="gap:6px;">' +
              '<input type="date" id="home-exam-date" class="input" style="width:155px; padding:4px 8px;" value="' + esc(ed) + '">' +
              (dl !== null ? '<span class="badge ' + (dl <= 7 ? 'badge-warn' : 'badge-success') + ' tabular-nums">' + (dl >= 0 ? 'Còn ' + dl + ' ngày' : 'Đã qua') + '</span>' : '<span class="badge">Chưa đặt</span>') +
            '</div>' +
          '</div>' +
          '<button type="button" class="cta-hero" id="cta-start">' +
            '<span style="text-align:left;"><span class="cta-hero-sub">Cụm 5 câu · Đủ 4 dạng bài</span><strong class="cta-hero-main">Bắt đầu luyện tập</strong></span>' +
            icon('arrow', 20) +
          '</button>' +
        '</section>' +

        '<section class="bento-grid">' +
          '<button type="button" class="bento-card" data-bento="exam"><span class="bento-icon">' + icon('exam', 20) + '</span><span><span class="bento-title" style="display:block;">Đề ôn tập 45p / 50p</span><span class="bento-sub">Đề chuẩn GDPT 2018 &amp; tự tạo đề</span></span></button>' +
          '<button type="button" class="bento-card" data-bento="sprint"><span class="bento-icon">' + icon('clock', 20) + '</span><span><span class="bento-title" style="display:block;">Lộ trình 7 ngày</span><span class="bento-sub">Phân bổ bài theo ngày thi</span></span></button>' +
          '<button type="button" class="bento-card" data-bento="flashcard"><span class="bento-icon">' + icon('layers', 20) + '</span><span><span class="bento-title" style="display:block;">Thẻ ghi nhớ</span><span class="bento-sub">Công thức &amp; bài tập tự đổi số</span></span></button>' +
          '<button type="button" class="bento-card" data-bento="diagnostic"><span class="bento-icon">' + icon('compass', 20) + '</span><span><span class="bento-title" style="display:block;">Kiểm tra nền tảng</span><span class="bento-sub">Rà soát nhanh 18 câu cơ bản</span></span></button>' +
        '</section>' +

        '<button type="button" class="banner-card" id="btn-open-sg">' +
          '<span class="row" style="min-width:0; flex:1;"><span class="bento-icon">' + icon('image', 20) + '</span><span style="text-align:left;"><span class="font-bold text-sm" style="display:block;">Dán ảnh đề cương của lớp để học ngay</span><span class="text-xs text-muted">Chụp/dán nhiều trang · Phiếu trả lời &amp; tự chấm offline</span></span></span>' +
          icon('arrow', 18) +
        '</button>' +

        '<button type="button" class="banner-card" id="btn-quick-lab">' +
          '<span class="row" style="min-width:0; flex:1;"><span class="bento-icon">' + icon('compass', 18) + '</span><span style="text-align:left;"><span class="font-bold text-sm" style="display:block;">Phòng Thí Nghiệm Vật Lí 60fps</span><span class="text-xs text-muted">Con lắc, Khe Young phổ màu, Điện trường, Mạch kín R=r</span></span></span>' +
          icon('arrow', 18) +
        '</button>' +

        '<section class="stack-sm">' +
          '<div class="row-between"><h2 class="section-title">Chương trình cả năm (' + chs.length + ' chương · ' + totalL + ' bài)</h2><button type="button" class="btn btn-subtle btn-sm" id="btn-view-all" style="color:var(--accent-ch1);">Xem ' + totalL + ' bài</button></div>' +
          '<div class="syllabus-grid">' +
            chs.map(function (c) {
              var pct = chapterPct(c.id);
              return '<button type="button" class="chapter-card" data-open-ch="' + c.id + '">' +
                '<div class="stack-xs"><div class="row-between"><span class="badge">' + esc(c.number) + '</span><span class="badge badge-brand">' + esc(c.semester) + '</span></div>' +
                '<strong style="font-size:0.95rem;">' + esc(c.title) + '</strong><span class="text-xs text-muted">' + esc(c.subtitle) + '</span></div>' +
                '<div class="stack-xs"><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div><span class="text-xs text-muted tabular-nums">' + c.lessons.length + ' bài · ' + pct + '% hoàn thành</span></div>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</section>' +
      '</div>'
    );
  }

  function renderLearn() {
    var sub = '<div class="segmented segmented-2"><button type="button" class="seg-btn ' + (state.learnSub === 'lessons' ? 'is-active' : '') + '" data-ltab="lessons">26 Bài học SGK</button><button type="button" class="seg-btn ' + (state.learnSub === 'labs' ? 'is-active' : '') + '" data-ltab="labs">Phòng TN 60fps</button></div>';
    if (state.learnSub === 'labs' && global.PHYS11_LABS) {
      return '<div class="stack-md"><h1 class="page-title">Phòng Thí Nghiệm Vật Lí 60fps</h1>' + sub + global.PHYS11_LABS.renderHtml({ onSendToScratchpad: sendBgToScratchpad }) + '</div>';
    }
    var chs = getChapters().filter(function (c) { return state.learnCh === 'all' || c.id === state.learnCh; });
    var q = state.learnQ.trim().toLowerCase();
    return (
      '<div class="stack-md"><h1 class="page-title">Chương trình Vật Lí 11</h1>' + sub +
        '<div class="row-wrap"><input id="learn-q" class="input" style="flex:1; min-width:160px;" placeholder="Tìm bài học, công thức..." value="' + esc(state.learnQ) + '"></div>' +
        '<div class="chip-scroll"><button type="button" class="chip ' + (state.learnCh === 'all' ? 'is-active' : '') + '" data-lch="all">Tất cả 4 chương</button>' +
        getChapters().map(function (c) { return '<button type="button" class="chip ' + (state.learnCh === c.id ? 'is-active' : '') + '" data-lch="' + c.id + '">' + esc(c.number) + '</button>'; }).join('') + '</div>' +
        chs.map(function (c) {
          var ls = c.lessons.filter(function (l) { return !q || (l.title + ' ' + l.theoryHtml + ' ' + l.trap).toLowerCase().indexOf(q) !== -1; });
          if (!ls.length) return '';
          return '<div class="stack-xs"><strong class="text-sm">' + esc(c.number + ': ' + c.title) + '</strong>' + ls.map(function (l) {
            var open = state.openLesson === l.id, done = !!state.doneLessons[l.id];
            return '<div class="accordion">' +
              '<button type="button" class="accordion-head" data-tog-l="' + l.id + '"><span style="text-align:left;"><strong class="text-sm">' + esc(l.title) + '</strong><br><span class="text-xs text-muted">' + esc(l.subtitle || '') + '</span></span>' +
              '<span class="badge ' + (done ? 'badge-success' : '') + '">' + (done ? 'Đã học' : 'Mở') + '</span></button>' +
              (open ? '<div class="accordion-body stack-sm">' +
                '<div class="lesson-block"><strong>Lý thuyết trọng tâm</strong>' + l.theoryHtml + '</div>' +
                '<div class="lesson-block"><strong>Ví dụ &amp; Phương pháp</strong>' + l.methodsHtml + '</div>' +
                '<div class="lesson-block"><strong>Mẹo kiểm nhanh</strong>' + l.casioTipsHtml + '</div>' +
                '<div class="trap-box"><div class="trap-title">' + icon('warn', 15) + '<span>Bẫy hay sai</span></div><div>' + renderRich(l.trap) + '</div></div>' +
                '<div class="row-wrap">' +
                  '<button type="button" class="btn ' + (done ? 'btn-subtle' : 'btn-primary') + ' btn-sm" data-mark-l="' + l.id + '">' + (done ? 'Bỏ đánh dấu' : 'Đánh dấu đã học') + '</button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-prac-ch="' + c.id + '">Luyện chương này</button>' +
                  (l.labId ? '<button type="button" class="btn btn-subtle btn-sm" data-open-plab="' + l.labId + '">Mở mô phỏng</button>' : '') +
                '</div>' +
              '</div>' : '') +
            '</div>';
          }).join('') + '</div>';
        }).join('') +
      '</div>'
    );
  }

  function renderQCard(q, label, opts) {
    opts = opts || {};
    var ans = opts.answer, chk = opts.checked, isEx = !!opts.isExam;
    var typeLabel = q.type === 'mcq' ? 'Trắc nghiệm' : q.type === 'true_false' ? 'Đúng / Sai' : q.type === 'short_answer' ? 'Trả lời ngắn' : 'Tự luận';
    var body = '';
    if (q.type === 'mcq') {
      var L = ['A', 'B', 'C', 'D'];
      body = '<div class="stack-xs">' + (q.options || []).map(function (o, i) {
        var cls = 'option-btn' + (chk ? (i === q.answer ? ' is-correct' : ans === i ? ' is-wrong' : '') : ans === i ? ' is-selected' : '');
        return '<button type="button" class="' + cls + '" data-q-mcq="' + esc(q.id) + '" data-opt="' + i + '"' + (chk ? ' disabled' : '') + '><span class="option-key">' + L[i] + '</span><span>' + renderRich(o) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'true_false') {
      var tm = ans && typeof ans === 'object' ? ans : {};
      body = '<div class="tf-table">' + (q.statements || []).map(function (st) {
        var v = tm[st.label];
        return '<div class="tf-row ' + (chk ? (v === st.answer ? 'is-correct' : 'is-wrong') : '') + '">' +
          '<div class="stack-xs" style="flex:1; min-width:0;"><div class="text-sm"><span class="tf-label">' + st.label + ')</span>' + renderRich(st.text) + '</div>' +
          (chk ? '<div class="text-xs text-muted"><strong>' + (st.answer ? 'Đúng' : 'Sai') + ':</strong> ' + renderRich(st.explain) + '</div>' : '') + '</div>' +
          '<div class="tf-toggles"><button type="button" class="tf-btn ' + (v === true ? 'is-true-active' : '') + '" data-q-tf="' + esc(q.id) + '" data-lbl="' + st.label + '" data-val="true"' + (chk ? ' disabled' : '') + '>Đúng</button>' +
          '<button type="button" class="tf-btn ' + (v === false ? 'is-false-active' : '') + '" data-q-tf="' + esc(q.id) + '" data-lbl="' + st.label + '" data-val="false"' + (chk ? ' disabled' : '') + '>Sai</button></div></div>';
      }).join('') + '</div>';
    } else if (q.type === 'short_answer') {
      var cs = ans == null ? '' : String(ans);
      body = '<div class="stack-xs"><div class="row-between text-xs text-muted"><span>Tối đa 4 ký tự' + (q.unit ? ' · Đơn vị: ' + esc(q.unit) : '') + '</span><span class="badge tabular-nums">' + cs.length + '/4</span></div>' +
        '<input type="text" inputmode="decimal" class="input tabular-nums" ' + (isEx ? 'maxlength="4"' : '') + ' value="' + esc(cs) + '" placeholder="VD: 12,5" data-q-sa="' + esc(q.id) + '"' + (chk ? ' disabled' : '') + '></div>';
    } else {
      body = '<textarea class="textarea" placeholder="Nhập lời giải nháp rồi xem thang điểm..." data-q-es="' + esc(q.id) + '">' + esc(ans || '') + '</textarea>';
    }
    var fb = '';
    if (chk) {
      var bt = q.type === 'true_false' ? ('Đúng ' + chk.matched + '/4 ý · ' + fmtVi(chk.points, 2) + 'đ') : q.type === 'essay' ? 'Thang điểm tự chấm' : (chk.ok ? 'Chính xác!' : 'Chưa chính xác');
      fb = '<div class="stack-xs"><div class="row-wrap"><span class="badge ' + (chk.ok ? 'badge-success' : 'badge-error') + '">' + bt + '</span>' + (chk.message ? '<span class="text-xs font-semibold">' + esc(chk.message) + '</span>' : '') + '</div>' +
        '<div class="solution-box"><strong>Hướng dẫn giải:</strong> ' + renderRich(q.explanation) + (q.rubric ? '<ul>' + q.rubric.map(function (r) { return '<li>' + renderRich(r) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
        (q.trap ? '<div class="trap-box"><div class="trap-title">' + icon('warn', 15) + '<span>Lưu ý hay sai</span></div><div>' + renderRich(q.trap) + '</div></div>' : '') + '</div>';
    }
    return '<article class="card stack-sm"><div class="row-between"><div class="row-wrap"><span class="badge badge-brand">' + esc(label) + '</span><span class="badge">' + typeLabel + '</span><span class="badge">' + esc(q.difficulty || '') + '</span>' + (q.isGenerated ? '<span class="badge badge-success">Tự đổi số</span>' : '') + '</div>' + (opts.extra || '') + '</div>' +
      '<div class="text-body">' + renderRich(q.stem) + '</div>' + body +
      (!isEx && !chk ? '<div class="row-wrap">' + (q.hint ? '<button type="button" class="btn btn-subtle btn-sm" data-hint-q="' + esc(q.id) + '">' + icon('bulb', 15) + '<span>' + (opts.showHint ? 'Ẩn gợi ý' : 'Gợi ý') + '</span></button>' : '') +
        '<button type="button" class="btn btn-primary btn-sm" data-chk-q="' + esc(q.id) + '">' + (q.type === 'essay' ? 'Xem thang điểm' : 'Kiểm tra đáp án') + '</button></div>' : '') +
      (!isEx && opts.showHint && !chk && q.hint ? '<div class="trap-box text-xs">' + renderRich(q.hint) + '</div>' : '') + fb +
      (opts.reroll && chk ? '<button type="button" class="btn btn-subtle btn-sm" data-reroll-q="' + esc(q.id) + '" style="align-self:flex-start;">' + icon('refresh', 14) + '<span>Đổi số làm lại dạng này</span></button>' : '') +
    '</article>';
  }

  function getPracticeList() {
    var ENG = global.PHYS11_ENGINE;
    if (state.pMode === 'generated') {
      if (!state.pList.length && ENG) {
        state.pList = state.pGenCh === 'adaptive' ? ENG.adaptiveBatch(5, getAdaptiveStats()) : state.pGenCh === 'all' ? ENG.adaptiveBatch(5, {}) : ENG.chapterBatch(state.pGenCh, 5);
      }
      return state.pList;
    }
    if (state.pMode === 'mistakes') return getMistakePool().filter(function (q) { return !!state.mistakes[q.id]; });
    return getAllQs().filter(function (q) {
      return (state.pCh === 'all' || q.chapterId === state.pCh) && (state.pType === 'all' || q.type === state.pType);
    });
  }

  function renderPractice() {
    var list = getPracticeList(), sz = 5, tot = Math.max(1, Math.ceil(list.length / sz));
    if (state.pChunk >= tot) state.pChunk = 0;
    var chunk = list.slice(state.pChunk * sz, state.pChunk * sz + sz);
    var mc = Object.keys(state.mistakes).length;
    return '<div class="stack-md"><div><h1 class="page-title">Luyện tập Vật Lí 11</h1><p class="text-sm text-muted" style="margin:4px 0 0;">Cụm 5 câu · Đủ 4 dạng bài · Tự đổi số thích ứng.</p></div>' +
      '<div class="segmented segmented-3">' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'chunk' ? 'is-active' : '') + '" data-pm="chunk">Ngân hàng</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'generated' ? 'is-active' : '') + '" data-pm="generated">Tự đổi số</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'mistakes' ? 'is-active' : '') + '" data-pm="mistakes">Câu sai (' + mc + ')</button>' +
      '</div>' +
      (state.pMode === 'chunk'
        ? '<div class="card row-wrap" style="padding:0.75rem;"><select id="p-ch" class="select" style="flex:1;"><option value="all">Tất cả 4 chương</option>' + getChapters().map(function (c) { return '<option value="' + c.id + '"' + (state.pCh === c.id ? ' selected' : '') + '>' + esc(c.number + ': ' + c.title) + '</option>'; }).join('') + '</select>' +
          '<select id="p-ty" class="select" style="flex:1;"><option value="all">Mọi dạng</option><option value="mcq"' + (state.pType === 'mcq' ? ' selected' : '') + '>Trắc nghiệm</option><option value="true_false"' + (state.pType === 'true_false' ? ' selected' : '') + '>Đúng / Sai</option><option value="short_answer"' + (state.pType === 'short_answer' ? ' selected' : '') + '>Trả lời ngắn</option><option value="essay"' + (state.pType === 'essay' ? ' selected' : '') + '>Tự luận</option></select></div>'
        : state.pMode === 'generated'
          ? '<div class="card row-wrap" style="padding:0.75rem;"><select id="p-gch" class="select" style="flex:1;"><option value="adaptive"' + (state.pGenCh === 'adaptive' ? ' selected' : '') + '>Luyện thích ứng (ưu tiên chương yếu)</option><option value="all"' + (state.pGenCh === 'all' ? ' selected' : '') + '>Trộn cả 4 chương</option>' + getChapters().map(function (c) { return '<option value="' + c.id + '"' + (state.pGenCh === c.id ? ' selected' : '') + '>' + esc(c.number + ': ' + c.title) + '</option>'; }).join('') + '</select>' +
            '<button type="button" class="btn btn-primary btn-sm" id="p-regen">' + icon('refresh', 15) + '<span>Sinh cụm mới</span></button></div>'
          : '') +
      (chunk.length === 0 ? '<div class="card text-sm text-muted" style="text-align:center;">' + (state.pMode === 'mistakes' ? 'Giỏ câu sai đang trống.' : 'Chưa có câu phù hợp.') + '</div>'
        : '<div class="row-between"><span class="text-xs text-muted tabular-nums">Tìm thấy ' + list.length + ' câu · Cụm ' + (state.pChunk + 1) + '/' + tot + '</span>' + (tot > 1 ? '<div class="row"><button type="button" class="btn btn-subtle btn-sm" id="p-prev"' + (state.pChunk === 0 ? ' disabled' : '') + '>Trước</button><button type="button" class="btn btn-subtle btn-sm" id="p-next"' + (state.pChunk >= tot - 1 ? ' disabled' : '') + '>Sau</button></div>' : '') + '</div>' +
          chunk.map(function (q, i) { return renderQCard(q, 'Câu ' + (state.pChunk * sz + i + 1), { answer: state.pAns[q.id], checked: state.pChk[q.id], showHint: !!state.pHint[q.id], reroll: true }); }).join('')) +
    '</div>';
  }

  function saveDraft() {
    var ex = state.examSession; if (!ex || ex.submitted) return;
    writeJson('exam_draft', { title: ex.title, minutes: ex.minutes, examCode: ex.examCode || null, questions: ex.questions, answers: ex.answers, flags: ex.flags, idx: ex.idx, rem: ex.rem });
  }
  function startExam(title, minutes, questions, opts) {
    opts = opts || {};
    if (state.examTimer) clearInterval(state.examTimer);
    state.examSession = { title: title, minutes: minutes, examCode: opts.examCode || null, questions: questions, answers: opts.answers || {}, flags: opts.flags || {}, idx: opts.idx || 0, rem: opts.rem != null ? opts.rem : minutes * 60, submitted: false, result: null };
    saveDraft();
    state.examTimer = setInterval(function () {
      var ex = state.examSession; if (!ex || ex.submitted) return;
      ex.rem--; if (ex.rem % 5 === 0) saveDraft();
      var el = document.getElementById('exam-clk'); if (el) el.textContent = fmtClock(ex.rem);
      if (ex.rem <= 0) submitExam();
    }, 1000);
    state.tab = 'exam'; state.subView = null; renderNav(); render(); updateFabs();
  }
  function submitExam() {
    var ex = state.examSession; if (!ex || ex.submitted) return;
    clearInterval(state.examTimer); state.examTimer = null;
    try { localStorage.removeItem(PFX + 'exam_draft'); } catch (e) {}
    var p1 = 0, p1m = 0, p2 = 0, p2m = 0, p3 = 0, p3m = 0, cm = {};
    ex.questions.forEach(function (q) {
      var a = ex.answers[q.id];
      if (q.type === 'mcq') { p1m += 0.25; var ok = a === q.answer; if (ok) p1 += 0.25; cm[q.id] = { ok: ok }; recordAttempt(q, ok); }
      else if (q.type === 'true_false') { p2m += 1; var tf = scoreTF(q.statements, a); p2 += tf.points; cm[q.id] = { ok: tf.matched === 4, matched: tf.matched, points: tf.points }; recordAttempt(q, tf.matched === 4); }
      else { p3m += 0.5; var sa = checkSA(a, q.answer, q.tolerance); if (!sa.invalid && sa.ok) p3 += 0.5; cm[q.id] = { ok: !sa.invalid && sa.ok, message: sa.message }; recordAttempt(q, !sa.invalid && sa.ok); }
    });
    var rawM = p1m + p2m + p3m, raw = p1 + p2 + p3, sc = rawM ? Math.round((raw / rawM) * 1000) / 100 : 0;
    ex.submitted = true; ex.result = { p1: p1, p1m: p1m, p2: p2, p2m: p2m, p3: p3, p3m: p3m, score10: sc, cm: cm };
    state.examHistory.unshift({ title: ex.title, date: new Date().toISOString().slice(0, 10), score: sc });
    state.examHistory = state.examHistory.slice(0, 30); writeJson('exam_history', state.examHistory);
    render();
  }

  function renderExam() {
    var ex = state.examSession, ENG = global.PHYS11_ENGINE;
    if (!ex) {
      var dr = readJson('exam_draft', null);
      return '<div class="stack-md"><div><h1 class="page-title">Thi thử Vật Lí 11</h1><p class="text-sm text-muted" style="margin:4px 0 0;">4 đề chuẩn 50 phút &amp; tự sinh mã đề #VL11 tái lập được offline.</p></div>' +
        (dr && dr.questions && dr.rem > 0 ? '<div class="card stack-xs" style="border-color:var(--color-warn); background:var(--color-warn-soft);"><strong class="text-sm">Đang làm dở: ' + esc(dr.title) + '</strong><span class="text-xs text-muted tabular-nums">Còn ' + fmtClock(dr.rem) + '</span><div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" id="ex-resume">Tiếp tục</button><button type="button" class="btn btn-subtle btn-sm" id="ex-discard">Hủy nháp</button></div></div>' : '') +
        '<div class="bento-grid">' + getExams().map(function (oe) {
          return '<div class="card stack-xs"><div class="row-between"><span class="badge badge-brand">' + esc(oe.number) + '</span><span class="badge tabular-nums">50p · 22 câu</span></div><strong class="text-sm">' + esc(oe.title.replace(/\s*\(50 phút\)$/, '')) + '</strong><span class="text-xs text-muted">' + esc(oe.scope) + '</span><button type="button" class="btn btn-primary btn-sm" data-oex="' + oe.id + '" style="margin-top:6px;">Bắt đầu thi</button></div>';
        }).join('') + '</div>' +
        (ENG ? '<div class="card stack-sm"><div class="row-between"><span class="badge badge-success">Tự sinh 100%</span><span class="badge">Mã đề tái lập</span></div><h2 class="section-title">Sinh đề tự động theo ma trận</h2><select id="ex-preset" class="select">' + Object.keys(ENG.PRESETS).filter(function (k) { return k !== 'Z'; }).map(function (k) { return '<option value="' + k + '"' + (state.examPreset === k ? ' selected' : '') + '>' + esc(ENG.PRESETS[k].title) + '</option>'; }).join('') + '</select><button type="button" class="btn btn-primary btn-full" id="ex-auto">Sinh đề mới</button><div class="row-wrap"><input id="ex-code" class="input" style="flex:1;" placeholder="Nhập mã #VL11-E8492A"><button type="button" class="btn btn-subtle btn-sm" id="ex-open-code">Mở lại</button></div></div>' : '') +
      '</div>';
    }
    if (ex.submitted && ex.result) {
      var r = ex.result;
      return '<div class="stack-md"><div class="card stack-sm" style="text-align:center;"><span class="badge badge-success" style="margin:0 auto;">Đã nộp bài</span><h1 class="page-title tabular-nums" style="font-size:2rem; color:var(--accent-ch1);">' + fmtVi(r.score10, 2) + ' / 10</h1><p class="text-sm text-muted" style="margin:0;">' + esc(ex.title) + '</p>' +
        '<div class="lab-stats"><div class="stat-tile"><div class="stat-label">Phần I</div><div class="stat-value">' + fmtVi(r.p1, 2) + '/' + fmtVi(r.p1m, 2) + 'đ</div></div><div class="stat-tile"><div class="stat-label">Phần II</div><div class="stat-value">' + fmtVi(r.p2, 2) + '/' + fmtVi(r.p2m, 2) + 'đ</div></div><div class="stat-tile"><div class="stat-label">Phần III</div><div class="stat-value">' + fmtVi(r.p3, 2) + '/' + fmtVi(r.p3m, 2) + 'đ</div></div><div class="stat-tile"><div class="stat-label">Quy đổi</div><div class="stat-value">' + fmtVi(r.score10, 2) + '/10</div></div></div>' +
        '<div class="row-wrap" style="justify-content:center;">' + (ex.examCode ? '<button type="button" class="btn btn-subtle btn-sm" data-copy="' + esc(ex.examCode) + '">Sao chép ' + esc(ex.examCode) + '</button>' : '') + '<button type="button" class="btn btn-subtle btn-sm" id="ex-print">In đề A4</button><button type="button" class="btn btn-subtle btn-sm" id="ex-print-k">In kèm đáp án</button><button type="button" class="btn btn-primary btn-sm" id="ex-exit">Quay lại</button></div></div>' +
        ex.questions.map(function (q, i) { return renderQCard(q, 'Câu ' + (i + 1), { isExam: true, answer: ex.answers[q.id], checked: r.cm[q.id] }); }).join('') + '</div>';
    }
    var q = ex.questions[ex.idx], fl = !!ex.flags[q.id];
    var pal = ex.questions.map(function (it, i) {
      var a = ex.answers[it.id], ans = it.type === 'true_false' ? (a && Object.keys(a).length > 0) : (a !== undefined && a !== '');
      return '<button type="button" class="palette-btn ' + (i === ex.idx ? 'is-current ' : '') + (ans ? 'is-answered ' : '') + (ex.flags[it.id] ? 'is-flagged' : '') + '" data-pal="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    return '<div class="stack-md"><div class="card row-between" style="padding:0.75rem;"><div class="stack-xs" style="min-width:0;"><strong class="text-sm">' + esc(ex.title) + '</strong><div class="row-wrap" style="gap:6px;"><span class="text-xs text-muted tabular-nums">Câu ' + (ex.idx + 1) + '/' + ex.questions.length + '</span>' + (ex.examCode ? '<button type="button" class="btn btn-subtle btn-sm" style="padding:2px 6px; font-size:0.72rem;" data-copy="' + esc(ex.examCode) + '">Sao chép mã</button>' : '') + '<button type="button" class="btn btn-subtle btn-sm" style="padding:2px 6px; font-size:0.72rem;" id="ex-print">In đề A4</button></div></div><div class="row"><span class="exam-timer">' + icon('clock', 15) + '<span id="exam-clk">' + fmtClock(ex.rem) + '</span></span><button type="button" class="btn btn-primary btn-sm" id="ex-submit">Nộp bài</button></div></div>' +
      renderQCard(q, 'Câu ' + (ex.idx + 1), { isExam: true, answer: ex.answers[q.id], extra: '<button type="button" class="btn ' + (fl ? 'btn-danger' : 'btn-subtle') + ' btn-sm" id="ex-flag">' + icon('flag', 14) + '<span>' + (fl ? 'Đã cắm cờ' : 'Phân vân') + '</span></button>' }) +
      '<div class="row-between" style="padding-right:56px;"><button type="button" class="btn btn-secondary" id="ex-prev"' + (ex.idx === 0 ? ' disabled' : '') + '>Trước</button><button type="button" class="btn btn-secondary" id="ex-next"' + (ex.idx >= ex.questions.length - 1 ? ' disabled' : '') + '>Tiếp</button></div>' +
      '<div class="card stack-xs"><span class="text-xs font-bold text-muted">Bảng câu hỏi</span><div class="palette-grid">' + pal + '</div></div></div>';
  }

  function renderFormulas() {
    var q = state.fmQ.trim().toLowerCase();
    var list = getFormulas().filter(function (f) {
      if (state.fmCh !== 'all' && f.chapterId !== state.fmCh) return false;
      if (state.fmStarOnly && !state.fmStars[f.id]) return false;
      return !q || (f.title + ' ' + f.latex + ' ' + f.trap).toLowerCase().indexOf(q) !== -1;
    });
    return '<div class="stack-md"><div class="row-between"><h1 class="page-title">Sổ Công Thức Vật Lí 11</h1><button type="button" class="btn ' + (state.fmStarOnly ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="fm-star-only">Đã gắn sao</button></div>' +
      '<input id="fm-q" class="input" placeholder="Tìm công thức..." value="' + esc(state.fmQ) + '">' +
      '<div class="chip-scroll"><button type="button" class="chip ' + (state.fmCh === 'all' ? 'is-active' : '') + '" data-fmch="all">Tất cả (' + getFormulas().length + ')</button>' +
      ['ch0', 'ch1', 'ch2', 'ch3', 'ch4'].map(function (cid) { return '<button type="button" class="chip ' + (state.fmCh === cid ? 'is-active' : '') + '" data-fmch="' + cid + '">' + (cid === 'ch0' ? 'Nền tảng' : 'Ch.' + cid.slice(2)) + '</button>'; }).join('') + '</div>' +
      '<div class="syllabus-grid">' + list.map(function (f) {
        var st = !!state.fmStars[f.id];
        return '<div class="card stack-xs"><div class="row-between"><span class="badge badge-brand">' + esc(f.chapterNumber) + '</span><button type="button" class="btn btn-subtle btn-sm" data-star="' + f.id + '" style="' + (st ? 'color:var(--color-warn); border-color:var(--color-warn);' : '') + '">' + icon('star', 14) + '</button></div><strong class="text-sm">' + esc(f.title) + '</strong><div class="formula-block">$' + f.latex + '$</div>' + (f.trap ? '<div class="trap-box text-xs">' + renderRich(f.trap) + '</div>' : '') + '</div>';
      }).join('') + '</div></div>';
  }

  function renderProfile() {
    var allFc = getAllFc(), kn = allFc.filter(function (c) { return state.fcStatus[c.id] === 'known'; }).length;
    return '<div class="stack-md"><h1 class="page-title">Tiến độ &amp; Cá nhân</h1>' +
      '<div class="lab-stats"><div class="stat-tile"><div class="stat-label">Streak</div><div class="stat-value">' + (state.streak.count || 0) + ' ngày</div></div><div class="stat-tile"><div class="stat-label">Đã thuộc</div><div class="stat-value">' + (allFc.length ? Math.round((kn / allFc.length) * 100) : 0) + '%</div></div><div class="stat-tile"><div class="stat-label">Lượt thi</div><div class="stat-value">' + state.examHistory.length + '</div></div><div class="stat-tile"><div class="stat-label">Câu sai</div><div class="stat-value">' + Object.keys(state.mistakes).length + '</div></div></div>' +
      '<div class="card stack-xs"><h2 class="section-title">Tiến độ 4 chương Vật Lí 11</h2>' + getChapters().map(function (c) { var p = chapterPct(c.id); return '<div class="progress-row"><div class="row-between text-xs"><strong>' + esc(c.number + ' · ' + c.title) + '</strong><span class="tabular-nums">' + p + '%</span></div><div class="progress-track"><div class="progress-fill" style="width:' + p + '%;"></div></div></div>'; }).join('') + '</div>' +
      (global.HUB11 ? global.HUB11.renderPomodoroCard() : '') +
      '<div class="card stack-sm"><h2 class="section-title">Sao lưu JSON</h2><div class="row-wrap"><button type="button" class="btn btn-secondary btn-sm" id="pf-exp">Xuất Vật Lí 11</button>' + (global.HUB11 ? '<button type="button" class="btn btn-primary btn-sm" id="pf-exp-hub">Sao lưu cả 4 môn (.json)</button>' : '') + '<button type="button" class="btn btn-danger btn-sm" id="pf-rst">Xóa dữ liệu Vật Lí</button></div></div></div>';
  }

  function renderFlashcard() {
    if (!state.fcQueue.length) state.fcQueue = getAllFc().filter(function (c) { return state.fcCh === 'all' || c.chapterId === state.fcCh; });
    if (state.fcMode === 'dynamic' && !state.fcDynQ && global.PHYS11_ENGINE) {
      state.fcDynQ = global.PHYS11_ENGINE.generate({ type: ['mcq', 'true_false', 'short_answer'][Math.floor(Math.random() * 3)] });
    }
    var card = state.fcQueue[state.fcIdx];
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back>← Trang chủ</button><span class="text-xs text-muted">Flashcard công thức</span></div><h1 class="page-title">Thẻ ghi nhớ &amp; Tự đổi số</h1>' +
      '<div class="segmented segmented-2"><button type="button" class="seg-btn ' + (state.fcMode === 'cards' ? 'is-active' : '') + '" data-fcm="cards">Flashcard 3D</button><button type="button" class="seg-btn ' + (state.fcMode === 'dynamic' ? 'is-active' : '') + '" data-fcm="dynamic">Bài tập tự đổi số</button></div>' +
      (state.fcMode === 'dynamic' && state.fcDynQ
        ? renderQCard(state.fcDynQ, 'Tự đổi số', { answer: state.fcDynAns, checked: state.fcDynRes, extra: '<button type="button" class="btn btn-subtle btn-sm" id="fc-reroll">Đổi số mới</button>' }) + '<button type="button" class="btn btn-primary btn-full" id="fc-nextdyn">Sinh bài mới ngẫu nhiên</button>'
        : !card ? '<div class="card text-sm text-muted">Không có thẻ nào.</div>'
          : '<div class="flashcard-scene"><div class="flashcard-inner ' + (state.fcFlip ? 'is-flipped' : '') + '" id="fc-el" role="button" tabindex="0"><div class="flashcard-face"><span class="badge badge-brand">' + esc(card.chapterNumber) + '</span><div style="text-align:center; font-weight:700; margin:auto 0;">' + renderRich(card.front) + '</div><span class="text-xs text-muted" style="text-align:center;">Chạm để lật thẻ</span></div><div class="flashcard-face flashcard-back"><span class="badge badge-success">Công thức</span><div class="formula-block" style="margin:auto 0; text-align:center;">' + renderRich(card.back) + '</div><div class="text-xs text-muted">' + renderRich(card.note) + '</div></div></div></div>' +
            '<div class="row-between"><button type="button" class="btn btn-danger btn-sm" id="fc-forgot">Hay quên</button><span class="text-xs text-muted tabular-nums">' + (state.fcIdx + 1) + '/' + state.fcQueue.length + '</span><button type="button" class="btn btn-primary btn-sm" id="fc-known">Đã thuộc</button></div>') + '</div>';
  }

  function renderDiagnostic() {
    var qs = global.PHYS11_DIAGNOSTIC || [];
    if (state.diagDone) {
      var ok = 0; qs.forEach(function (q) { var a = state.diagAns[q.id]; if (q.type === 'mcq' ? a === q.answer : (checkSA(a, q.answer, q.tolerance).ok)) ok++; });
      return '<div class="stack-md"><div class="card stack-sm" style="text-align:center;"><h1 class="page-title">Kết quả chẩn đoán: ' + ok + '/' + qs.length + '</h1><button type="button" class="btn btn-primary" data-back>Về trang chủ</button></div></div>';
    }
    var q = qs[state.diagIdx]; if (!q) return '<div class="card">Chưa có đề chẩn đoán.</div>';
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back>← Trang chủ</button><span class="badge badge-brand tabular-nums">Câu ' + (state.diagIdx + 1) + '/' + qs.length + '</span></div>' +
      renderQCard(q, 'Nền tảng ' + (state.diagIdx + 1), { isExam: true, answer: state.diagAns[q.id] }) +
      '<div class="row-between"><button type="button" class="btn btn-secondary" id="dg-prev"' + (state.diagIdx === 0 ? ' disabled' : '') + '>Trước</button><button type="button" class="btn btn-primary" id="dg-next">' + (state.diagIdx >= qs.length - 1 ? 'Nộp bài' : 'Tiếp') + '</button></div></div>';
  }

  function renderSprint() {
    var ls = getAllLessons().filter(function (l) { return !state.doneLessons[l.id]; });
    var per = Math.max(1, Math.ceil(ls.length / 7));
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back>← Trang chủ</button><span class="badge badge-brand">7 ngày</span></div><h1 class="page-title">Lộ trình cấp tốc 7 ngày</h1>' +
      [0,1,2,3,4,5,6].map(function (d) {
        var sl = ls.slice(d * per, (d + 1) * per); if (!sl.length) return '';
        return '<div class="card stack-xs"><strong>Ngày ' + (d + 1) + '</strong>' + sl.map(function (l) {
          return '<label class="row text-xs" style="cursor:pointer;"><input type="checkbox" data-sp="' + l.id + '"' + (state.sprintDone[l.id] ? ' checked' : '') + '><span>' + esc(l.chapterNumber + ' · ' + l.title) + '</span></label>';
        }).join('') + '</div>';
      }).join('') + '</div>';
  }

  function renderStudyGuide() {
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back>← Trang chủ</button><span class="badge badge-success">Offline Pro</span></div><h1 class="page-title">Dán ảnh đề cương của lớp</h1>' +
      '<div class="card stack-sm"><div class="row-wrap"><label class="btn btn-primary btn-sm" style="cursor:pointer;">Chụp / Tải ảnh<input type="file" id="sg-file" accept="image/*" multiple style="display:none;"></label><button type="button" class="btn btn-subtle btn-sm" id="sg-rot">Xoay 90°</button><button type="button" class="btn btn-subtle btn-sm" id="sg-zin">Phóng to</button><button type="button" class="btn btn-subtle btn-sm" id="sg-zout">Thu nhỏ</button><button type="button" class="btn btn-danger btn-sm" id="sg-clr">Xóa ảnh</button></div>' +
      '<p class="text-xs text-muted" style="margin:0;">Có thể bấm Ctrl+V dán trực tiếp ảnh đề cương vào đây.</p>' +
      (state.sgPages.length === 0 ? '<div class="text-xs text-muted" style="text-align:center; padding:1rem;">Chưa có trang ảnh nào.</div>'
        : state.sgPages.map(function (src) { return '<div class="study-img-scroll"><img src="' + src + '" style="width:' + state.sgZoom + '%; transform:rotate(' + state.sgRot + 'deg); transform-origin:center;" alt="Trang đề cương"></div>'; }).join('')) + '</div>' +
      '<div class="card stack-xs"><strong class="text-sm">Phiếu trả lời nhanh (tự chấm offline)</strong><input id="sg-key" class="input" placeholder="Nhập đáp án cách nhau dấu cách: A B C D 12,5" value="' + esc(state.sgKey) + '"><button type="button" class="btn btn-secondary btn-sm" id="sg-save-key">Lưu khóa đáp án</button></div></div>';
  }

  function render() {
    var main = document.getElementById('main-view'); if (!main) return;
    var html = state.subView === 'flashcard' ? renderFlashcard()
      : state.subView === 'diagnostic' ? renderDiagnostic()
        : state.subView === 'sprint' ? renderSprint()
          : state.subView === 'study_guide' ? renderStudyGuide()
            : state.tab === 'home' ? renderHome()
              : state.tab === 'learn' ? renderLearn()
                : state.tab === 'practice' ? renderPractice()
                  : state.tab === 'exam' ? renderExam()
                    : state.tab === 'formulas' ? renderFormulas() : renderProfile();
    main.innerHTML = html;
    bindMain(main);
    renderMath(main);
  }

  function toolsCallbacks() {
    return {
      renderMath: renderMath,
      showToast: showToast,
      onDockFloat: function () {
        document.getElementById('phys-modal').classList.add('hidden');
        var fl = document.getElementById('phys-float'), fb = document.getElementById('phys-float-body');
        if (fl && fb && global.PHYS11_TOOLS) { fl.classList.remove('hidden'); global.PHYS11_TOOLS.render(fb, toolsCallbacks()); }
      }
    };
  }
  function sendBgToScratchpad(url, lbl) {
    state.scratchBg[scratchKey()] = url;
    document.getElementById('scratchpad-overlay').classList.remove('hidden');
    document.getElementById('scratchpad-label').textContent = 'Nháp đè · ' + lbl;
    redrawScratch();
    showToast('Đã đẩy hình sang Bảng nháp!');
  }
  function scratchKey() { return state.tab + '_' + (state.examSession ? state.examSession.idx : state.pChunk); }
  function redrawScratch() {
    var cv = document.getElementById('scratchpad-canvas'); if (!cv) return;
    var rect = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(rect.width * dpr)); cv.height = Math.max(1, Math.round(rect.height * dpr));
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, rect.width, rect.height);
    function drawInk() {
      (state.scratchStrokes[scratchKey()] || []).forEach(function (st) {
        if (st.points.length < 2) return;
        ctx.save(); ctx.globalCompositeOperation = st.erase ? 'destination-out' : 'source-over';
        ctx.strokeStyle = st.color; ctx.lineWidth = st.erase ? 22 : 2.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(st.points[0][0], st.points[0][1]);
        for (var i = 1; i < st.points.length; i++) ctx.lineTo(st.points[i][0], st.points[i][1]);
        ctx.stroke(); ctx.restore();
      });
    }
    var bg = state.scratchBg[scratchKey()];
    if (bg) { var im = new Image(); im.onload = function () { var r = Math.min(rect.width / im.width, rect.height / im.height); ctx.drawImage(im, (rect.width - im.width * r) / 2, (rect.height - im.height * r) / 2, im.width * r, im.height * r); drawInk(); }; im.src = bg; }
    else drawInk();
  }

  function findQ(id) {
    if (state.subView === 'flashcard' && state.fcDynQ && state.fcDynQ.id === id) return { t: 'fc', q: state.fcDynQ };
    if (state.subView === 'diagnostic') { var d = (global.PHYS11_DIAGNOSTIC || []).find(function (x) { return x.id === id; }); if (d) return { t: 'dg', q: d }; }
    if (state.tab === 'exam' && state.examSession) { var e = state.examSession.questions.find(function (x) { return x.id === id; }); if (e) return { t: 'ex', q: e }; }
    var p = getPracticeList().find(function (x) { return x.id === id; });
    return p ? { t: 'pr', q: p } : null;
  }

  function bindMain(main) {
    main.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { navigate('home', null); }); });
    var ed = main.querySelector('#home-exam-date');
    if (ed) ed.addEventListener('change', function () { state.examDate = ed.value; writeJson('exam_date', state.examDate); if (global.HUB11) global.HUB11.setTargetExamDate(state.examDate); render(); });
    var cta = main.querySelector('#cta-start'); if (cta) cta.addEventListener('click', function () { state.pMode = 'chunk'; navigate('practice', null); });
    main.querySelectorAll('[data-bento]').forEach(function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-bento'); navigate(t === 'exam' ? 'exam' : 'home', t === 'exam' ? null : t); }); });
    var osg = main.querySelector('#btn-open-sg'); if (osg) osg.addEventListener('click', function () { navigate('home', 'study_guide'); });
    var ql = main.querySelector('#btn-quick-lab'); if (ql) ql.addEventListener('click', function () { state.learnSub = 'labs'; navigate('learn', null); });
    var va = main.querySelector('#btn-view-all'); if (va) va.addEventListener('click', function () { state.learnSub = 'lessons'; state.learnCh = 'all'; navigate('learn', null); });
    main.querySelectorAll('[data-open-ch]').forEach(function (b) { b.addEventListener('click', function () { state.learnSub = 'lessons'; state.learnCh = b.getAttribute('data-open-ch'); navigate('learn', null); }); });

    // Learn
    main.querySelectorAll('[data-ltab]').forEach(function (b) { b.addEventListener('click', function () { state.learnSub = b.getAttribute('data-ltab'); render(); }); });
    if (state.tab === 'learn' && state.learnSub === 'labs' && global.PHYS11_LABS) global.PHYS11_LABS.bind(main, function () { render(); });
    var lq = main.querySelector('#learn-q'); if (lq) lq.addEventListener('input', function () { state.learnQ = lq.value; render(); var x = document.getElementById('learn-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    main.querySelectorAll('[data-lch]').forEach(function (b) { b.addEventListener('click', function () { state.learnCh = b.getAttribute('data-lch'); render(); }); });
    main.querySelectorAll('[data-tog-l]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-tog-l'); state.openLesson = state.openLesson === id ? null : id; render(); }); });
    main.querySelectorAll('[data-mark-l]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-mark-l'); state.doneLessons[id] = !state.doneLessons[id]; writeJson('done_lessons', state.doneLessons); touchStreak(); render(); }); });
    main.querySelectorAll('[data-prac-ch]').forEach(function (b) { b.addEventListener('click', function () { state.pMode = 'chunk'; state.pCh = b.getAttribute('data-prac-ch'); state.pChunk = 0; navigate('practice', null); }); });
    main.querySelectorAll('[data-open-plab]').forEach(function (b) { b.addEventListener('click', function () { if (global.PHYS11_LABS) global.PHYS11_LABS.setMode(b.getAttribute('data-open-plab')); state.learnSub = 'labs'; render(); }); });

    // Practice
    main.querySelectorAll('[data-pm]').forEach(function (b) { b.addEventListener('click', function () { state.pMode = b.getAttribute('data-pm'); state.pChunk = 0; render(); }); });
    var pch = main.querySelector('#p-ch'); if (pch) pch.addEventListener('change', function () { state.pCh = pch.value; state.pChunk = 0; render(); });
    var pty = main.querySelector('#p-ty'); if (pty) pty.addEventListener('change', function () { state.pType = pty.value; state.pChunk = 0; render(); });
    var pgc = main.querySelector('#p-gch'); if (pgc) pgc.addEventListener('change', function () { state.pGenCh = pgc.value; state.pList = []; state.pAns = {}; state.pChk = {}; render(); });
    var prg = main.querySelector('#p-regen'); if (prg) prg.addEventListener('click', function () { state.pList = []; state.pAns = {}; state.pChk = {}; render(); });
    var pp = main.querySelector('#p-prev'); if (pp) pp.addEventListener('click', function () { state.pChunk = Math.max(0, state.pChunk - 1); render(); });
    var pn = main.querySelector('#p-next'); if (pn) pn.addEventListener('click', function () { state.pChunk++; render(); });

    // Shared question events
    main.querySelectorAll('[data-q-mcq]').forEach(function (b) { b.addEventListener('click', function () {
      var c = findQ(b.getAttribute('data-q-mcq')); if (!c) return;
      var o = Number(b.getAttribute('data-opt'));
      if (c.t === 'ex') { state.examSession.answers[c.q.id] = o; saveDraft(); }
      else if (c.t === 'fc') state.fcDynAns = o;
      else if (c.t === 'dg') state.diagAns[c.q.id] = o;
      else state.pAns[c.q.id] = o;
      render();
    }); });
    main.querySelectorAll('[data-q-tf]').forEach(function (b) { b.addEventListener('click', function () {
      var c = findQ(b.getAttribute('data-q-tf')); if (!c) return;
      var lbl = b.getAttribute('data-lbl'), val = b.getAttribute('data-val') === 'true';
      if (c.t === 'fc') { if (!state.fcDynAns || typeof state.fcDynAns !== 'object') state.fcDynAns = {}; state.fcDynAns[lbl] = val; }
      else { var st = c.t === 'ex' ? state.examSession.answers : state.pAns; if (!st[c.q.id] || typeof st[c.q.id] !== 'object') st[c.q.id] = {}; st[c.q.id][lbl] = val; if (c.t === 'ex') saveDraft(); }
      render();
    }); });
    main.querySelectorAll('[data-q-sa]').forEach(function (inp) { inp.addEventListener('input', function () {
      var c = findQ(inp.getAttribute('data-q-sa')); if (!c) return;
      if (c.t === 'ex') { state.examSession.answers[c.q.id] = inp.value; saveDraft(); }
      else if (c.t === 'fc') state.fcDynAns = inp.value;
      else if (c.t === 'dg') state.diagAns[c.q.id] = inp.value;
      else state.pAns[c.q.id] = inp.value;
    }); });
    main.querySelectorAll('[data-hint-q]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-hint-q'); state.pHint[id] = !state.pHint[id]; render(); }); });
    main.querySelectorAll('[data-chk-q]').forEach(function (b) { b.addEventListener('click', function () {
      var c = findQ(b.getAttribute('data-chk-q')); if (!c) return;
      var q = c.q, a = c.t === 'fc' ? state.fcDynAns : state.pAns[q.id], res;
      if (q.type === 'mcq') { if (a == null) { showToast('Hãy chọn 1 đáp án.'); return; } res = { ok: a === q.answer }; recordAttempt(q, res.ok); }
      else if (q.type === 'true_false') { var tf = scoreTF(q.statements, a); res = { ok: tf.matched === 4, matched: tf.matched, points: tf.points }; recordAttempt(q, res.ok); }
      else if (q.type === 'short_answer') { var sa = checkSA(a, q.answer, q.tolerance); if (sa.invalid) { showToast(sa.message); return; } res = sa; recordAttempt(q, sa.ok); }
      else res = { ok: true };
      if (c.t === 'fc') state.fcDynRes = res; else state.pChk[q.id] = res;
      render();
    }); });
    main.querySelectorAll('[data-reroll-q]').forEach(function (b) { b.addEventListener('click', function () {
      if (!global.PHYS11_ENGINE) return;
      var id = b.getAttribute('data-reroll-q'), list = getPracticeList(), idx = list.findIndex(function (x) { return x.id === id; });
      if (idx < 0) return;
      var nq = global.PHYS11_ENGINE.reroll(list[idx]); if (!nq) return;
      delete state.pAns[id]; delete state.pChk[id];
      if (state.pMode === 'generated') state.pList[idx] = nq;
      else { state.pMode = 'generated'; state.pGenCh = list[idx].chapterId; state.pList = global.PHYS11_ENGINE.chapterBatch(list[idx].chapterId, 5); state.pList[0] = nq; }
      render();
    }); });

    // Exam
    var er = main.querySelector('#ex-resume'); if (er) er.addEventListener('click', function () { var d = readJson('exam_draft', null); if (d) startExam(d.title, d.minutes, d.questions, { examCode: d.examCode, answers: d.answers, flags: d.flags, idx: d.idx, rem: d.rem }); });
    var edc = main.querySelector('#ex-discard'); if (edc) edc.addEventListener('click', function () { localStorage.removeItem(PFX + 'exam_draft'); render(); });
    main.querySelectorAll('[data-oex]').forEach(function (b) { b.addEventListener('click', function () { var oe = getExams().find(function (x) { return x.id === b.getAttribute('data-oex'); }); if (oe) startExam(oe.number + ' · ' + oe.title, oe.minutes, oe.questions); }); });
    var ep = main.querySelector('#ex-preset'); if (ep) ep.addEventListener('change', function () { state.examPreset = ep.value; });
    var ea = main.querySelector('#ex-auto'); if (ea) ea.addEventListener('click', function () { var ex = global.PHYS11_ENGINE.composePreset(state.examPreset); if (ex) startExam(ex.title, ex.minutes, ex.questions, { examCode: ex.code }); });
    var eo = main.querySelector('#ex-open-code'); if (eo) eo.addEventListener('click', function () { var ex = global.PHYS11_ENGINE.composeFromCode(main.querySelector('#ex-code').value); if (!ex) { showToast('Mã đề không hợp lệ (#VL11-E8492A).'); return; } startExam(ex.title, ex.minutes, ex.questions, { examCode: ex.code }); });
    var epv = main.querySelector('#ex-prev'); if (epv) epv.addEventListener('click', function () { state.examSession.idx = Math.max(0, state.examSession.idx - 1); saveDraft(); render(); });
    var enx = main.querySelector('#ex-next'); if (enx) enx.addEventListener('click', function () { state.examSession.idx = Math.min(state.examSession.questions.length - 1, state.examSession.idx + 1); saveDraft(); render(); });
    var efl = main.querySelector('#ex-flag'); if (efl) efl.addEventListener('click', function () { var q = state.examSession.questions[state.examSession.idx]; state.examSession.flags[q.id] = !state.examSession.flags[q.id]; saveDraft(); render(); });
    main.querySelectorAll('[data-pal]').forEach(function (b) { b.addEventListener('click', function () { state.examSession.idx = Number(b.getAttribute('data-pal')); saveDraft(); render(); }); });
    var esb = main.querySelector('#ex-submit'); if (esb) esb.addEventListener('click', function () { if (global.confirm('Nộp bài và chấm điểm ngay?')) submitExam(); });
    var eex = main.querySelector('#ex-exit'); if (eex) eex.addEventListener('click', function () { state.examSession = null; render(); updateFabs(); });
    var epr = main.querySelector('#ex-print'); if (epr && global.HUB11) epr.addEventListener('click', function () { global.HUB11.printExamA4(state.examSession.title, state.examSession.questions, { minutes: state.examSession.minutes, examCode: state.examSession.examCode, includeKey: false }); });
    var eprk = main.querySelector('#ex-print-k'); if (eprk && global.HUB11) eprk.addEventListener('click', function () { global.HUB11.printExamA4(state.examSession.title, state.examSession.questions, { minutes: state.examSession.minutes, examCode: state.examSession.examCode, includeKey: true }); });
    main.querySelectorAll('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-copy'); if (navigator.clipboard) navigator.clipboard.writeText(c).catch(function () {}); showToast('Đã sao chép mã ' + c); }); });

    // Formulas & Flashcard & Diagnostic & Sprint & Study Guide & Profile
    var fq = main.querySelector('#fm-q'); if (fq) fq.addEventListener('input', function () { state.fmQ = fq.value; render(); var x = document.getElementById('fm-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    main.querySelectorAll('[data-fmch]').forEach(function (b) { b.addEventListener('click', function () { state.fmCh = b.getAttribute('data-fmch'); render(); }); });
    var fso = main.querySelector('#fm-star-only'); if (fso) fso.addEventListener('click', function () { state.fmStarOnly = !state.fmStarOnly; render(); });
    main.querySelectorAll('[data-star]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-star'); state.fmStars[id] = !state.fmStars[id]; writeJson('formula_stars', state.fmStars); render(); }); });
    main.querySelectorAll('[data-fcm]').forEach(function (b) { b.addEventListener('click', function () { state.fcMode = b.getAttribute('data-fcm'); render(); }); });
    var fce = main.querySelector('#fc-el'); if (fce) fce.addEventListener('click', function () { state.fcFlip = !state.fcFlip; fce.classList.toggle('is-flipped', state.fcFlip); renderMath(fce); });
    var fck = main.querySelector('#fc-known'); if (fck) fck.addEventListener('click', function () { var c = state.fcQueue[state.fcIdx]; if (c) { state.fcStatus[c.id] = 'known'; writeJson('fc_status', state.fcStatus); touchStreak(); state.fcIdx = (state.fcIdx + 1) % state.fcQueue.length; state.fcFlip = false; render(); } });
    var fcf = main.querySelector('#fc-forgot'); if (fcf) fcf.addEventListener('click', function () { var c = state.fcQueue[state.fcIdx]; if (c) { state.fcStatus[c.id] = 'forgot'; writeJson('fc_status', state.fcStatus); touchStreak(); state.fcIdx = (state.fcIdx + 1) % state.fcQueue.length; state.fcFlip = false; render(); } });
    var fcr = main.querySelector('#fc-reroll'); if (fcr) fcr.addEventListener('click', function () { state.fcDynQ = global.PHYS11_ENGINE.reroll(state.fcDynQ); state.fcDynAns = null; state.fcDynRes = null; render(); });
    var fcn = main.querySelector('#fc-nextdyn'); if (fcn) fcn.addEventListener('click', function () { state.fcDynQ = global.PHYS11_ENGINE.generate({ type: ['mcq', 'true_false', 'short_answer'][Math.floor(Math.random() * 3)] }); state.fcDynAns = null; state.fcDynRes = null; render(); });
    var dgp = main.querySelector('#dg-prev'); if (dgp) dgp.addEventListener('click', function () { state.diagIdx = Math.max(0, state.diagIdx - 1); render(); });
    var dgn = main.querySelector('#dg-next'); if (dgn) dgn.addEventListener('click', function () { if (state.diagIdx >= (global.PHYS11_DIAGNOSTIC || []).length - 1) state.diagDone = true; else state.diagIdx++; render(); });
    main.querySelectorAll('[data-sp]').forEach(function (chk) { chk.addEventListener('change', function () { state.sprintDone[chk.getAttribute('data-sp')] = chk.checked; writeJson('sprint_done', state.sprintDone); touchStreak(); }); });
    var sgf = main.querySelector('#sg-file'); if (sgf) sgf.addEventListener('change', function () {
      Array.prototype.forEach.call(sgf.files || [], addSgFile);
    });
    var sgr = main.querySelector('#sg-rot'); if (sgr) sgr.addEventListener('click', function () { state.sgRot = (state.sgRot + 90) % 360; render(); });
    var sgzi = main.querySelector('#sg-zin'); if (sgzi) sgzi.addEventListener('click', function () { state.sgZoom = Math.min(200, state.sgZoom + 25); render(); });
    var sgzo = main.querySelector('#sg-zout'); if (sgzo) sgzo.addEventListener('click', function () { state.sgZoom = Math.max(50, state.sgZoom - 25); render(); });
    var sgc = main.querySelector('#sg-clr'); if (sgc) sgc.addEventListener('click', function () { state.sgPages = []; writeJson('sg_pages', []); render(); });
    var sgk = main.querySelector('#sg-save-key'); if (sgk) sgk.addEventListener('click', function () { state.sgKey = main.querySelector('#sg-key').value; writeJson('sg_key', state.sgKey); showToast('Đã lưu khóa đáp án offline.'); });
    if (global.HUB11 && state.tab === 'profile') global.HUB11.bindPomodoro(main, showToast);
    var pfe = main.querySelector('#pf-exp'); if (pfe) pfe.addEventListener('click', function () {
      var d = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PFX) === 0) d[k] = localStorage.getItem(k); }
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'vatli11-backup.json'; a.click();
    });
    var pfh = main.querySelector('#pf-exp-hub'); if (pfh && global.HUB11) pfh.addEventListener('click', function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([global.HUB11.exportEcosystemJson()], { type: 'application/json' })); a.download = 'lop11-backup-4mon.json'; a.click();
    });
    var pfr = main.querySelector('#pf-rst'); if (pfr) pfr.addEventListener('click', function () {
      if (!global.confirm('Xóa toàn bộ tiến độ Vật Lí 11?')) return;
      var del = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PFX) === 0) del.push(k); }
      del.forEach(function (k) { localStorage.removeItem(k); }); location.reload();
    });
  }

  function addSgFile(f) {
    var rd = new FileReader();
    rd.onload = function () {
      state.sgPages.push(String(rd.result));
      try { writeJson('sg_pages', state.sgPages); } catch (e) { showToast('Bộ nhớ ảnh gần đầy.'); }
      render();
    };
    rd.readAsDataURL(f);
  }

  function init() {
    var swB = document.getElementById('subject-switcher-btn'), swD = document.getElementById('subject-dropdown');
    swB.addEventListener('click', function () { var o = swD.classList.toggle('hidden') === false; swB.setAttribute('aria-expanded', String(o)); document.getElementById('font-popover').classList.add('hidden'); });
    document.getElementById('switch-current').addEventListener('click', function () { swD.classList.add('hidden'); });
    var fB = document.getElementById('btn-font-menu'), fP = document.getElementById('font-popover'), fG = document.getElementById('font-grid');
    function drawF() {
      var cur = global.HUB11 ? global.HUB11.getFontScale() : '1';
      fG.innerHTML = FONT_OPTS.map(function (o) { return '<button type="button" class="font-chip ' + (o.v === cur ? 'is-active' : '') + '" data-fv="' + o.v + '">' + o.px + 'px</button>'; }).join('');
      fG.querySelectorAll('[data-fv]').forEach(function (b) { b.addEventListener('click', function () { if (global.HUB11) global.HUB11.setFontScale(b.getAttribute('data-fv')); drawF(); }); });
    }
    drawF();
    fB.addEventListener('click', function () { fP.classList.toggle('hidden'); swD.classList.add('hidden'); });
    document.getElementById('btn-theme-toggle').addEventListener('click', function () { if (global.HUB11) global.HUB11.toggleTheme(); if (state.tab === 'learn' && state.learnSub === 'labs' && global.PHYS11_LABS) global.PHYS11_LABS.draw(); });
    document.getElementById('btn-open-tools').addEventListener('click', function () { document.getElementById('phys-float').classList.add('hidden'); document.getElementById('phys-modal').classList.remove('hidden'); if (global.PHYS11_TOOLS) global.PHYS11_TOOLS.render(document.getElementById('phys-modal-body'), toolsCallbacks()); });
    document.getElementById('btn-close-tools').addEventListener('click', function () { document.getElementById('phys-modal').classList.add('hidden'); });
    var pf = document.getElementById('phys-fab'), pFl = document.getElementById('phys-float'), pFb = document.getElementById('phys-float-body');
    pf.addEventListener('click', function () { var hid = pFl.classList.toggle('hidden'); if (!hid && global.PHYS11_TOOLS) global.PHYS11_TOOLS.render(pFb, toolsCallbacks()); });
    document.getElementById('phys-float-expand').addEventListener('click', function () { pFl.classList.add('hidden'); document.getElementById('phys-modal').classList.remove('hidden'); if (global.PHYS11_TOOLS) global.PHYS11_TOOLS.render(document.getElementById('phys-modal-body'), toolsCallbacks()); });
    document.getElementById('phys-float-close').addEventListener('click', function () { pFl.classList.add('hidden'); });
    if (global.MATH11_CASIO) global.MATH11_CASIO.setupFloatingDrag(pFl, document.getElementById('phys-float-handle'));

    // Ctrl+V paste support on Study Guide
    document.addEventListener('paste', function (e) {
      if (state.subView !== 'study_guide' || !e.clipboardData) return;
      Array.prototype.forEach.call(e.clipboardData.items || [], function (it) {
        if (it.type && it.type.indexOf('image/') === 0) { var f = it.getAsFile(); if (f) addSgFile(f); }
      });
    });

    // Scratchpad
    var sf = document.getElementById('scratchpad-fab'), ov = document.getElementById('scratchpad-overlay'), cv = document.getElementById('scratchpad-canvas');
    var drawing = false, cur = null;
    sf.addEventListener('click', function () { ov.classList.remove('hidden'); redrawScratch(); });
    document.getElementById('scratchpad-close').addEventListener('click', function () { ov.classList.add('hidden'); });
    document.getElementById('scratchpad-clear').addEventListener('click', function () { state.scratchStrokes[scratchKey()] = []; redrawScratch(); });
    document.getElementById('scratchpad-undo').addEventListener('click', function () { (state.scratchStrokes[scratchKey()] || []).pop(); redrawScratch(); });
    document.getElementById('scratchpad-eraser').addEventListener('click', function () { state.scratchErasing = !state.scratchErasing; });
    document.querySelectorAll('.ink-swatch').forEach(function (b) { b.addEventListener('click', function () { state.scratchErasing = false; state.scratchColor = b.getAttribute('data-ink'); }); });
    cv.addEventListener('pointerdown', function (e) { drawing = true; var r = cv.getBoundingClientRect(); cur = { color: state.scratchColor, erase: state.scratchErasing, points: [[e.clientX - r.left, e.clientY - r.top]] }; (state.scratchStrokes[scratchKey()] = state.scratchStrokes[scratchKey()] || []).push(cur); });
    cv.addEventListener('pointermove', function (e) { if (!drawing || !cur) return; var r = cv.getBoundingClientRect(); cur.points.push([e.clientX - r.left, e.clientY - r.top]); redrawScratch(); });
    cv.addEventListener('pointerup', function () { drawing = false; cur = null; });

    document.addEventListener('click', function (e) {
      if (!document.getElementById('subject-switcher-wrap').contains(e.target)) swD.classList.add('hidden');
      if (!document.getElementById('header-actions').contains(e.target)) fP.classList.add('hidden');
    });
    renderNav(); render(); updateFabs();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);

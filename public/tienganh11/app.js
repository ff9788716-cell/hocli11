/*
 * Tiếng Anh 11 · Global Success (10 Units · 4 Reviews) — Vanilla SPA (6 tab)
 * Prefix localStorage riêng: eng11_gs_ (đồng bộ hub11_global_ qua window.HUB11).
 * Đề 50 phút chuẩn 2025+: 40 câu × 0.25đ = 10.0 điểm.
 */
(function (global) {
  'use strict';

  var LS = 'eng11_gs_';
  function readJson(k, fb) { try { var r = localStorage.getItem(LS + k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function writeJson(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmtScore(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ','); }
  function todayIso() { return new Date().toISOString().slice(0, 10); }
  function daysLeft(iso) {
    if (!iso) return null;
    var t = new Date(iso + 'T00:00:00').getTime();
    var n = new Date(todayIso() + 'T00:00:00').getTime();
    return Math.ceil((t - n) / 86400000);
  }
  function showToast(msg) {
    var el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.classList.add('hidden'); }, 2200);
  }
  function icon(name, size) {
    size = size || 18;
    var m = {
      home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
      learn: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      practice: '<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
      exam: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
      grammar: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      profile: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
    };
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (m[name] || '') + '</svg>';
  }

  function getSyllabus() { return global.ENG11_DATA || []; }
  function getBank() {
    var out = [];
    getSyllabus().forEach(function (u) { (u.practice || []).forEach(function (q) { out.push(q); }); });
    return out;
  }
  function getVocab() { return (global.ENG11_VOCAB && global.ENG11_VOCAB.items) || []; }
  function getGrammar() { return global.ENG11_GRAMMAR || { topics: [], endings: [], stressRules: [], unitPronunciation: [], communication: [], writingGuides: [] }; }

  var state = {
    tab: 'home', subView: null,
    examDate: readJson('exam_date', (global.HUB11 && global.HUB11.getTargetExamDate()) || ''),
    streak: readJson('streak', { count: 0, last: '' }),
    doneItems: readJson('done_items', {}),
    attempts: readJson('attempts', {}),
    mistakes: readJson('mistakes', {}),
    mistakeSnaps: readJson('mistake_snaps', {}),
    stars: readJson('stars', {}),
    fcStatus: readJson('fc_status', {}),
    examHistory: readJson('exam_history', []),
    sgPages: readJson('sg_pages', []),
    sgKey: readJson('sg_key', ''),
    // UI states
    learnSub: 'units', learnSem: 'all', learnQ: '', openItem: null,
    pMode: 'chunk', pUnit: 'all', pType: 'all', pGenUnit: 'u1', pChunk: 0, pList: [], pAns: {}, pChk: {},
    grSub: 'topics', grQ: '', grStarOnly: false,
    fcIdx: 0, fcFlip: false, fcUnit: 'all', fcMode: 'cards', fcSpellIn: '', fcSpellChk: false, fcRwQ: null, fcRwAns: '', fcRwChk: false,
    dgAns: {}, dgDone: false,
    examSession: null, examTimer: null, exCodeIn: ''
  };

  function touchStreak() {
    var t = todayIso();
    if (state.streak.last === t) return;
    var y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    state.streak.count = state.streak.last === y ? (state.streak.count || 0) + 1 : 1;
    state.streak.last = t;
    writeJson('streak', state.streak);
    if (global.HUB11) global.HUB11.touchGlobalStreak();
  }
  function unitStats() {
    var out = {};
    for (var i = 1; i <= 10; i++) out['u' + i] = { ok: 0, total: 0 };
    Object.keys(state.attempts).forEach(function (qid) {
      var a = state.attempts[qid];
      if (a && a.ch && out[a.ch]) { out[a.ch].total += a.t || 1; out[a.ch].ok += a.ok || 0; }
    });
    return out;
  }
  function isCorrectQ(q, val) {
    if (q.type === 'rewrite') {
      return global.ENG11_ENGINE ? global.ENG11_ENGINE.checkRewrite(val, q.acceptedAnswers) : false;
    }
    return Number(val) === Number(q.answer);
  }
  function recordAttempt(q, ok) {
    var cur = state.attempts[q.id] || { ok: 0, t: 0, ch: q.chapterId };
    cur.t++; if (ok) cur.ok++;
    state.attempts[q.id] = cur; writeJson('attempts', state.attempts);
    if (ok) {
      if (state.mistakes[q.id] != null) {
        state.mistakes[q.id]++;
        if (state.mistakes[q.id] >= 2) { delete state.mistakes[q.id]; delete state.mistakeSnaps[q.id]; }
      }
    } else {
      state.mistakes[q.id] = 0;
      if (q.isGenerated) state.mistakeSnaps[q.id] = q;
    }
    writeJson('mistakes', state.mistakes); writeJson('mistake_snaps', state.mistakeSnaps);
    touchStreak();
  }
  function scoreExam(qs, ansMap) {
    var okCount = 0;
    qs.forEach(function (q) { if (isCorrectQ(q, ansMap[q.id])) okCount++; });
    var total = qs.length ? (okCount / qs.length) * 10 : 0;
    return { ok: okCount, totalQ: qs.length, score: Math.min(10, total) };
  }

  function renderNav() {
    var items = [
      ['home', 'Trang chủ', 'home'], ['learn', 'Học', 'learn'],
      ['practice', 'Luyện', 'practice'], ['exam', 'Thi', 'exam'],
      ['grammar', 'Ngữ pháp', 'grammar'], ['profile', 'Tôi', 'profile']
    ];
    var ul = document.getElementById('bottom-nav-list');
    if (!ul) return;
    ul.innerHTML = items.map(function (it) {
      return '<li><button type="button" class="bottom-nav-btn ' + (state.tab === it[0] && !state.subView ? 'is-active' : '') + '" data-nav="' + it[0] + '">' +
        icon(it[2], 19) + '<span>' + it[1] + '</span></button></li>';
    }).join('');
    ul.querySelectorAll('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-nav');
        if (state.examSession && t !== 'exam' && !global.confirm('Bạn đang làm bài thi. Chuyển tab? (Bài đã tự lưu nháp)')) return;
        navigate(t, null);
      });
    });
  }
  function updateFabs() {
    var show = state.tab === 'practice' || (state.tab === 'exam' && state.examSession) || state.subView === 'diagnostic';
    var sf = document.getElementById('scratchpad-fab'), ef = document.getElementById('eng-fab');
    if (sf) sf.classList.toggle('hidden', !show);
    if (ef) ef.classList.toggle('hidden', !show);
  }
  function navigate(tab, sub) {
    state.tab = tab; state.subView = sub || null;
    renderNav(); render(); updateFabs(); window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderHome() {
    var ed = state.examDate || '', dl = daysLeft(ed);
    var doneCnt = getSyllabus().filter(function (x) { return state.doneItems[x.id]; }).length;
    var pct = Math.round((doneCnt / Math.max(1, getSyllabus().length)) * 100);
    return '<div class="stack-md">' +
      '<section class="card stack-md">' +
        '<div class="row-between" style="flex-wrap:wrap; gap:8px;">' +
          '<div><h1 class="page-title">Tiếng Anh 11 · Global Success</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">10 Units, 4 Reviews, TTS phát âm offline &amp; đề thi 40 câu chuẩn 2025+.</p></div>' +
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
          '<span style="text-align:left;"><span class="cta-hero-sub">Cụm 5 câu · Trắc nghiệm &amp; Viết lại</span><strong class="cta-hero-main">Bắt đầu luyện tập</strong></span>' +
          icon('arrow', 20) +
        '</button>' +
      '</section>' +

      '<section class="bento-grid">' +
        '<button type="button" class="bento-card" data-bento="exam"><span class="bento-icon">' + icon('exam', 20) + '</span><span><span class="bento-title" style="display:block;">Đề ôn tập 50p</span><span class="bento-sub">40 câu chuẩn 2025+ &amp; tự tạo</span></span></button>' +
        '<button type="button" class="bento-card" data-bento="sprint"><span class="bento-icon">' + icon('clock', 20) + '</span><span><span class="bento-title" style="display:block;">Lộ trình 7 ngày</span><span class="bento-sub">Phân bổ Units theo ngày thi</span></span></button>' +
        '<button type="button" class="bento-card" data-bento="flashcard"><span class="bento-icon">' + icon('layers', 20) + '</span><span><span class="bento-title" style="display:block;">Thẻ ghi nhớ</span><span class="bento-sub">TTS, chính tả &amp; viết lại câu</span></span></button>' +
        '<button type="button" class="bento-card" data-bento="diagnostic"><span class="bento-icon">' + icon('compass', 20) + '</span><span><span class="bento-title" style="display:block;">Kiểm tra nền tảng</span><span class="bento-sub">Rà soát 18 câu cơ bản</span></span></button>' +
      '</section>' +

      '<button type="button" class="banner-card" id="btn-open-sg">' +
        '<span class="row" style="gap:10px; min-width:0; text-align:left;"><span class="bento-icon">' + icon('image', 20) + '</span><span><span class="bento-title" style="display:block;">Dán ảnh đề cương của lớp để học ngay</span><span class="bento-sub">Chụp/Ctrl+V nhiều trang · Phiếu trả lời &amp; tự chấm offline</span></span></span>' +
        icon('arrow', 18) +
      '</button>' +

      '<section class="stack-sm">' +
        '<div class="row-between"><h2 class="section-title">Chương trình cả năm (10 Units · 4 Reviews)</h2><button type="button" class="btn btn-subtle btn-sm" id="btn-view-all">Xem 14 mục</button></div>' +
        '<div class="card-subtle row-between text-xs"><span>Tiến độ hoàn thành</span><strong class="tabular-nums">' + doneCnt + '/14 (' + pct + '%)</strong></div>' +
        '<div class="syllabus-grid">' + getSyllabus().map(function (it) {
          var dn = !!state.doneItems[it.id];
          return '<button type="button" class="chapter-card" data-open-item="' + it.id + '">' +
            '<div class="row-between"><span class="badge ' + (it.kind === 'review' ? 'badge-warn' : 'badge-brand') + '">' + esc(it.semester) + '</span><span class="text-xs font-semibold text-muted">' + (dn ? 'Xong' : 'Chưa xong') + '</span></div>' +
            '<div class="bento-title">' + esc(it.title) + '</div>' +
            '<div class="bento-sub">' + esc(it.subtitle) + '</div>' +
          '</button>';
        }).join('') + '</div>' +
      '</section>' +
    '</div>';
  }

  function renderLearn() {
    var top = '<div class="stack-md"><div class="row-between" style="flex-wrap:wrap; gap:8px;"><h1 class="page-title">Global Success &amp; Phòng Đọc/Nghe</h1>' +
      '<div class="segmented" style="width:230px;"><button type="button" class="seg-btn ' + (state.learnSub === 'units' ? 'is-active' : '') + '" data-ltab="units">10U + 4R</button><button type="button" class="seg-btn ' + (state.learnSub === 'studio' ? 'is-active' : '') + '" data-ltab="studio">Đọc &amp; Nghe</button></div></div>';
    if (state.learnSub === 'studio') {
      return top + (global.ENG11_STUDIO ? global.ENG11_STUDIO.renderHtml() : '') + '</div>';
    }
    var q = state.learnQ.trim().toLowerCase();
    var list = getSyllabus().filter(function (it) {
      if (state.learnSem !== 'all' && it.semester !== state.learnSem) return false;
      return !q || (it.title + ' ' + it.subtitle).toLowerCase().indexOf(q) !== -1;
    });
    return top +
      '<input id="learn-q" class="input" placeholder="Tìm Unit, ngữ pháp, chủ đề..." value="' + esc(state.learnQ) + '">' +
      '<div class="chip-scroll"><button type="button" class="chip ' + (state.learnSem === 'all' ? 'is-active' : '') + '" data-lsem="all">Tất cả (14)</button>' +
      '<button type="button" class="chip ' + (state.learnSem === 'HK I' ? 'is-active' : '') + '" data-lsem="HK I">HK I</button>' +
      '<button type="button" class="chip ' + (state.learnSem === 'HK II' ? 'is-active' : '') + '" data-lsem="HK II">HK II</button></div>' +
      '<div class="stack-sm">' + list.map(function (it) {
        var open = state.openItem === it.id, done = !!state.doneItems[it.id];
        return '<div class="accordion">' +
          '<button type="button" class="accordion-head" data-tog-l="' + it.id + '"><span style="text-align:left;"><strong class="text-sm">' + esc(it.title) + '</strong><br><span class="text-xs text-muted">' + esc(it.subtitle) + '</span></span>' +
          '<span class="row" style="gap:6px;">' + (done ? '<span class="badge badge-success">Xong</span>' : '') + '<span class="text-xs">' + (open ? 'Đóng' : 'Mở') + '</span></span></button>' +
          (open ? '<div class="accordion-body stack-sm">' +
            (it.sections || []).map(function (sec) { return '<div class="card-subtle text-xs stack-xs"><strong>' + esc(sec.k) + '</strong><div>' + sec.body + '</div></div>'; }).join('') +
            '<div class="trap-box text-xs"><strong>Lỗi hay mất điểm:</strong> ' + esc(it.trap) + '</div>' +
            '<div class="row-wrap">' +
              '<button type="button" class="btn ' + (done ? 'btn-subtle' : 'btn-primary') + ' btn-sm" data-mark-l="' + it.id + '">' + (done ? 'Đã hoàn thành' : 'Đánh dấu đã học') + '</button>' +
              (it.unitNum ? '<button type="button" class="btn btn-secondary btn-sm" data-open-st="' + it.unitNum + '">Mở Đọc/Nghe Unit ' + it.unitNum + '</button>' : '') +
              (it.unitNum ? '<button type="button" class="btn btn-subtle btn-sm" data-prac-u="u' + it.unitNum + '">Luyện Unit ' + it.unitNum + '</button>' : '') +
            '</div></div>' : '') +
        '</div>';
      }).join('') + '</div></div>';
  }

  function renderQBody(q, ans, checked, prefix) {
    var html = '';
    if (q.section) html += '<div class="text-xs text-muted font-semibold">' + esc(q.section) + '</div>';
    if (q.passage) html += '<div class="card-subtle text-xs" style="line-height:1.6; max-height:150px; overflow-y:auto;">' + esc(q.passage) + '</div>';
    html += '<div class="text-sm font-semibold" style="white-space:pre-line; line-height:1.55;">' + esc(q.stem) + '</div>';
    if (q.type === 'rewrite') {
      html += '<input type="text" class="input" data-ans-rw="' + q.id + '" value="' + esc(ans || '') + '" placeholder="Gõ câu viết lại (don\'t = do not)...">';
    } else {
      html += '<div class="stack-xs">' + (q.options || []).map(function (o, i) {
        var cls = 'option-btn';
        if (ans === i) cls += ' is-selected';
        if (checked) { if (i === q.answer) cls += ' is-correct'; else if (ans === i) cls += ' is-wrong'; }
        return '<button type="button" class="' + cls + '" data-ans-mcq="' + q.id + ':' + i + '"><span class="option-key">' + 'ABCD'.charAt(i) + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    }
    if (checked) {
      var ok = isCorrectQ(q, ans);
      html += '<div class="' + (ok ? 'solution-box' : 'trap-box') + ' text-xs stack-xs"><strong>' + (ok ? 'Chính xác!' : (q.type === 'rewrite' ? 'Gợi ý: ' + esc((q.acceptedAnswers || [])[0] || '') : 'Chưa đúng — xem giải thích:')) + '</strong>' +
        '<div>' + esc(q.explanation) + '</div>' + (q.trap ? '<div><em>Lưu ý:</em> ' + esc(q.trap) + '</div>' : '') + '</div>';
    } else if (prefix === 'p' && q.hint) {
      html += '<details class="card-subtle text-xs"><summary style="cursor:pointer;">Gợi ý nhanh</summary><div style="margin-top:4px;">' + esc(q.hint) + '</div></details>';
    }
    return html;
  }

  function getPracticeList() {
    if (state.pMode === 'adaptive' || state.pMode === 'gen') {
      if (!state.pList.length && global.ENG11_ENGINE) {
        state.pList = state.pMode === 'adaptive' ? global.ENG11_ENGINE.adaptiveBatch(5, unitStats()) : global.ENG11_ENGINE.unitBatch(state.pGenUnit, 5);
      }
      return state.pList;
    }
    if (state.pMode === 'mistakes') {
      var bank = getBank();
      return Object.keys(state.mistakes).map(function (id) { return state.mistakeSnaps[id] || bank.find(function (q) { return q.id === id; }); }).filter(Boolean);
    }
    return getBank().filter(function (q) {
      if (state.pUnit !== 'all' && q.chapterId !== state.pUnit) return false;
      if (state.pType !== 'all' && q.type !== state.pType) return false;
      return true;
    });
  }

  function renderPractice() {
    var list = getPracticeList(), mCnt = Object.keys(state.mistakes).length;
    var slice = (state.pMode === 'adaptive' || state.pMode === 'gen') ? list : list.slice(state.pChunk * 5, state.pChunk * 5 + 5);
    return '<div class="stack-md"><h1 class="page-title">Luyện tập Tiếng Anh 11</h1>' +
      '<div class="segmented segmented-4">' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'chunk' ? 'is-active' : '') + '" data-pm="chunk">Cụm 5 câu</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'adaptive' ? 'is-active' : '') + '" data-pm="adaptive">Thích ứng</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'gen' ? 'is-active' : '') + '" data-pm="gen">Tự sinh</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'mistakes' ? 'is-active' : '') + '" data-pm="mistakes">Câu sai (' + mCnt + ')</button>' +
      '</div>' +
      (state.pMode === 'chunk' ? '<div class="calc-grid-2"><select id="p-u" class="select"><option value="all">Tất cả Units</option>' + [1,2,3,4,5,6,7,8,9,10].map(function (u) { return '<option value="u' + u + '"' + (state.pUnit === 'u' + u ? ' selected' : '') + '>Unit ' + u + '</option>'; }).join('') + '</select>' +
        '<select id="p-ty" class="select"><option value="all">Tất cả dạng</option><option value="mcq"' + (state.pType === 'mcq' ? ' selected' : '') + '>Trắc nghiệm</option><option value="rewrite"' + (state.pType === 'rewrite' ? ' selected' : '') + '>Viết lại câu</option></select></div>' : '') +
      (state.pMode === 'gen' ? '<div class="row-between" style="gap:8px;"><select id="p-gu" class="select" style="flex:1;">' + [1,2,3,4,5,6,7,8,9,10].map(function (u) { return '<option value="u' + u + '"' + (state.pGenUnit === 'u' + u ? ' selected' : '') + '>Unit ' + u + '</option>'; }).join('') + '</select><button type="button" class="btn btn-primary btn-sm" id="p-regen">Sinh 5 câu mới</button></div>' : '') +
      (state.pMode === 'adaptive' ? '<div class="row-between"><span class="text-xs text-muted">Ưu tiên sinh câu ở Unit bạn hay sai.</span><button type="button" class="btn btn-primary btn-sm" id="p-regen">Lô 5 câu mới</button></div>' : '') +
      (slice.length ? slice.map(function (q, i) {
        return '<article class="card stack-sm"><div class="row-between"><span class="badge badge-brand">Câu ' + (state.pChunk * 5 + i + 1) + ' · ' + esc(q.chapterId.toUpperCase()) + '</span><span class="badge">' + esc(q.type === 'rewrite' ? 'Viết lại' : 'MCQ') + '</span></div>' +
          renderQBody(q, state.pAns[q.id], !!state.pChk[q.id], 'p') +
          '<div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" data-chk-p="' + q.id + '">Kiểm tra</button>' +
          (global.ENG11_ENGINE ? '<button type="button" class="btn btn-subtle btn-sm" data-reroll="' + q.id + '">Đổi câu khác</button>' : '') + '</div></article>';
      }).join('') : '<div class="card text-sm text-muted">Không có câu hỏi phù hợp.</div>') +
      ((state.pMode === 'chunk' || state.pMode === 'mistakes') && list.length > 5
        ? '<div class="row-between"><button type="button" class="btn btn-secondary btn-sm" id="p-prev"' + (state.pChunk === 0 ? ' disabled' : '') + '>Cụm trước</button><span class="text-xs tabular-nums">Trang ' + (state.pChunk + 1) + '/' + Math.ceil(list.length / 5) + '</span><button type="button" class="btn btn-secondary btn-sm" id="p-next"' + ((state.pChunk + 1) * 5 >= list.length ? ' disabled' : '') + '>Cụm sau</button></div>' : '') +
    '</div>';
  }

  function startExamSession(obj) {
    clearInterval(state.examTimer);
    state.examSession = {
      id: obj.id || ('ex_' + Date.now()), title: obj.title, minutes: obj.minutes || 50,
      examCode: obj.code || '', questions: obj.questions,
      ans: obj.ans || {}, flags: obj.flags || {}, idx: obj.idx || 0,
      remainSec: obj.remainSec != null ? obj.remainSec : (obj.minutes || 50) * 60,
      submitted: false, result: null
    };
    writeJson('exam_draft', state.examSession);
    state.examTimer = setInterval(function () {
      if (!state.examSession || state.examSession.submitted) { clearInterval(state.examTimer); return; }
      state.examSession.remainSec = Math.max(0, state.examSession.remainSec - 1);
      var el = document.getElementById('ex-clock');
      if (el) {
        var m = Math.floor(state.examSession.remainSec / 60), s = state.examSession.remainSec % 60;
        el.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }
      if (state.examSession.remainSec % 10 === 0) writeJson('exam_draft', state.examSession);
      if (state.examSession.remainSec === 0) submitExam();
    }, 1000);
    state.tab = 'exam'; state.subView = null; renderNav(); render(); updateFabs();
  }
  function submitExam() {
    var ex = state.examSession;
    if (!ex || ex.submitted) return;
    clearInterval(state.examTimer);
    ex.submitted = true;
    ex.result = scoreExam(ex.questions, ex.ans);
    ex.questions.forEach(function (q) { recordAttempt(q, isCorrectQ(q, ex.ans[q.id])); });
    state.examHistory.unshift({ date: todayIso(), title: ex.title, score: Math.round(ex.result.score * 100) / 100 });
    state.examHistory = state.examHistory.slice(0, 20);
    writeJson('exam_history', state.examHistory);
    writeJson('exam_draft', null);
    render();
  }

  function renderExam() {
    var ex = state.examSession;
    if (!ex) {
      var draft = readJson('exam_draft', null);
      var fixed = global.ENG11_EXAMS || [];
      var presets = global.ENG11_ENGINE ? Object.keys(global.ENG11_ENGINE.PRESETS).filter(function (k) { return k !== 'Z'; }) : [];
      return '<div class="stack-md"><h1 class="page-title">Phòng thi Tiếng Anh 11 (2025+)</h1>' +
        (draft ? '<div class="card row-between" style="border-color:var(--color-warn); flex-wrap:wrap; gap:8px;"><div><strong class="text-sm">Có bài thi đang làm dở</strong><div class="text-xs text-muted">' + esc(draft.title) + '</div></div><div class="row" style="gap:6px;"><button type="button" class="btn btn-primary btn-sm" id="ex-resume">Làm tiếp</button><button type="button" class="btn btn-subtle btn-sm" id="ex-discard">Hủy nháp</button></div></div>' : '') +
        '<section class="stack-sm"><h2 class="section-title">4 Đề chuẩn 50 phút (40 câu = 10 điểm)</h2><p class="text-xs text-muted" style="margin:0;">1. Notice/Leaflet Cloze (12) · 2. Arrangement (5) · 3. Clause Cloze (5) · 4. Reading (8+10)</p><div class="syllabus-grid">' +
          fixed.map(function (f) { return '<div class="card stack-xs"><strong class="text-sm">' + esc(f.title) + '</strong><span class="text-xs text-muted">' + esc(f.subtitle) + '</span><button type="button" class="btn btn-primary btn-sm" data-start-fixed="' + f.id + '">Vào phòng thi</button></div>'; }).join('') +
        '</div></section>' +
        '<section class="stack-sm"><h2 class="section-title">Sinh đề mới vô hạn (#TA11-XXXXXX)</h2><div class="syllabus-grid">' +
          presets.map(function (k) { var p = global.ENG11_ENGINE.PRESETS[k]; return '<div class="card stack-xs"><strong class="text-sm">' + esc(p.title) + '</strong><span class="text-xs text-muted">' + p.minutes + ' phút · ' + p.count + ' câu</span><button type="button" class="btn btn-secondary btn-sm" data-start-preset="' + k + '">Sinh đề mới</button></div>'; }).join('') +
        '</div>' +
        '<div class="card stack-xs"><strong class="text-sm">Mở lại bằng Mã đề 6 ký tự</strong><div class="row" style="gap:8px;"><input id="ex-code-in" class="input" placeholder="VD: #TA11-E2B4K9" value="' + esc(state.exCodeIn) + '" style="flex:1;"><button type="button" class="btn btn-primary btn-sm" id="ex-open-code">Mở lại</button></div></div></section></div>';
    }
    if (ex.submitted && ex.result) {
      var r = ex.result;
      return '<div class="stack-md"><div class="card stack-sm"><div class="row-between"><h1 class="page-title">Kết quả bài thi</h1><span class="badge badge-brand tabular-nums" style="font-size:1rem;">' + fmtScore(r.score) + ' / 10</span></div>' +
        '<div class="text-sm">' + esc(ex.title) + ' · Đúng <strong>' + r.ok + '/' + r.totalQ + '</strong> câu</div>' +
        '<div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" id="ex-exit">Về danh sách đề</button><button type="button" class="btn btn-secondary btn-sm" id="ex-print-k">In đề + Đáp án A4</button></div></div>' +
        '<div class="stack-sm">' + ex.questions.map(function (q, i) { return '<article class="card stack-xs"><div class="badge">Câu ' + (i + 1) + '</div>' + renderQBody(q, ex.ans[q.id], true, 'e') + '</article>'; }).join('') + '</div></div>';
    }
    var q = ex.questions[ex.idx], mm = Math.floor(ex.remainSec / 60), ss = ex.remainSec % 60;
    var pal = ex.questions.map(function (qq, i) {
      var done = ex.ans[qq.id] != null && ex.ans[qq.id] !== '';
      return '<button type="button" class="palette-btn ' + (i === ex.idx ? 'is-current' : '') + (done ? ' is-done' : '') + (ex.flags[qq.id] ? ' is-flagged' : '') + '" data-ex-jmp="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    return '<div class="stack-md"><div class="card stack-xs">' +
      '<div class="row-between" style="flex-wrap:wrap; gap:6px;"><strong class="text-sm">' + esc(ex.title) + '</strong><span class="badge badge-warn tabular-nums" id="ex-clock">' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0') + '</span></div>' +
      '<div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" id="ex-submit">Nộp bài</button><button type="button" class="btn btn-secondary btn-sm" id="ex-print">In đề A4</button>' +
      (ex.examCode ? '<button type="button" class="btn btn-subtle btn-sm" data-copy="' + esc(ex.examCode) + '">Chép mã ' + esc(ex.examCode) + '</button>' : '') +
      '<button type="button" class="btn btn-subtle btn-sm" id="ex-exit">Tạm thoát</button></div></div>' +
      '<article class="card stack-sm"><div class="row-between"><span class="badge badge-brand">Câu ' + (ex.idx + 1) + '/' + ex.questions.length + '</span><button type="button" class="btn ' + (ex.flags[q.id] ? 'btn-danger' : 'btn-subtle') + ' btn-sm" id="ex-flag">' + (ex.flags[q.id] ? 'Đã gắn cờ' : 'Phân vân') + '</button></div>' + renderQBody(q, ex.ans[q.id], false, 'e') + '</article>' +
      '<div class="row-between" style="padding-right:56px;"><button type="button" class="btn btn-secondary" id="ex-prev"' + (ex.idx === 0 ? ' disabled' : '') + '>Trước</button><button type="button" class="btn btn-secondary" id="ex-next"' + (ex.idx >= ex.questions.length - 1 ? ' disabled' : '') + '>Tiếp</button></div>' +
      '<div class="card stack-xs"><span class="text-xs font-bold text-muted">Bảng câu hỏi (' + ex.questions.length + ' câu)</span><div class="palette-grid">' + pal + '</div></div></div>';
  }

  function renderGrammar() {
    var g = getGrammar(), q = state.grQ.trim().toLowerCase(), body = '';
    if (state.grSub === 'topics') {
      body = (g.topics || []).filter(function (t) {
        if (state.grStarOnly && !state.stars['gt_' + t.id]) return false;
        return !q || (t.title + ' ' + t.tip).toLowerCase().indexOf(q) !== -1;
      }).map(function (t) {
        var st = !!state.stars['gt_' + t.id];
        return '<div class="card stack-xs"><div class="row-between"><strong class="text-sm">' + esc(t.title) + '</strong><button type="button" class="btn btn-subtle btn-sm" data-star="gt_' + t.id + '" style="' + (st ? 'color:var(--color-warn); border-color:var(--color-warn);' : '') + '">' + icon('star', 14) + '</button></div>' +
          '<ul class="text-xs" style="margin:0; padding-left:18px;">' + t.formulas.map(function (f) { return '<li><strong>' + esc(f.label) + ':</strong> ' + esc(f.rule) + '</li>'; }).join('') + '</ul>' +
          '<div class="solution-box text-xs"><strong>Mẹo:</strong> ' + esc(t.tip) + '</div>' +
          '<div class="trap-box text-xs"><strong>Bẫy:</strong> ' + esc(t.trap) + '</div></div>';
      }).join('');
    } else if (state.grSub === 'phon') {
      body = '<div class="card stack-xs"><strong class="text-sm">Phát âm đuôi -s/-es, -ed, c/ch</strong>' + (g.endings || []).map(function (e) { return '<div class="text-xs" style="border-top:1px dashed var(--border-subtle); padding-top:6px;"><strong>' + esc(e.title) + ':</strong> ' + esc(e.rule) + '</div>'; }).join('') + '</div>' +
        '<div class="card stack-xs"><strong class="text-sm">Quy tắc trọng âm</strong>' + (g.stressRules || []).map(function (s) { return '<div class="text-xs" style="border-top:1px dashed var(--border-subtle); padding-top:6px;"><strong>' + esc(s.label) + ':</strong> ' + esc(s.rule) + '</div>'; }).join('') + '</div>' +
        '<div class="card stack-xs"><strong class="text-sm">Ngữ điệu 10 Units</strong>' + (g.unitPronunciation || []).map(function (u) { return '<div class="text-xs"><strong>' + esc(u.unit) + ':</strong> ' + esc(u.note) + '</div>'; }).join('') + '</div>';
    } else if (state.grSub === 'comm') {
      body = '<div class="card stack-xs"><strong class="text-sm">Mẫu giao tiếp thường gặp</strong>' + (g.communication || []).map(function (c) { return '<div class="text-xs" style="border-top:1px dashed var(--border-subtle); padding-top:6px;"><strong>' + esc(c.situation) + ':</strong> ' + esc(c.ask) + '<br><em>Đáp:</em> ' + esc(c.reply) + '</div>'; }).join('') + '</div>';
    } else {
      body = getVocab().filter(function (v) { return !q || (v.word + ' ' + v.mean).toLowerCase().indexOf(q) !== -1; }).slice(0, 60).map(function (v) {
        return '<div class="card-subtle row-between" style="padding:8px 10px;"><div><strong class="text-sm">' + esc(v.word) + '</strong> <span class="text-xs text-muted">' + esc(v.ipa) + '</span><div class="text-xs">' + esc(v.mean) + '</div></div><button type="button" class="btn btn-subtle btn-sm" data-spk="' + esc(v.word) + '">Nghe</button></div>';
      }).join('');
    }
    return '<div class="stack-md"><div class="row-between"><h1 class="page-title">Ngữ pháp &amp; Từ vựng</h1>' + (state.grSub === 'topics' ? '<button type="button" class="btn ' + (state.grStarOnly ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="gr-star-only">Đã gắn sao</button>' : '') + '</div>' +
      '<div class="segmented segmented-4">' +
        '<button type="button" class="seg-btn ' + (state.grSub === 'topics' ? 'is-active' : '') + '" data-grs="topics">Ngữ pháp</button>' +
        '<button type="button" class="seg-btn ' + (state.grSub === 'phon' ? 'is-active' : '') + '" data-grs="phon">Ngữ âm</button>' +
        '<button type="button" class="seg-btn ' + (state.grSub === 'comm' ? 'is-active' : '') + '" data-grs="comm">Giao tiếp</button>' +
        '<button type="button" class="seg-btn ' + (state.grSub === 'vocab' ? 'is-active' : '') + '" data-grs="vocab">Từ vựng</button>' +
      '</div>' +
      ((state.grSub === 'topics' || state.grSub === 'vocab') ? '<input id="gr-q" class="input" placeholder="Tìm nhanh..." value="' + esc(state.grQ) + '">' : '') +
      '<div class="stack-sm">' + (body || '<div class="card text-sm text-muted">Không có kết quả.</div>') + '</div></div>';
  }

  function renderProfile() {
    var vc = getVocab(), kn = vc.filter(function (c) { return state.fcStatus[c.id] === 'known'; }).length;
    var doneCnt = getSyllabus().filter(function (x) { return state.doneItems[x.id]; }).length;
    return '<div class="stack-md"><h1 class="page-title">Tiến độ &amp; Cá nhân</h1>' +
      '<div class="lab-stats"><div class="stat-tile"><div class="stat-label">Streak</div><div class="stat-value">' + (state.streak.count || 0) + ' ngày</div></div><div class="stat-tile"><div class="stat-label">Bài xong</div><div class="stat-value">' + doneCnt + '/14</div></div><div class="stat-tile"><div class="stat-label">Từ đã thuộc</div><div class="stat-value">' + kn + '</div></div><div class="stat-tile"><div class="stat-label">Câu sai</div><div class="stat-value">' + Object.keys(state.mistakes).length + '</div></div></div>' +
      (global.HUB11 ? global.HUB11.renderPomodoroCard() : '') +
      '<div class="card stack-sm"><h2 class="section-title">Sao lưu JSON</h2><div class="row-wrap"><button type="button" class="btn btn-secondary btn-sm" id="pf-exp">Xuất Tiếng Anh 11</button>' + (global.HUB11 ? '<button type="button" class="btn btn-primary btn-sm" id="pf-exp-hub">Sao lưu cả 4 môn (.json)</button>' : '') + '<button type="button" class="btn btn-danger btn-sm" id="pf-rst">Xóa dữ liệu Anh</button></div></div></div>';
  }

  function renderFlashcard() {
    var all = getVocab().filter(function (v) { return state.fcUnit === 'all' || String(v.unit) === state.fcUnit; });
    var cur = all[state.fcIdx % Math.max(1, all.length)];
    return '<div class="stack-md"><div class="row-between" style="flex-wrap:wrap; gap:6px;"><button type="button" class="btn btn-subtle btn-sm" data-back="1">Về Trang chủ</button>' +
      '<div class="segmented" style="grid-template-columns:repeat(3, 1fr); width:235px;"><button type="button" class="seg-btn ' + (state.fcMode === 'cards' ? 'is-active' : '') + '" data-fcm="cards" style="font-size:0.72rem;">Thẻ 3D</button><button type="button" class="seg-btn ' + (state.fcMode === 'spell' ? 'is-active' : '') + '" data-fcm="spell" style="font-size:0.72rem;">Chính tả</button><button type="button" class="seg-btn ' + (state.fcMode === 'rw' ? 'is-active' : '') + '" data-fcm="rw" style="font-size:0.72rem;">Viết lại</button></div></div>' +
      (state.fcMode === 'rw'
        ? (function () {
            if (!state.fcRwQ && global.ENG11_ENGINE) state.fcRwQ = global.ENG11_ENGINE.generate({ type: 'rewrite' });
            var q = state.fcRwQ, ok = state.fcRwChk && q && global.ENG11_ENGINE.checkRewrite(state.fcRwAns, q.acceptedAnswers);
            return '<div class="card stack-sm"><div class="row-between"><strong class="text-sm">Biến đổi câu đồng nghĩa</strong><button type="button" class="btn btn-secondary btn-sm" id="fc-rw-new">Đổi câu</button></div>' +
              (q ? '<div class="text-sm">' + esc(q.stem) + '</div><input id="fc-rw-in" class="input" value="' + esc(state.fcRwAns) + '" placeholder="Gõ câu viết lại..."><button type="button" class="btn btn-primary btn-sm" id="fc-rw-chk">Kiểm tra</button>' +
              (state.fcRwChk ? '<div class="' + (ok ? 'solution-box' : 'trap-box') + ' text-xs"><strong>' + (ok ? 'Chính xác!' : 'Đáp án: ' + esc(q.acceptedAnswers[0])) + '</strong><br>' + esc(q.explanation) + '</div>' : '') : '') + '</div>';
          })()
        : state.fcMode === 'spell' && cur
          ? (function () {
              var ok = state.fcSpellChk && state.fcSpellIn.trim().toLowerCase() === cur.word.toLowerCase();
              return '<div class="card stack-sm"><div class="text-xs text-muted">' + esc(cur.ipa) + '</div><div class="text-sm font-semibold">' + esc(cur.mean) + '</div><input id="fc-sp-in" class="input" value="' + esc(state.fcSpellIn) + '" placeholder="Gõ từ tiếng Anh..."><div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" id="fc-sp-chk">Kiểm tra</button><button type="button" class="btn btn-subtle btn-sm" data-spk="' + esc(cur.word) + '">Nghe gợi ý</button><button type="button" class="btn btn-secondary btn-sm" id="fc-next">Từ tiếp</button></div>' +
                (state.fcSpellChk ? '<div class="' + (ok ? 'solution-box' : 'trap-box') + ' text-xs">' + (ok ? 'Chính xác!' : 'Từ đúng: <strong>' + esc(cur.word) + '</strong>') + '</div>' : '') + '</div>';
            })()
          : (cur ? '<div class="flashcard-scene"><div class="flashcard-inner ' + (state.fcFlip ? 'is-flipped' : '') + '" id="fc-flip">' +
              '<div class="flashcard-face"><span class="badge badge-brand">' + esc(cur.pos) + '</span><div class="text-sm font-semibold" style="margin-top:12px;">' + esc(cur.word) + '</div><div class="text-xs text-muted">' + esc(cur.ipa) + '</div><button type="button" class="btn btn-subtle btn-sm" data-spk="' + esc(cur.word) + '" style="margin-top:8px;">Nghe</button></div>' +
              '<div class="flashcard-face flashcard-back"><span class="badge badge-success">Nghĩa</span><div class="text-sm" style="margin-top:12px;">' + esc(cur.mean) + '</div></div>' +
            '</div></div>' +
            '<div class="row-between"><button type="button" class="btn btn-secondary btn-sm" id="fc-prev">Trước</button><div class="row" style="gap:6px;"><button type="button" class="btn btn-danger btn-sm" data-fcst="hard">Hay quên</button><button type="button" class="btn btn-primary btn-sm" data-fcst="known">Đã thuộc</button></div><button type="button" class="btn btn-secondary btn-sm" id="fc-next">Sau</button></div>' : '')) + '</div>';
  }

  function renderSprint() {
    var todo = getSyllabus().filter(function (it) { return !state.doneItems[it.id]; });
    var days = []; for (var i = 0; i < 7; i++) days.push({ d: i + 1, items: [] });
    todo.forEach(function (it, idx) { days[idx % 7].items.push(it); });
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back="1">Về Trang chủ</button><h1 class="page-title">Lộ trình 7 ngày</h1></div>' +
      days.map(function (dy) { return '<div class="card stack-xs"><strong class="text-sm">Ngày ' + dy.d + ' (' + dy.items.length + ' mục)</strong>' + (dy.items.length ? dy.items.map(function (it) { return '<div class="text-xs text-muted">· ' + esc(it.title) + '</div>'; }).join('') : '<div class="text-xs text-muted">Ôn câu sai &amp; luyện nghe.</div>') + '</div>'; }).join('') + '</div>';
  }

  function renderDiag() {
    var qs = global.ENG11_DIAGNOSTIC || [];
    var score = state.dgDone ? qs.filter(function (q) { return Number(state.dgAns[q.id]) === Number(q.answer); }).length : 0;
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back="1">Về Trang chủ</button><h1 class="page-title">Kiểm tra nền tảng (18 câu)</h1></div>' +
      (state.dgDone ? '<div class="card"><strong class="text-sm">Kết quả: ' + score + '/18 câu đúng</strong></div>' : '') +
      qs.map(function (q, i) { return '<article class="card stack-xs"><span class="badge badge-brand">Câu ' + (i + 1) + ' · ' + esc(q.chapterId.toUpperCase()) + '</span>' + renderQBody(q, state.dgAns[q.id], state.dgDone, 'd') + '</article>'; }).join('') +
      (!state.dgDone ? '<button type="button" class="btn btn-primary" id="dg-sub">Chấm điểm 18 câu</button>' : '<button type="button" class="btn btn-secondary" id="dg-rst">Làm lại</button>') + '</div>';
  }

  function renderSG() {
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back="1">Về Trang chủ</button><h1 class="page-title">Đề cương ảnh offline</h1></div>' +
      '<div class="card stack-xs"><label class="text-xs font-semibold">Tải ảnh / chụp đề cương (hoặc bấm Ctrl+V để dán trực tiếp)</label><input type="file" id="sg-file" accept="image/*" multiple class="input"><div class="stack-sm">' +
      state.sgPages.map(function (p, i) { return '<div class="card-subtle stack-xs"><div class="row-between"><span class="text-xs">Trang ' + (i + 1) + '</span><div class="row" style="gap:4px;"><button type="button" class="btn btn-subtle btn-sm" data-sg-rot="' + i + '">Xoay</button><button type="button" class="btn btn-danger btn-sm" data-sg-del="' + i + '">Xóa</button></div></div><img src="' + p.data + '" style="width:100%; border-radius:8px; transform:rotate(' + (p.rot || 0) + 'deg);" alt="Đề cương trang ' + (i + 1) + '"></div>'; }).join('') +
      '</div></div>' +
      '<div class="card stack-xs"><strong class="text-sm">Khóa đáp án nhanh</strong><input id="sg-key" class="input" value="' + esc(state.sgKey) + '" placeholder="VD: ABCDABCD"><button type="button" class="btn btn-primary btn-sm" id="sg-save-key">Lưu khóa đáp án</button></div></div>';
  }

  function render() {
    var main = document.getElementById('main-view');
    if (!main) return;
    if (state.subView === 'flashcard') main.innerHTML = renderFlashcard();
    else if (state.subView === 'sprint') main.innerHTML = renderSprint();
    else if (state.subView === 'diagnostic') main.innerHTML = renderDiag();
    else if (state.subView === 'study_guide') main.innerHTML = renderSG();
    else if (state.tab === 'home') main.innerHTML = renderHome();
    else if (state.tab === 'learn') main.innerHTML = renderLearn();
    else if (state.tab === 'practice') main.innerHTML = renderPractice();
    else if (state.tab === 'exam') main.innerHTML = renderExam();
    else if (state.tab === 'grammar') main.innerHTML = renderGrammar();
    else if (state.tab === 'profile') main.innerHTML = renderProfile();
    bindMain(main);
  }

  function toolsCallbacks() {
    return {
      showToast: showToast,
      onDockFloat: function () {
        document.getElementById('eng-modal').classList.add('hidden');
        var fl = document.getElementById('eng-float'), fb = document.getElementById('eng-float-body');
        if (fl && fb && global.ENG11_TOOLS) { fl.classList.remove('hidden'); global.ENG11_TOOLS.render(fb, toolsCallbacks()); }
      }
    };
  }

  function findQ(id) {
    if (state.subView === 'diagnostic') { var d = (global.ENG11_DIAGNOSTIC || []).find(function (x) { return x.id === id; }); if (d) return { t: 'dg', q: d }; }
    if (state.tab === 'exam' && state.examSession) { var e = state.examSession.questions.find(function (x) { return x.id === id; }); if (e) return { t: 'ex', q: e }; }
    var p = getPracticeList().find(function (x) { return x.id === id; });
    return p ? { t: 'pr', q: p } : null;
  }

  function addSgFile(file) {
    var fr = new FileReader();
    fr.onload = function () {
      state.sgPages.push({ data: fr.result, rot: 0 });
      try { writeJson('sg_pages', state.sgPages); } catch (e) { showToast('Bộ nhớ ảnh gần đầy.'); }
      render();
    };
    fr.readAsDataURL(file);
  }

  function bindMain(main) {
    main.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { navigate('home', null); }); });
    var ed = main.querySelector('#home-exam-date');
    if (ed) ed.addEventListener('change', function () { state.examDate = ed.value; writeJson('exam_date', state.examDate); if (global.HUB11) global.HUB11.setTargetExamDate(state.examDate); render(); });
    var cta = main.querySelector('#cta-start'); if (cta) cta.addEventListener('click', function () { state.pMode = 'chunk'; navigate('practice', null); });
    main.querySelectorAll('[data-bento]').forEach(function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-bento'); navigate(t === 'exam' ? 'exam' : 'home', t === 'exam' ? null : t); }); });
    var osg = main.querySelector('#btn-open-sg'); if (osg) osg.addEventListener('click', function () { navigate('home', 'study_guide'); });
    var va = main.querySelector('#btn-view-all'); if (va) va.addEventListener('click', function () { state.learnSub = 'units'; state.learnSem = 'all'; navigate('learn', null); });
    main.querySelectorAll('[data-open-item]').forEach(function (b) { b.addEventListener('click', function () { state.learnSub = 'units'; state.openItem = b.getAttribute('data-open-item'); navigate('learn', null); }); });
    main.querySelectorAll('[data-spk]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); if (global.ENG11_TOOLS) global.ENG11_TOOLS.speak(b.getAttribute('data-spk')); }); });

    // Learn
    main.querySelectorAll('[data-ltab]').forEach(function (b) { b.addEventListener('click', function () { state.learnSub = b.getAttribute('data-ltab'); render(); }); });
    if (state.tab === 'learn' && state.learnSub === 'studio' && global.ENG11_STUDIO) global.ENG11_STUDIO.bind(main, function () { render(); });
    var lq = main.querySelector('#learn-q'); if (lq) lq.addEventListener('input', function () { state.learnQ = lq.value; render(); var x = document.getElementById('learn-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    main.querySelectorAll('[data-lsem]').forEach(function (b) { b.addEventListener('click', function () { state.learnSem = b.getAttribute('data-lsem'); render(); }); });
    main.querySelectorAll('[data-tog-l]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-tog-l'); state.openItem = state.openItem === id ? null : id; render(); }); });
    main.querySelectorAll('[data-mark-l]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-mark-l'); state.doneItems[id] = !state.doneItems[id]; writeJson('done_items', state.doneItems); touchStreak(); render(); }); });
    main.querySelectorAll('[data-open-st]').forEach(function (b) { b.addEventListener('click', function () { if (global.ENG11_STUDIO) global.ENG11_STUDIO.setUnit(Number(b.getAttribute('data-open-st'))); state.learnSub = 'studio'; render(); }); });
    main.querySelectorAll('[data-prac-u]').forEach(function (b) { b.addEventListener('click', function () { state.pMode = 'chunk'; state.pUnit = b.getAttribute('data-prac-u'); state.pChunk = 0; navigate('practice', null); }); });

    // Practice
    main.querySelectorAll('[data-pm]').forEach(function (b) { b.addEventListener('click', function () { state.pMode = b.getAttribute('data-pm'); state.pChunk = 0; render(); }); });
    var pu = main.querySelector('#p-u'); if (pu) pu.addEventListener('change', function () { state.pUnit = pu.value; state.pChunk = 0; render(); });
    var pty = main.querySelector('#p-ty'); if (pty) pty.addEventListener('change', function () { state.pType = pty.value; state.pChunk = 0; render(); });
    var pgu = main.querySelector('#p-gu'); if (pgu) pgu.addEventListener('change', function () { state.pGenUnit = pgu.value; state.pList = []; state.pAns = {}; state.pChk = {}; render(); });
    var prg = main.querySelector('#p-regen'); if (prg) prg.addEventListener('click', function () { state.pList = []; state.pAns = {}; state.pChk = {}; render(); });
    var pp = main.querySelector('#p-prev'); if (pp) pp.addEventListener('click', function () { state.pChunk = Math.max(0, state.pChunk - 1); render(); });
    var pn = main.querySelector('#p-next'); if (pn) pn.addEventListener('click', function () { state.pChunk++; render(); });

    main.querySelectorAll('[data-ans-mcq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sp = b.getAttribute('data-ans-mcq').split(':'), qid = sp[0], val = Number(sp[1]), info = findQ(qid);
        if (!info) return;
        if (info.t === 'pr') state.pAns[qid] = val;
        else if (info.t === 'ex' && state.examSession) { state.examSession.ans[qid] = val; writeJson('exam_draft', state.examSession); }
        else if (info.t === 'dg') state.dgAns[qid] = val;
        render();
      });
    });
    main.querySelectorAll('[data-ans-rw]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var qid = inp.getAttribute('data-ans-rw'), info = findQ(qid); if (!info) return;
        if (info.t === 'pr') state.pAns[qid] = inp.value;
      });
    });
    main.querySelectorAll('[data-chk-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        var qid = b.getAttribute('data-chk-p'), info = findQ(qid); if (!info) return;
        state.pChk[qid] = true; recordAttempt(info.q, isCorrectQ(info.q, state.pAns[qid])); render();
      });
    });
    main.querySelectorAll('[data-reroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        var qid = b.getAttribute('data-reroll'), info = findQ(qid); if (!info || !global.ENG11_ENGINE) return;
        var nq = global.ENG11_ENGINE.reroll(info.q); if (!nq) return;
        if (state.pMode === 'adaptive' || state.pMode === 'gen') { var idx = state.pList.findIndex(function (x) { return x.id === qid; }); if (idx >= 0) state.pList[idx] = nq; }
        else { state.pMode = 'gen'; state.pList = [nq]; }
        render();
      });
    });

    // Exam
    main.querySelectorAll('[data-start-fixed]').forEach(function (b) { b.addEventListener('click', function () { var f = (global.ENG11_EXAMS || []).find(function (x) { return x.id === b.getAttribute('data-start-fixed'); }); if (f) startExamSession(f); }); });
    main.querySelectorAll('[data-start-preset]').forEach(function (b) { b.addEventListener('click', function () { var p = global.ENG11_ENGINE.composePreset(b.getAttribute('data-start-preset')); if (p) startExamSession(p); }); });
    var exCode = main.querySelector('#ex-code-in'); if (exCode) exCode.addEventListener('input', function () { state.exCodeIn = exCode.value; });
    var exOpen = main.querySelector('#ex-open-code'); if (exOpen) exOpen.addEventListener('click', function () { var p = global.ENG11_ENGINE && global.ENG11_ENGINE.composeFromCode(state.exCodeIn); if (p) startExamSession(p); else showToast('Mã đề không hợp lệ (VD: #TA11-E2B4K9).'); });
    var eres = main.querySelector('#ex-resume'); if (eres) eres.addEventListener('click', function () { var d = readJson('exam_draft', null); if (d) startExamSession(d); });
    var edis = main.querySelector('#ex-discard'); if (edis) edis.addEventListener('click', function () { writeJson('exam_draft', null); render(); });
    var epr = main.querySelector('#ex-prev'); if (epr) epr.addEventListener('click', function () { state.examSession.idx = Math.max(0, state.examSession.idx - 1); render(); });
    var ene = main.querySelector('#ex-next'); if (ene) ene.addEventListener('click', function () { state.examSession.idx = Math.min(state.examSession.questions.length - 1, state.examSession.idx + 1); render(); });
    var efl = main.querySelector('#ex-flag'); if (efl) efl.addEventListener('click', function () { var q = state.examSession.questions[state.examSession.idx]; state.examSession.flags[q.id] = !state.examSession.flags[q.id]; writeJson('exam_draft', state.examSession); render(); });
    main.querySelectorAll('[data-ex-jmp]').forEach(function (b) { b.addEventListener('click', function () { state.examSession.idx = Number(b.getAttribute('data-ex-jmp')); render(); }); });
    var esb = main.querySelector('#ex-submit'); if (esb) esb.addEventListener('click', function () { if (global.confirm('Nộp bài và chấm điểm ngay?')) submitExam(); });
    var eex = main.querySelector('#ex-exit'); if (eex) eex.addEventListener('click', function () { state.examSession = null; render(); updateFabs(); });
    var eprt = main.querySelector('#ex-print'); if (eprt && global.HUB11) eprt.addEventListener('click', function () { global.HUB11.printExamA4(state.examSession.title, state.examSession.questions, { minutes: state.examSession.minutes, examCode: state.examSession.examCode, includeKey: false }); });
    var eprk = main.querySelector('#ex-print-k'); if (eprk && global.HUB11) eprk.addEventListener('click', function () { global.HUB11.printExamA4(state.examSession.title, state.examSession.questions, { minutes: state.examSession.minutes, examCode: state.examSession.examCode, includeKey: true }); });
    main.querySelectorAll('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { var txt = b.getAttribute('data-copy'); if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { showToast('Đã chép ' + txt); }); else showToast(txt); }); });

    // Grammar
    main.querySelectorAll('[data-grs]').forEach(function (b) { b.addEventListener('click', function () { state.grSub = b.getAttribute('data-grs'); render(); }); });
    var grq = main.querySelector('#gr-q'); if (grq) grq.addEventListener('input', function () { state.grQ = grq.value; render(); var x = document.getElementById('gr-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    var gso = main.querySelector('#gr-star-only'); if (gso) gso.addEventListener('click', function () { state.grStarOnly = !state.grStarOnly; render(); });
    main.querySelectorAll('[data-star]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-star'); state.stars[id] = !state.stars[id]; writeJson('stars', state.stars); render(); }); });

    // Flashcards
    main.querySelectorAll('[data-fcm]').forEach(function (b) { b.addEventListener('click', function () { state.fcMode = b.getAttribute('data-fcm'); render(); }); });
    var ffl = main.querySelector('#fc-flip'); if (ffl) ffl.addEventListener('click', function () { state.fcFlip = !state.fcFlip; ffl.classList.toggle('is-flipped', state.fcFlip); if (state.fcFlip && global.ENG11_TOOLS) { var c = getVocab()[state.fcIdx % Math.max(1, getVocab().length)]; if (c) global.ENG11_TOOLS.speak(c.word); } });
    var fpr = main.querySelector('#fc-prev'); if (fpr) fpr.addEventListener('click', function () { state.fcIdx = Math.max(0, state.fcIdx - 1); state.fcFlip = false; state.fcSpellIn = ''; state.fcSpellChk = false; render(); });
    var fne = main.querySelector('#fc-next'); if (fne) fne.addEventListener('click', function () { state.fcIdx++; state.fcFlip = false; state.fcSpellIn = ''; state.fcSpellChk = false; render(); });
    main.querySelectorAll('[data-fcst]').forEach(function (b) { b.addEventListener('click', function () { var c = getVocab()[state.fcIdx % Math.max(1, getVocab().length)]; if (c) { state.fcStatus[c.id] = b.getAttribute('data-fcst'); writeJson('fc_status', state.fcStatus); state.fcIdx++; state.fcFlip = false; render(); } }); });
    var fsi = main.querySelector('#fc-sp-in'); if (fsi) fsi.addEventListener('input', function () { state.fcSpellIn = fsi.value; });
    var fsc = main.querySelector('#fc-sp-chk'); if (fsc) fsc.addEventListener('click', function () { state.fcSpellChk = true; render(); });
    var frn = main.querySelector('#fc-rw-new'); if (frn) frn.addEventListener('click', function () { state.fcRwQ = global.ENG11_ENGINE.generate({ type: 'rewrite' }); state.fcRwAns = ''; state.fcRwChk = false; render(); });
    var fri = main.querySelector('#fc-rw-in'); if (fri) fri.addEventListener('input', function () { state.fcRwAns = fri.value; });
    var frc = main.querySelector('#fc-rw-chk'); if (frc) frc.addEventListener('click', function () { state.fcRwChk = true; render(); });

    // Diagnostic & SG
    var dgs = main.querySelector('#dg-sub'); if (dgs) dgs.addEventListener('click', function () { state.dgDone = true; touchStreak(); render(); });
    var dgr = main.querySelector('#dg-rst'); if (dgr) dgr.addEventListener('click', function () { state.dgDone = false; state.dgAns = {}; render(); });
    var sgf = main.querySelector('#sg-file'); if (sgf) sgf.addEventListener('change', function () { Array.from(sgf.files || []).forEach(addSgFile); });
    main.querySelectorAll('[data-sg-rot]').forEach(function (b) { b.addEventListener('click', function () { var i = Number(b.getAttribute('data-sg-rot')); state.sgPages[i].rot = ((state.sgPages[i].rot || 0) + 90) % 360; writeJson('sg_pages', state.sgPages); render(); }); });
    main.querySelectorAll('[data-sg-del]').forEach(function (b) { b.addEventListener('click', function () { state.sgPages.splice(Number(b.getAttribute('data-sg-del')), 1); writeJson('sg_pages', state.sgPages); render(); }); });
    var sgk = main.querySelector('#sg-save-key'); if (sgk) sgk.addEventListener('click', function () { state.sgKey = document.getElementById('sg-key').value.toUpperCase(); writeJson('sg_key', state.sgKey); showToast('Đã lưu khóa đáp án.'); });

    // Profile
    if (state.tab === 'profile' && global.HUB11) global.HUB11.bindPomodoro(main);
    var pfe = main.querySelector('#pf-exp'); if (pfe) pfe.addEventListener('click', function () {
      var data = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(LS) === 0) data[k] = localStorage.getItem(k); }
      var a = document.createElement('a'); a.download = 'tienganh11-backup.json'; a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.click();
    });
    var pfh = main.querySelector('#pf-exp-hub'); if (pfh && global.HUB11) pfh.addEventListener('click', function () { global.HUB11.downloadUnifiedBackup(); showToast('Đã tải bản sao lưu gộp 4 môn.'); });
    var pfr = main.querySelector('#pf-rst'); if (pfr) pfr.addEventListener('click', function () { if (global.confirm('Xóa toàn bộ tiến độ Tiếng Anh 11 trên máy?')) { Object.keys(localStorage).filter(function (k) { return k.indexOf(LS) === 0; }).forEach(function (k) { localStorage.removeItem(k); }); location.reload(); } });
  }

  function init() {
    var swBtn = document.getElementById('subject-switcher-btn'), swDd = document.getElementById('subject-dropdown');
    var fBtn = document.getElementById('btn-font-menu'), fPop = document.getElementById('font-popover');
    swBtn.addEventListener('click', function (e) { e.stopPropagation(); fPop.classList.add('hidden'); swDd.classList.toggle('hidden'); });
    document.getElementById('switch-current').addEventListener('click', function () { swDd.classList.add('hidden'); });
    fBtn.addEventListener('click', function (e) { e.stopPropagation(); swDd.classList.add('hidden'); fPop.classList.toggle('hidden'); });
    document.addEventListener('click', function () { swDd.classList.add('hidden'); fPop.classList.add('hidden'); });
    var fg = document.getElementById('font-grid');
    if (fg) {
      var scales = [['0.875', '14px'], ['0.9375', '15px'], ['1', '16px'], ['1.0625', '17px'], ['1.125', '18px'], ['1.25', '20px']];
      fg.innerHTML = scales.map(function (s) { return '<button type="button" class="font-chip" data-fsc="' + s[0] + '">' + s[1] + '</button>'; }).join('');
      fg.querySelectorAll('[data-fsc]').forEach(function (b) { b.addEventListener('click', function () { var sc = b.getAttribute('data-fsc'); document.documentElement.style.setProperty('--font-scale', sc); if (global.HUB11) global.HUB11.setFontScale(sc); document.getElementById('font-current-label').textContent = b.textContent; }); });
    }
    document.getElementById('btn-theme-toggle').addEventListener('click', function () { if (global.HUB11) global.HUB11.toggleTheme(); });
    document.getElementById('btn-open-tools').addEventListener('click', function () { document.getElementById('eng-float').classList.add('hidden'); document.getElementById('eng-modal').classList.remove('hidden'); if (global.ENG11_TOOLS) global.ENG11_TOOLS.render(document.getElementById('eng-modal-body'), toolsCallbacks()); });
    document.getElementById('btn-close-tools').addEventListener('click', function () { document.getElementById('eng-modal').classList.add('hidden'); });
    var ef = document.getElementById('eng-fab'), eFl = document.getElementById('eng-float'), eFb = document.getElementById('eng-float-body');
    ef.addEventListener('click', function () { var hid = eFl.classList.toggle('hidden'); if (!hid && global.ENG11_TOOLS) global.ENG11_TOOLS.render(eFb, toolsCallbacks()); });
    document.getElementById('eng-float-expand').addEventListener('click', function () { eFl.classList.add('hidden'); document.getElementById('eng-modal').classList.remove('hidden'); if (global.ENG11_TOOLS) global.ENG11_TOOLS.render(document.getElementById('eng-modal-body'), toolsCallbacks()); });
    document.getElementById('eng-float-close').addEventListener('click', function () { eFl.classList.add('hidden'); });
    if (global.MATH11_CASIO) global.MATH11_CASIO.setupFloatingDrag(eFl, document.getElementById('eng-float-handle'));

    document.addEventListener('paste', function (e) {
      if (state.subView !== 'study_guide' || !e.clipboardData) return;
      Array.from(e.clipboardData.items || []).forEach(function (it) {
        if (it.type && it.type.indexOf('image/') === 0) { var f = it.getAsFile(); if (f) addSgFile(f); }
      });
    });

    var sf = document.getElementById('scratchpad-fab'), ov = document.getElementById('scratchpad-overlay'), cv = document.getElementById('scratchpad-canvas');
    var inkColor = '#c2410c', drawing = false, cur = null, strokes = [];
    function redraw() {
      var r = cv.getBoundingClientRect();
      if (cv.width !== Math.round(r.width) || cv.height !== Math.round(r.height)) { cv.width = Math.round(r.width); cv.height = Math.round(r.height); }
      var ctx = cv.getContext('2d');
      ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#0f172a' : '#f8fafc';
      ctx.fillRect(0, 0, cv.width, cv.height);
      strokes.forEach(function (st) { ctx.strokeStyle = st.color; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); st.pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke(); });
    }
    sf.addEventListener('click', function () { ov.classList.remove('hidden'); redraw(); });
    document.getElementById('scratchpad-close').addEventListener('click', function () { ov.classList.add('hidden'); });
    document.getElementById('scratchpad-undo').addEventListener('click', function () { strokes.pop(); redraw(); });
    document.getElementById('scratchpad-clear').addEventListener('click', function () { strokes = []; redraw(); });
    document.getElementById('scratchpad-eraser').addEventListener('click', function () { inkColor = document.documentElement.classList.contains('dark') ? '#0f172a' : '#f8fafc'; });
    document.querySelectorAll('[data-ink]').forEach(function (sw) { sw.addEventListener('click', function () { inkColor = sw.getAttribute('data-ink'); document.querySelectorAll('[data-ink]').forEach(function (x) { x.classList.toggle('is-active', x === sw); }); }); });
    cv.addEventListener('pointerdown', function (e) { drawing = true; var r = cv.getBoundingClientRect(); cur = { color: inkColor, pts: [{ x: e.clientX - r.left, y: e.clientY - r.top }] }; strokes.push(cur); });
    cv.addEventListener('pointermove', function (e) { if (!drawing || !cur) return; var r = cv.getBoundingClientRect(); cur.pts.push({ x: e.clientX - r.left, y: e.clientY - r.top }); redraw(); });
    cv.addEventListener('pointerup', function () { drawing = false; cur = null; });
    cv.addEventListener('pointercancel', function () { drawing = false; cur = null; });

    renderNav(); render(); updateFabs();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * Hóa Học 11 · Kết nối tri thức (IUPAC, GDPT 2018) — Vanilla SPA (6 tab)
 * Prefix localStorage riêng: chem11_kntt_ (đồng bộ hub11_global_ qua window.HUB11).
 * Đề 50 phút chuẩn mới 28 câu: Phần I 18x0.25 (4.5đ) + Phần II 4x1.0 (4.0đ) + Phần III 6x0.25 (1.5đ) = 10.0đ.
 */
(function (global) {
  'use strict';

  var LS = 'chem11_kntt_';
  function readJson(k, fb) { try { var r = localStorage.getItem(LS + k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function writeJson(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(',', '.').replace(/[^0-9.\-]/g, '');
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }
  function fmtScore(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ','); }
  function tfPoints(c) { return c === 4 ? 1 : c === 3 ? 0.5 : c === 2 ? 0.25 : c === 1 ? 0.1 : 0; }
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
    size = size || 18;
    var m = {
      home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
      learn: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      practice: '<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
      exam: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
      eq: '<path d="M10 2v7.31L4.69 18.6A2 2 0 0 0 6.42 21.5h11.16a2 2 0 0 0 1.73-2.9L14 9.31V2"/><path d="M8.5 2h7"/>',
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

  function getChapters() { return global.CHEM11_DATA || []; }
  function getAllLessons() {
    var out = [];
    getChapters().forEach(function (ch) {
      ch.lessons.forEach(function (l) { out.push({ ch: ch, l: l }); });
    });
    return out;
  }
  function getBank() {
    var out = [];
    getChapters().forEach(function (ch) {
      ch.lessons.forEach(function (l) {
        (l.practice || []).forEach(function (q) { out.push(q); });
      });
    });
    return out;
  }
  function getEq() { return global.CHEM11_EQUATIONS || { oxidationScales: [], groups: [], chains: [], reagents: [], isomers: [] }; }
  function getFcList() { return global.CHEM11_FLASHCARDS || []; }

  var state = {
    tab: 'home', subView: null,
    examDate: readJson('exam_date', (global.HUB11 && global.HUB11.getTargetExamDate()) || ''),
    streak: readJson('streak', { count: 0, last: '' }),
    doneLessons: readJson('done_lessons', {}),
    attempts: readJson('attempts', {}),
    mistakes: readJson('mistakes', {}),
    mistakeSnaps: readJson('mistake_snaps', {}),
    eqStars: readJson('eq_stars', {}),
    fcStatus: readJson('fc_status', {}),
    examHistory: readJson('exam_history', []),
    sgPages: readJson('sg_pages', []),
    sgKey: readJson('sg_key', ''),
    // UI sub-states
    learnSub: 'lessons', learnCh: 'all', learnQ: '', openLesson: null,
    pMode: 'chunk', pCh: 'all', pType: 'all', pGenCh: 'ch1', pChunk: 0, pList: [], pAns: {}, pChk: {},
    eqSub: 'groups', eqQ: '', eqCh: 'all', eqStarOnly: false,
    fcIdx: 0, fcFlip: false, fcCh: 'all', fcMode: 'cards', fcDynQ: null, fcDynAns: null, fcDynChk: false,
    dgAns: {}, dgDone: false,
    examSession: null, examTimer: null, exCodeIn: '',
    custChs: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'], custMcq: 10, custTf: 2, custSa: 4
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
  function chPct(cid) {
    var ch = getChapters().find(function (c) { return c.id === cid; });
    if (!ch || !ch.lessons.length) return 0;
    var d = ch.lessons.filter(function (l) { return state.doneLessons[l.id]; }).length;
    return Math.round((d / ch.lessons.length) * 100);
  }
  function chStats() {
    var out = {};
    getChapters().forEach(function (c) { out[c.id] = { ok: 0, total: 0 }; });
    Object.keys(state.attempts).forEach(function (qid) {
      var a = state.attempts[qid];
      if (a && a.ch && out[a.ch]) { out[a.ch].total += a.t || 1; out[a.ch].ok += a.ok || 0; }
    });
    return out;
  }
  function recordAttempt(q, ok) {
    var cur = state.attempts[q.id] || { ok: 0, t: 0, ch: q.chapterId };
    cur.t++; if (ok) cur.ok++;
    state.attempts[q.id] = cur; writeJson('attempts', state.attempts);
    if (ok) {
      if (state.mistakes[q.id]) {
        state.mistakes[q.id] = (state.mistakes[q.id] || 0) + 1;
        if (state.mistakes[q.id] >= 2) { delete state.mistakes[q.id]; delete state.mistakeSnaps[q.id]; }
      }
    } else {
      state.mistakes[q.id] = 0;
      if (q.isGenerated) state.mistakeSnaps[q.id] = q;
    }
    writeJson('mistakes', state.mistakes); writeJson('mistake_snaps', state.mistakeSnaps);
    touchStreak();
  }
  function isCorrectQ(q, val) {
    if (q.type === 'mcq') return Number(val) === Number(q.answer);
    if (q.type === 'short_answer') {
      var u = num(val);
      return isFinite(u) && Math.abs(u - Number(q.answer)) <= Math.max(0.02, Number(q.tolerance || 0.02));
    }
    if (q.type === 'true_false') {
      var ok = 0;
      (q.statements || []).forEach(function (s, i) { if (val && val[i] === s.answer) ok++; });
      return ok === 4;
    }
    return false;
  }
  function scoreExam(qs, ansMap) {
    var p1 = 0, p2 = 0, p3 = 0, byCh = {};
    var is28 = qs.length >= 24;
    var saPt = is28 ? 0.25 : 0.5;
    qs.forEach(function (q) {
      var v = ansMap[q.id], ok = false;
      if (q.type === 'mcq') { ok = Number(v) === Number(q.answer); if (ok) p1 += 0.25; }
      else if (q.type === 'true_false') {
        var c = 0;
        (q.statements || []).forEach(function (s, i) { if (v && v[i] === s.answer) c++; });
        p2 += tfPoints(c); ok = c === 4;
      } else {
        var u = num(v);
        ok = isFinite(u) && Math.abs(u - Number(q.answer)) <= Math.max(0.02, Number(q.tolerance || 0.02));
        if (ok) p3 += saPt;
      }
      if (!byCh[q.chapterId]) byCh[q.chapterId] = { ok: 0, t: 0 };
      byCh[q.chapterId].t++; if (ok) byCh[q.chapterId].ok++;
    });
    return { p1: p1, p2: p2, p3: p3, total: Math.min(10, p1 + p2 + p3), byCh: byCh, is28: is28 };
  }

  function renderNav() {
    var items = [
      ['home', 'Trang chủ', 'home'], ['learn', 'Học', 'learn'],
      ['practice', 'Luyện', 'practice'], ['exam', 'Thi', 'exam'],
      ['equations', 'Sổ PTHH', 'eq'], ['profile', 'Tôi', 'profile']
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
    var sf = document.getElementById('scratchpad-fab'), cf = document.getElementById('chem-fab');
    if (sf) sf.classList.toggle('hidden', !show);
    if (cf) cf.classList.toggle('hidden', !show);
  }
  function navigate(tab, sub) {
    if (global.CHEM11_LABS) global.CHEM11_LABS.stopAnim();
    state.tab = tab; state.subView = sub || null;
    renderNav(); render(); updateFabs(); window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderHome() {
    var ed = state.examDate || '', dl = daysLeft(ed);
    return '<div class="stack-md">' +
      '<section class="card stack-md">' +
        '<div class="row-between" style="flex-wrap:wrap; gap:8px;">' +
          '<div><h1 class="page-title">Hóa Học 11 · Kết nối tri thức</h1>' +
          '<p class="text-sm text-muted" style="margin:4px 0 0;">Chuẩn danh pháp IUPAC · Chọn chuyên đề hoặc cụm 5 câu để bắt đầu.</p></div>' +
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
          '<span style="text-align:left;"><span class="cta-hero-sub">Cụm 5 câu · Đủ dạng bài</span><strong class="cta-hero-main">Bắt đầu luyện tập</strong></span>' +
          icon('arrow', 20) +
        '</button>' +
      '</section>' +

      '<section class="bento-grid">' +
        '<button type="button" class="bento-card" data-bento="exam"><span class="bento-icon">' + icon('exam', 20) + '</span><span><span class="bento-title" style="display:block;">Đề ôn tập 50p</span><span class="bento-sub">28 câu chuẩn mới &amp; tự tạo</span></span></button>' +
        '<button type="button" class="bento-card" data-bento="sprint"><span class="bento-icon">' + icon('clock', 20) + '</span><span><span class="bento-title" style="display:block;">Lộ trình 7 ngày</span><span class="bento-sub">Phân bổ bài theo ngày thi</span></span></button>' +
        '<button type="button" class="bento-card" data-bento="flashcard"><span class="bento-icon">' + icon('layers', 20) + '</span><span><span class="bento-title" style="display:block;">Thẻ ghi nhớ</span><span class="bento-sub">IUPAC, PTHH &amp; tự đổi số</span></span></button>' +
        '<button type="button" class="bento-card" data-bento="diagnostic"><span class="bento-icon">' + icon('compass', 20) + '</span><span><span class="bento-title" style="display:block;">Kiểm tra nền tảng</span><span class="bento-sub">Rà soát 18 câu cơ bản</span></span></button>' +
      '</section>' +

      '<button type="button" class="banner-card" id="btn-open-sg">' +
        '<span class="row" style="gap:10px; min-width:0; text-align:left;"><span class="bento-icon">' + icon('image', 20) + '</span><span><span class="bento-title" style="display:block;">Dán ảnh đề cương của lớp để học ngay</span><span class="bento-sub">Chụp/Ctrl+V nhiều trang · Phiếu trả lời &amp; tự chấm offline</span></span></span>' +
        icon('arrow', 18) +
      '</button>' +

      '<section class="stack-sm">' +
        '<div class="row-between"><h2 class="section-title">Chương trình cả năm (6 chương · 25 bài)</h2><button type="button" class="btn btn-subtle btn-sm" id="btn-view-all">Xem 25 bài</button></div>' +
        '<div class="syllabus-grid">' + getChapters().map(function (c) {
          var p = chPct(c.id);
          return '<button type="button" class="chapter-card" data-open-ch="' + c.id + '">' +
            '<div class="row-between"><span class="badge badge-brand">' + esc(c.number) + '</span><span class="text-xs font-semibold text-muted tabular-nums">' + p + '%</span></div>' +
            '<div class="bento-title">' + esc(c.title) + '</div>' +
            '<div class="bento-sub">' + esc(c.subtitle) + '</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + p + '%;"></div></div>' +
          '</button>';
        }).join('') + '</div>' +
      '</section>' +
    '</div>';
  }

  function renderLearn() {
    var top = '<div class="stack-md"><div class="row-between" style="flex-wrap:wrap; gap:8px;"><h1 class="page-title">Lý thuyết &amp; Phòng TN Hóa Học</h1>' +
      '<div class="segmented" style="width:220px;"><button type="button" class="seg-btn ' + (state.learnSub === 'lessons' ? 'is-active' : '') + '" data-ltab="lessons">25 Bài học</button><button type="button" class="seg-btn ' + (state.learnSub === 'labs' ? 'is-active' : '') + '" data-ltab="labs">Phòng TN 60fps</button></div></div>';
    if (state.learnSub === 'labs') {
      return top + (global.CHEM11_LABS ? global.CHEM11_LABS.renderHtml({ onSendToScratchpad: sendImageToScratchpad }) : '') + '</div>';
    }
    var q = state.learnQ.trim().toLowerCase();
    var list = getAllLessons().filter(function (it) {
      if (state.learnCh !== 'all' && it.ch.id !== state.learnCh) return false;
      return !q || (it.l.title + ' ' + it.l.subtitle).toLowerCase().indexOf(q) !== -1;
    });
    return top +
      '<input id="learn-q" class="input" placeholder="Tìm bài học (VD: cân bằng, pH, alkene, phenol, Tollens...)" value="' + esc(state.learnQ) + '">' +
      '<div class="chip-scroll"><button type="button" class="chip ' + (state.learnCh === 'all' ? 'is-active' : '') + '" data-lch="all">Tất cả (25)</button>' +
      getChapters().map(function (c) { return '<button type="button" class="chip ' + (state.learnCh === c.id ? 'is-active' : '') + '" data-lch="' + c.id + '">' + esc(c.number) + ' (' + c.lessons.length + ')</button>'; }).join('') + '</div>' +
      '<div class="stack-sm">' + list.map(function (it) {
        var l = it.l, open = state.openLesson === l.id, done = !!state.doneLessons[l.id];
        return '<div class="accordion">' +
          '<button type="button" class="accordion-head" data-tog-l="' + l.id + '"><span style="text-align:left;"><strong class="text-sm">' + esc(l.title) + '</strong><br><span class="text-xs text-muted">' + l.subtitle + '</span></span>' +
          '<span class="row" style="gap:6px;">' + (done ? '<span class="badge badge-success">Xong</span>' : '') + '<span class="text-xs">' + (open ? 'Đóng' : 'Mở') + '</span></span></button>' +
          (open ? '<div class="accordion-body stack-sm">' +
            '<div class="stack-xs text-sm">' + l.theoryHtml + '</div>' +
            '<div class="solution-box stack-xs text-xs"><strong>Phương trình &amp; Mẹo giải nhanh</strong>' + l.methodsHtml + '</div>' +
            '<div class="trap-box text-xs"><strong>Bẫy hay sai:</strong> ' + l.trap + '</div>' +
            '<div class="card-subtle text-xs">' + l.casioTipsHtml + '</div>' +
            '<div class="row-wrap">' +
              '<button type="button" class="btn ' + (done ? 'btn-subtle' : 'btn-primary') + ' btn-sm" data-mark-l="' + l.id + '">' + (done ? 'Đã hoàn thành' : 'Đánh dấu đã hiểu') + '</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-prac-ch="' + it.ch.id + '">Luyện chương này</button>' +
              (l.labId ? '<button type="button" class="btn btn-subtle btn-sm" data-open-hlab="' + l.labId + '">Mở thí nghiệm ảo</button>' : '') +
            '</div></div>' : '') +
        '</div>';
      }).join('') + '</div></div>';
  }

  function renderQBody(q, ans, checked, prefix) {
    var html = '<div class="text-sm font-semibold" style="line-height:1.55;">' + q.stem + '</div>';
    if (q.type === 'mcq') {
      html += '<div class="stack-xs">' + (q.options || []).map(function (o, i) {
        var cls = 'option-btn';
        if (ans === i) cls += ' is-selected';
        if (checked) { if (i === q.answer) cls += ' is-correct'; else if (ans === i) cls += ' is-wrong'; }
        return '<button type="button" class="' + cls + '" data-ans-mcq="' + q.id + ':' + i + '"><span class="option-key">' + 'ABCD'.charAt(i) + '</span><span>' + o + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'true_false') {
      html += '<div class="tf-table">' + (q.statements || []).map(function (s, i) {
        var v = ans && ans[i];
        return '<div class="tf-row"><span class="tf-label"><strong>' + s.label + ')</strong> ' + s.text + '</span>' +
          '<div class="tf-toggles">' +
            '<button type="button" class="tf-btn ' + (v === true ? 'is-selected' : '') + (checked && s.answer === true ? ' is-right' : checked && v === true && s.answer === false ? ' is-wrong' : '') + '" data-ans-tf="' + q.id + ':' + i + ':1">Đúng</button>' +
            '<button type="button" class="tf-btn ' + (v === false ? 'is-selected' : '') + (checked && s.answer === false ? ' is-right' : checked && v === false && s.answer === true ? ' is-wrong' : '') + '" data-ans-tf="' + q.id + ':' + i + ':0">Sai</button>' +
          '</div></div>';
      }).join('') + '</div>';
    } else {
      html += '<div class="row" style="gap:8px;"><input type="text" maxlength="6" class="input tabular-nums" style="max-width:160px;" data-ans-sa="' + q.id + '" value="' + esc(ans == null ? '' : ans) + '" placeholder="Nhập số...">' +
        (q.unit ? '<span class="text-sm text-muted">' + q.unit + '</span>' : '') + '</div>';
    }
    if (checked) {
      var ok = isCorrectQ(q, ans);
      html += '<div class="' + (ok ? 'solution-box' : 'trap-box') + ' text-xs stack-xs"><strong>' + (ok ? 'Chính xác!' : 'Chưa đúng — xem hướng dẫn:') + '</strong>' +
        '<div>' + q.explanation + '</div>' + (q.trap ? '<div style="margin-top:4px;"><em>Lưu ý:</em> ' + q.trap + '</div>' : '') + '</div>';
    } else if (prefix === 'p' && q.hint) {
      html += '<details class="card-subtle text-xs"><summary style="cursor:pointer;">Gợi ý nhanh</summary><div style="margin-top:4px;">' + q.hint + '</div></details>';
    }
    return html;
  }

  function getPracticeList() {
    if (state.pMode === 'adaptive' || state.pMode === 'gen') {
      if (!state.pList.length && global.CHEM11_ENGINE) {
        state.pList = state.pMode === 'adaptive' ? global.CHEM11_ENGINE.adaptiveBatch(5, chStats()) : global.CHEM11_ENGINE.chapterBatch(state.pGenCh, 5);
      }
      return state.pList;
    }
    if (state.pMode === 'mistakes') {
      var bank = getBank(), ids = Object.keys(state.mistakes);
      return ids.map(function (id) { return state.mistakeSnaps[id] || bank.find(function (q) { return q.id === id; }); }).filter(Boolean);
    }
    return getBank().filter(function (q) {
      if (state.pCh !== 'all' && q.chapterId !== state.pCh) return false;
      if (state.pType !== 'all' && q.type !== state.pType) return false;
      return true;
    });
  }

  function renderPractice() {
    var list = getPracticeList();
    var mCount = Object.keys(state.mistakes).length;
    var slice = (state.pMode === 'adaptive' || state.pMode === 'gen') ? list : list.slice(state.pChunk * 5, state.pChunk * 5 + 5);
    return '<div class="stack-md"><h1 class="page-title">Luyện tập Hóa Học 11</h1>' +
      '<div class="segmented segmented-4">' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'chunk' ? 'is-active' : '') + '" data-pm="chunk">Cụm 5 câu</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'adaptive' ? 'is-active' : '') + '" data-pm="adaptive">Thích ứng</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'gen' ? 'is-active' : '') + '" data-pm="gen">Tự sinh</button>' +
        '<button type="button" class="seg-btn ' + (state.pMode === 'mistakes' ? 'is-active' : '') + '" data-pm="mistakes">Câu sai (' + mCount + ')</button>' +
      '</div>' +
      (state.pMode === 'chunk' ? '<div class="calc-grid-2"><select id="p-ch" class="select"><option value="all">Tất cả chương</option>' + getChapters().map(function (c) { return '<option value="' + c.id + '"' + (state.pCh === c.id ? ' selected' : '') + '>' + esc(c.number) + ': ' + esc(c.title) + '</option>'; }).join('') + '</select>' +
        '<select id="p-ty" class="select"><option value="all">Tất cả dạng</option><option value="mcq"' + (state.pType === 'mcq' ? ' selected' : '') + '>Trắc nghiệm ABCD</option><option value="true_false"' + (state.pType === 'true_false' ? ' selected' : '') + '>Đúng / Sai</option><option value="short_answer"' + (state.pType === 'short_answer' ? ' selected' : '') + '>Trả lời ngắn</option></select></div>' : '') +
      (state.pMode === 'gen' ? '<div class="row-between" style="gap:8px;"><select id="p-gch" class="select" style="flex:1;">' + getChapters().map(function (c) { return '<option value="' + c.id + '"' + (state.pGenCh === c.id ? ' selected' : '') + '>' + esc(c.number) + ' · ' + esc(c.title) + '</option>'; }).join('') + '</select><button type="button" class="btn btn-primary btn-sm" id="p-regen">Sinh 5 câu mới</button></div>' : '') +
      (state.pMode === 'adaptive' ? '<div class="row-between"><span class="text-xs text-muted">Ưu tiên sinh câu ở chương bạn hay sai.</span><button type="button" class="btn btn-primary btn-sm" id="p-regen">Lô 5 câu mới</button></div>' : '') +
      (slice.length ? slice.map(function (q, i) {
        var chked = !!state.pChk[q.id];
        return '<article class="card stack-sm">' +
          '<div class="row-between"><span class="badge badge-brand">Câu ' + (state.pChunk * 5 + i + 1) + ' · ' + esc(q.chapterId.toUpperCase()) + '</span><span class="badge">' + esc(q.difficulty || 'Thông hiểu') + '</span></div>' +
          renderQBody(q, state.pAns[q.id], chked, 'p') +
          '<div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" data-chk-p="' + q.id + '">Kiểm tra</button>' +
          (global.CHEM11_ENGINE ? '<button type="button" class="btn btn-subtle btn-sm" data-reroll="' + q.id + '">Đổi số dạng này</button>' : '') + '</div>' +
        '</article>';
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
    state.examHistory.unshift({ date: todayIso(), title: ex.title, score: Math.round(ex.result.total * 100) / 100 });
    state.examHistory = state.examHistory.slice(0, 20);
    writeJson('exam_history', state.examHistory);
    writeJson('exam_draft', null);
    render();
  }

  function renderExam() {
    var ex = state.examSession;
    if (!ex) {
      var draft = readJson('exam_draft', null);
      var fixed = global.CHEM11_EXAMS || [];
      var presets = global.CHEM11_ENGINE ? Object.keys(global.CHEM11_ENGINE.PRESETS).filter(function (k) { return k !== 'Z'; }) : [];
      return '<div class="stack-md"><h1 class="page-title">Phòng thi Hóa Học 11</h1>' +
        (draft ? '<div class="card row-between" style="border-color:var(--color-warn); flex-wrap:wrap; gap:8px;"><div><strong class="text-sm">Có bài thi đang làm dở</strong><div class="text-xs text-muted">' + esc(draft.title) + '</div></div><div class="row" style="gap:6px;"><button type="button" class="btn btn-primary btn-sm" id="ex-resume">Làm tiếp</button><button type="button" class="btn btn-subtle btn-sm" id="ex-discard">Hủy nháp</button></div></div>' : '') +
        '<section class="stack-sm"><h2 class="section-title">4 Đề chuẩn 50 phút (28 câu = 10 điểm)</h2><p class="text-xs text-muted" style="margin:0;">Phần I: 18×0,25đ (4,5đ) · Phần II: 4×1,0đ (4,0đ) · Phần III: 6×0,25đ (1,5đ)</p><div class="syllabus-grid">' +
          fixed.map(function (f) { return '<div class="card stack-xs"><strong class="text-sm">' + esc(f.title) + '</strong><span class="text-xs text-muted">' + esc(f.subtitle) + '</span><button type="button" class="btn btn-primary btn-sm" data-start-fixed="' + f.id + '">Vào phòng thi</button></div>'; }).join('') +
        '</div></section>' +
        '<section class="stack-sm"><h2 class="section-title">Sinh đề mới vô hạn (#HH11-XXXXXX)</h2><div class="syllabus-grid">' +
          presets.map(function (k) { var p = global.CHEM11_ENGINE.PRESETS[k]; return '<div class="card stack-xs"><strong class="text-sm">' + esc(p.title) + '</strong><span class="text-xs text-muted">' + p.minutes + ' phút · ' + (p.mcq + p.tf + p.sa) + ' câu</span><button type="button" class="btn btn-secondary btn-sm" data-start-preset="' + k + '">Sinh đề mới</button></div>'; }).join('') +
        '</div>' +
        '<div class="card stack-xs"><strong class="text-sm">Mở lại bằng Mã đề 6 ký tự</strong><div class="row" style="gap:8px;"><input id="ex-code-in" class="input" placeholder="VD: #HH11-E2B4K9" value="' + esc(state.exCodeIn) + '" style="flex:1;"><button type="button" class="btn btn-primary btn-sm" id="ex-open-code">Mở lại</button></div></div></section></div>';
    }
    if (ex.submitted && ex.result) {
      var r = ex.result;
      return '<div class="stack-md"><div class="card stack-sm"><div class="row-between"><h1 class="page-title">Kết quả bài thi</h1><span class="badge badge-brand tabular-nums" style="font-size:1rem;">' + fmtScore(r.total) + ' / 10</span></div>' +
        '<div class="text-sm">' + esc(ex.title) + '</div>' +
        '<div class="lab-stats"><div class="stat-tile"><div class="stat-label">Phần I</div><div class="stat-value">' + fmtScore(r.p1) + '</div></div><div class="stat-tile"><div class="stat-label">Phần II</div><div class="stat-value">' + fmtScore(r.p2) + '</div></div><div class="stat-tile"><div class="stat-label">Phần III</div><div class="stat-value">' + fmtScore(r.p3) + '</div></div><div class="stat-tile"><div class="stat-label">Tổng điểm</div><div class="stat-value">' + fmtScore(r.total) + '</div></div></div>' +
        '<div class="row-wrap"><button type="button" class="btn btn-primary btn-sm" id="ex-exit">Về danh sách đề</button><button type="button" class="btn btn-secondary btn-sm" id="ex-print-k">In đề + Đáp án A4</button></div></div>' +
        '<div class="stack-sm">' + ex.questions.map(function (q, i) { return '<article class="card stack-xs"><div class="badge">Câu ' + (i + 1) + '</div>' + renderQBody(q, ex.ans[q.id], true, 'e') + '</article>'; }).join('') + '</div></div>';
    }
    var q = ex.questions[ex.idx];
    var mm = Math.floor(ex.remainSec / 60), ss = ex.remainSec % 60;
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
      '<div class="card stack-xs"><span class="text-xs font-bold text-muted">Bảng câu hỏi</span><div class="palette-grid">' + pal + '</div></div></div>';
  }

  function renderEquations() {
    var eq = getEq(), q = state.eqQ.trim().toLowerCase();
    var body = '';
    if (state.eqSub === 'groups') {
      body = (eq.groups || []).filter(function (g) {
        return state.eqCh === 'all' || g.chapterId === state.eqCh;
      }).map(function (g) {
        var items = g.items.filter(function (it, i) {
          var sid = g.id + '_' + i;
          if (state.eqStarOnly && !state.eqStars[sid]) return false;
          return !q || (it.eq + ' ' + it.note).toLowerCase().indexOf(q) !== -1;
        });
        if (!items.length) return '';
        return '<div class="card stack-xs"><strong class="text-sm">' + g.title + '</strong>' +
          items.map(function (it, i) {
            var sid = g.id + '_' + i, st = !!state.eqStars[sid];
            return '<div class="row-between" style="padding:6px 0; border-top:1px dashed var(--border-subtle); gap:8px; align-items:flex-start;">' +
              '<div style="min-width:0; flex:1;"><div class="text-sm">' + it.eq + '</div><div class="text-xs text-muted">' + it.note + '</div></div>' +
              '<button type="button" class="btn btn-subtle btn-sm" data-star="' + sid + '" style="' + (st ? 'color:var(--color-warn); border-color:var(--color-warn);' : '') + '">' + icon('star', 14) + '</button>' +
            '</div>';
          }).join('') + '</div>';
      }).join('');
    } else if (state.eqSub === 'chains') {
      body = (eq.chains || []).map(function (ch) {
        return '<div class="card stack-xs"><strong class="text-sm">' + ch.title + '</strong>' +
          '<div class="text-xs text-muted">' + ch.nodes.join(' &rarr; ') + '</div>' +
          '<ul class="text-xs" style="margin:4px 0 0; padding-left:18px;">' + ch.eqs.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ul></div>';
      }).join('');
    } else if (state.eqSub === 'reagents') {
      body = '<div class="card stack-xs"><strong class="text-sm">Bảng thuốc thử nhận biết nhanh</strong>' +
        (eq.reagents || []).map(function (r) {
          return '<div style="padding:6px 0; border-top:1px dashed var(--border-subtle);"><strong class="text-sm">' + r.reagent + '</strong><div class="text-xs text-muted">' + r.targets + '</div></div>';
        }).join('') + '</div>';
    } else {
      body = '<div class="card stack-xs"><strong class="text-sm">Đồng phân &amp; Danh pháp IUPAC thường gặp</strong>' +
        (eq.isomers || []).map(function (iso) {
          return '<div style="padding:6px 0; border-top:1px dashed var(--border-subtle);"><div class="row-between"><strong class="text-sm">' + iso.formula + '</strong><span class="badge badge-brand tabular-nums">' + iso.count + ' đồng phân</span></div><div class="text-xs text-muted">' + iso.list + '</div></div>';
        }).join('') + '</div>';
    }
    return '<div class="stack-md"><div class="row-between"><h1 class="page-title">Sổ PTHH &amp; Nhận biết</h1>' +
      (state.eqSub === 'groups' ? '<button type="button" class="btn ' + (state.eqStarOnly ? 'btn-primary' : 'btn-subtle') + ' btn-sm" id="eq-star-only">Đã gắn sao</button>' : '') + '</div>' +
      '<div class="segmented segmented-4">' +
        '<button type="button" class="seg-btn ' + (state.eqSub === 'groups' ? 'is-active' : '') + '" data-eqs="groups">PTHH</button>' +
        '<button type="button" class="seg-btn ' + (state.eqSub === 'chains' ? 'is-active' : '') + '" data-eqs="chains">Chuỗi</button>' +
        '<button type="button" class="seg-btn ' + (state.eqSub === 'reagents' ? 'is-active' : '') + '" data-eqs="reagents">Thuốc thử</button>' +
        '<button type="button" class="seg-btn ' + (state.eqSub === 'isomers' ? 'is-active' : '') + '" data-eqs="isomers">IUPAC</button>' +
      '</div>' +
      (state.eqSub === 'groups' ? '<input id="eq-q" class="input" placeholder="Tìm phương trình (Cu, NH3, BaSO4, Tollens...)" value="' + esc(state.eqQ) + '">' : '') +
      '<div class="stack-sm">' + (body || '<div class="card text-sm text-muted">Không có kết quả.</div>') + '</div></div>';
  }

  function renderProfile() {
    var fcs = getFcList(), kn = fcs.filter(function (c) { return state.fcStatus[c.id] === 'known'; }).length;
    return '<div class="stack-md"><h1 class="page-title">Tiến độ &amp; Cá nhân</h1>' +
      '<div class="lab-stats"><div class="stat-tile"><div class="stat-label">Streak</div><div class="stat-value">' + (state.streak.count || 0) + ' ngày</div></div><div class="stat-tile"><div class="stat-label">Đã thuộc</div><div class="stat-value">' + (fcs.length ? Math.round((kn / fcs.length) * 100) : 0) + '%</div></div><div class="stat-tile"><div class="stat-label">Lượt thi</div><div class="stat-value">' + state.examHistory.length + '</div></div><div class="stat-tile"><div class="stat-label">Câu sai</div><div class="stat-value">' + Object.keys(state.mistakes).length + '</div></div></div>' +
      '<div class="card stack-xs"><h2 class="section-title">Tiến độ 6 chương Hóa Học 11</h2>' + getChapters().map(function (c) { var p = chPct(c.id); return '<div class="progress-row"><div class="row-between text-xs"><strong>' + esc(c.number + ' · ' + c.title) + '</strong><span class="tabular-nums">' + p + '%</span></div><div class="progress-track"><div class="progress-fill" style="width:' + p + '%;"></div></div></div>'; }).join('') + '</div>' +
      (global.HUB11 ? global.HUB11.renderPomodoroCard() : '') +
      '<div class="card stack-sm"><h2 class="section-title">Sao lưu JSON</h2><div class="row-wrap"><button type="button" class="btn btn-secondary btn-sm" id="pf-exp">Xuất Hóa Học 11</button>' + (global.HUB11 ? '<button type="button" class="btn btn-primary btn-sm" id="pf-exp-hub">Sao lưu cả 4 môn (.json)</button>' : '') + '<button type="button" class="btn btn-danger btn-sm" id="pf-rst">Xóa dữ liệu Hóa</button></div></div></div>';
  }

  function renderFlashcard() {
    var all = getFcList().filter(function (c) { return state.fcCh === 'all' || c.ch === state.fcCh; });
    var cur = all[state.fcIdx % Math.max(1, all.length)];
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back="1">Về Trang chủ</button><div class="segmented" style="width:190px;"><button type="button" class="seg-btn ' + (state.fcMode === 'cards' ? 'is-active' : '') + '" data-fcm="cards">Thẻ lật 3D</button><button type="button" class="seg-btn ' + (state.fcMode === 'dyn' ? 'is-active' : '') + '" data-fcm="dyn">Tự đổi số</button></div></div>' +
      (state.fcMode === 'dyn'
        ? (function () {
            if (!state.fcDynQ && global.CHEM11_ENGINE) state.fcDynQ = global.CHEM11_ENGINE.generate({ type: 'short_answer' });
            var q = state.fcDynQ;
            return '<div class="card stack-sm"><div class="row-between"><strong class="text-sm">Bài tập tự đổi số</strong><button type="button" class="btn btn-secondary btn-sm" id="fc-new-dyn">Đổi bài mới</button></div>' +
              (q ? renderQBody(q, state.fcDynAns, state.fcDynChk, 'fc') + '<button type="button" class="btn btn-primary btn-sm" id="fc-chk-dyn">Kiểm tra</button>' : '') + '</div>';
          })()
        : '<div class="chip-scroll"><button type="button" class="chip ' + (state.fcCh === 'all' ? 'is-active' : '') + '" data-fcch="all">Tất cả (' + getFcList().length + ')</button>' +
            getChapters().map(function (c) { return '<button type="button" class="chip ' + (state.fcCh === c.id ? 'is-active' : '') + '" data-fcch="' + c.id + '">' + esc(c.number) + '</button>'; }).join('') + '</div>' +
          (cur ? '<div class="flashcard-scene"><div class="flashcard-inner ' + (state.fcFlip ? 'is-flipped' : '') + '" id="fc-flip">' +
            '<div class="flashcard-face"><span class="badge badge-brand">' + esc(cur.tag) + '</span><div class="text-sm" style="margin-top:12px;">' + cur.front + '</div><span class="text-xs text-muted" style="margin-top:10px;">Chạm để lật đáp án</span></div>' +
            '<div class="flashcard-face flashcard-back"><span class="badge badge-success">Ghi nhớ</span><div class="text-sm" style="margin-top:12px;">' + cur.back + '</div></div>' +
          '</div></div>' +
          '<div class="row-between"><button type="button" class="btn btn-secondary btn-sm" id="fc-prev">Trước</button><div class="row" style="gap:6px;"><button type="button" class="btn btn-danger btn-sm" data-fcst="hard">Hay quên</button><button type="button" class="btn btn-primary btn-sm" data-fcst="known">Đã thuộc</button></div><button type="button" class="btn btn-secondary btn-sm" id="fc-next">Sau</button></div>' : '')) + '</div>';
  }

  function renderSprint() {
    var todo = getAllLessons().filter(function (it) { return !state.doneLessons[it.l.id]; });
    var days = [];
    for (var i = 0; i < 7; i++) days.push({ d: i + 1, items: [] });
    todo.forEach(function (it, idx) { days[idx % 7].items.push(it); });
    return '<div class="stack-md"><div class="row-between"><button type="button" class="btn btn-subtle btn-sm" data-back="1">Về Trang chủ</button><h1 class="page-title">Lộ trình 7 ngày</h1></div>' +
      days.map(function (dy) { return '<div class="card stack-xs"><strong class="text-sm">Ngày ' + dy.d + ' (' + dy.items.length + ' bài)</strong>' + (dy.items.length ? dy.items.map(function (it) { return '<div class="text-xs text-muted">· ' + esc(it.l.title) + '</div>'; }).join('') : '<div class="text-xs text-muted">Nghỉ ngơi / ôn câu sai.</div>') + '</div>'; }).join('') + '</div>';
  }

  function renderDiag() {
    var qs = global.CHEM11_DIAGNOSTIC || [];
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
      '<div class="card stack-xs"><strong class="text-sm">Khóa đáp án nhanh (VD: ABCDABCD)</strong><input id="sg-key" class="input" value="' + esc(state.sgKey) + '" placeholder="Nhập đáp án..."><button type="button" class="btn btn-primary btn-sm" id="sg-save-key">Lưu khóa đáp án</button></div></div>';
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
    else if (state.tab === 'equations') main.innerHTML = renderEquations();
    else if (state.tab === 'profile') main.innerHTML = renderProfile();
    bindMain(main);
    renderMath(main);
  }

  function toolsCallbacks() {
    return {
      renderMath: renderMath,
      showToast: showToast,
      onDockFloat: function () {
        document.getElementById('chem-modal').classList.add('hidden');
        var fl = document.getElementById('chem-float'), fb = document.getElementById('chem-float-body');
        if (fl && fb && global.CHEM11_TOOLS) { fl.classList.remove('hidden'); global.CHEM11_TOOLS.render(fb, toolsCallbacks()); }
      }
    };
  }

  var scratchBg = null, scratchStrokes = [];
  function redrawScratch() {
    var cv = document.getElementById('scratchpad-canvas');
    if (!cv) return;
    var r = cv.getBoundingClientRect();
    if (cv.width !== Math.round(r.width) || cv.height !== Math.round(r.height)) { cv.width = Math.round(r.width); cv.height = Math.round(r.height); }
    var ctx = cv.getContext('2d');
    ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (scratchBg) {
      var sc = Math.min(cv.width / scratchBg.width, cv.height / scratchBg.height) * 0.9;
      ctx.drawImage(scratchBg, (cv.width - scratchBg.width * sc) / 2, (cv.height - scratchBg.height * sc) / 2, scratchBg.width * sc, scratchBg.height * sc);
    }
    scratchStrokes.forEach(function (st) {
      ctx.strokeStyle = st.color; ctx.lineWidth = st.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); st.pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke();
    });
  }
  function sendImageToScratchpad(dataUrl) {
    var ov = document.getElementById('scratchpad-overlay');
    if (!ov) return;
    ov.classList.remove('hidden');
    var img = new Image();
    img.onload = function () { scratchBg = img; redrawScratch(); showToast('Đã đẩy hình sang Bảng nháp!'); };
    img.src = dataUrl;
    if (!img.complete) redrawScratch();
  }

  function findQ(id) {
    if (state.subView === 'flashcard' && state.fcDynQ && state.fcDynQ.id === id) return { t: 'fc', q: state.fcDynQ };
    if (state.subView === 'diagnostic') { var d = (global.CHEM11_DIAGNOSTIC || []).find(function (x) { return x.id === id; }); if (d) return { t: 'dg', q: d }; }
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
    var va = main.querySelector('#btn-view-all'); if (va) va.addEventListener('click', function () { state.learnSub = 'lessons'; state.learnCh = 'all'; navigate('learn', null); });
    main.querySelectorAll('[data-open-ch]').forEach(function (b) { b.addEventListener('click', function () { state.learnSub = 'lessons'; state.learnCh = b.getAttribute('data-open-ch'); navigate('learn', null); }); });

    // Learn
    main.querySelectorAll('[data-ltab]').forEach(function (b) { b.addEventListener('click', function () { state.learnSub = b.getAttribute('data-ltab'); render(); }); });
    if (state.tab === 'learn' && state.learnSub === 'labs' && global.CHEM11_LABS) global.CHEM11_LABS.bind(main, function () { render(); });
    var lq = main.querySelector('#learn-q'); if (lq) lq.addEventListener('input', function () { state.learnQ = lq.value; render(); var x = document.getElementById('learn-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    main.querySelectorAll('[data-lch]').forEach(function (b) { b.addEventListener('click', function () { state.learnCh = b.getAttribute('data-lch'); render(); }); });
    main.querySelectorAll('[data-tog-l]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-tog-l'); state.openLesson = state.openLesson === id ? null : id; render(); }); });
    main.querySelectorAll('[data-mark-l]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-mark-l'); state.doneLessons[id] = !state.doneLessons[id]; writeJson('done_lessons', state.doneLessons); touchStreak(); render(); }); });
    main.querySelectorAll('[data-prac-ch]').forEach(function (b) { b.addEventListener('click', function () { state.pMode = 'chunk'; state.pCh = b.getAttribute('data-prac-ch'); state.pChunk = 0; navigate('practice', null); }); });
    main.querySelectorAll('[data-open-hlab]').forEach(function (b) { b.addEventListener('click', function () { if (global.CHEM11_LABS) global.CHEM11_LABS.setMode(b.getAttribute('data-open-hlab')); state.learnSub = 'labs'; render(); }); });

    // Practice
    main.querySelectorAll('[data-pm]').forEach(function (b) { b.addEventListener('click', function () { state.pMode = b.getAttribute('data-pm'); state.pChunk = 0; render(); }); });
    var pch = main.querySelector('#p-ch'); if (pch) pch.addEventListener('change', function () { state.pCh = pch.value; state.pChunk = 0; render(); });
    var pty = main.querySelector('#p-ty'); if (pty) pty.addEventListener('change', function () { state.pType = pty.value; state.pChunk = 0; render(); });
    var pgc = main.querySelector('#p-gch'); if (pgc) pgc.addEventListener('change', function () { state.pGenCh = pgc.value; state.pList = []; state.pAns = {}; state.pChk = {}; render(); });
    var prg = main.querySelector('#p-regen'); if (prg) prg.addEventListener('click', function () { state.pList = []; state.pAns = {}; state.pChk = {}; render(); });
    var pp = main.querySelector('#p-prev'); if (pp) pp.addEventListener('click', function () { state.pChunk = Math.max(0, state.pChunk - 1); render(); });
    var pn = main.querySelector('#p-next'); if (pn) pn.addEventListener('click', function () { state.pChunk++; render(); });

    // Question inputs
    main.querySelectorAll('[data-ans-mcq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sp = b.getAttribute('data-ans-mcq').split(':'), qid = sp[0], val = Number(sp[1]);
        var info = findQ(qid); if (!info) return;
        if (info.t === 'pr') state.pAns[qid] = val;
        else if (info.t === 'ex' && state.examSession) { state.examSession.ans[qid] = val; writeJson('exam_draft', state.examSession); }
        else if (info.t === 'dg') state.dgAns[qid] = val;
        render();
      });
    });
    main.querySelectorAll('[data-ans-tf]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sp = b.getAttribute('data-ans-tf').split(':'), qid = sp[0], i = Number(sp[1]), v = sp[2] === '1';
        var info = findQ(qid); if (!info) return;
        var tgt = info.t === 'pr' ? state.pAns : state.examSession.ans;
        if (!tgt[qid]) tgt[qid] = {};
        tgt[qid][i] = v;
        if (info.t === 'ex') writeJson('exam_draft', state.examSession);
        render();
      });
    });
    main.querySelectorAll('[data-ans-sa]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var qid = inp.getAttribute('data-ans-sa'), info = findQ(qid); if (!info) return;
        if (info.t === 'fc') state.fcDynAns = inp.value;
        else if (info.t === 'pr') state.pAns[qid] = inp.value;
        else if (info.t === 'ex' && state.examSession) { state.examSession.ans[qid] = inp.value; writeJson('exam_draft', state.examSession); }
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
        var qid = b.getAttribute('data-reroll'), info = findQ(qid); if (!info || !global.CHEM11_ENGINE) return;
        var nq = global.CHEM11_ENGINE.reroll(info.q);
        if (!nq) return;
        if (state.pMode === 'adaptive' || state.pMode === 'gen') {
          var idx = state.pList.findIndex(function (x) { return x.id === qid; });
          if (idx >= 0) state.pList[idx] = nq;
        } else { state.pMode = 'gen'; state.pList = [nq]; }
        render();
      });
    });

    // Exam
    main.querySelectorAll('[data-start-fixed]').forEach(function (b) { b.addEventListener('click', function () { var f = (global.CHEM11_EXAMS || []).find(function (x) { return x.id === b.getAttribute('data-start-fixed'); }); if (f) startExamSession(f); }); });
    main.querySelectorAll('[data-start-preset]').forEach(function (b) { b.addEventListener('click', function () { var p = global.CHEM11_ENGINE.composePreset(b.getAttribute('data-start-preset')); if (p) startExamSession(p); }); });
    var exCode = main.querySelector('#ex-code-in'); if (exCode) exCode.addEventListener('input', function () { state.exCodeIn = exCode.value; });
    var exOpen = main.querySelector('#ex-open-code'); if (exOpen) exOpen.addEventListener('click', function () {
      var p = global.CHEM11_ENGINE && global.CHEM11_ENGINE.composeFromCode(state.exCodeIn);
      if (p) startExamSession(p); else showToast('Mã đề không hợp lệ (VD: #HH11-E2B4K9).');
    });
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

    // Equations
    main.querySelectorAll('[data-eqs]').forEach(function (b) { b.addEventListener('click', function () { state.eqSub = b.getAttribute('data-eqs'); render(); }); });
    var eqq = main.querySelector('#eq-q'); if (eqq) eqq.addEventListener('input', function () { state.eqQ = eqq.value; render(); var x = document.getElementById('eq-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    var eqsOnly = main.querySelector('#eq-star-only'); if (eqsOnly) eqsOnly.addEventListener('click', function () { state.eqStarOnly = !state.eqStarOnly; render(); });
    main.querySelectorAll('[data-star]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-star'); state.eqStars[id] = !state.eqStars[id]; writeJson('eq_stars', state.eqStars); render(); }); });

    // Flashcards
    main.querySelectorAll('[data-fcm]').forEach(function (b) { b.addEventListener('click', function () { state.fcMode = b.getAttribute('data-fcm'); render(); }); });
    main.querySelectorAll('[data-fcch]').forEach(function (b) { b.addEventListener('click', function () { state.fcCh = b.getAttribute('data-fcch'); state.fcIdx = 0; state.fcFlip = false; render(); }); });
    var ffl = main.querySelector('#fc-flip'); if (ffl) ffl.addEventListener('click', function () { state.fcFlip = !state.fcFlip; ffl.classList.toggle('is-flipped', state.fcFlip); });
    var fpr = main.querySelector('#fc-prev'); if (fpr) fpr.addEventListener('click', function () { state.fcIdx = Math.max(0, state.fcIdx - 1); state.fcFlip = false; render(); });
    var fne = main.querySelector('#fc-next'); if (fne) fne.addEventListener('click', function () { state.fcIdx++; state.fcFlip = false; render(); });
    main.querySelectorAll('[data-fcst]').forEach(function (b) { b.addEventListener('click', function () { var list = getFcList().filter(function (c) { return state.fcCh === 'all' || c.ch === state.fcCh; }); var cur = list[state.fcIdx % Math.max(1, list.length)]; if (cur) { state.fcStatus[cur.id] = b.getAttribute('data-fcst'); writeJson('fc_status', state.fcStatus); state.fcIdx++; state.fcFlip = false; render(); } }); });
    var fnd = main.querySelector('#fc-new-dyn'); if (fnd) fnd.addEventListener('click', function () { state.fcDynQ = global.CHEM11_ENGINE.generate({ type: 'short_answer' }); state.fcDynAns = null; state.fcDynChk = false; render(); });
    var fcd = main.querySelector('#fc-chk-dyn'); if (fcd) fcd.addEventListener('click', function () { state.fcDynChk = true; render(); });

    // Diagnostic
    var dgs = main.querySelector('#dg-sub'); if (dgs) dgs.addEventListener('click', function () { state.dgDone = true; touchStreak(); render(); });
    var dgr = main.querySelector('#dg-rst'); if (dgr) dgr.addEventListener('click', function () { state.dgDone = false; state.dgAns = {}; render(); });

    // Study Guide
    var sgf = main.querySelector('#sg-file');
    if (sgf) sgf.addEventListener('change', function () { Array.from(sgf.files || []).forEach(addSgFile); });
    main.querySelectorAll('[data-sg-rot]').forEach(function (b) { b.addEventListener('click', function () { var i = Number(b.getAttribute('data-sg-rot')); state.sgPages[i].rot = ((state.sgPages[i].rot || 0) + 90) % 360; writeJson('sg_pages', state.sgPages); render(); }); });
    main.querySelectorAll('[data-sg-del]').forEach(function (b) { b.addEventListener('click', function () { state.sgPages.splice(Number(b.getAttribute('data-sg-del')), 1); writeJson('sg_pages', state.sgPages); render(); }); });
    var sgk = main.querySelector('#sg-save-key'); if (sgk) sgk.addEventListener('click', function () { state.sgKey = document.getElementById('sg-key').value.toUpperCase(); writeJson('sg_key', state.sgKey); showToast('Đã lưu khóa đáp án.'); });

    // Profile
    if (state.tab === 'profile' && global.HUB11) global.HUB11.bindPomodoro(main);
    var pfe = main.querySelector('#pf-exp'); if (pfe) pfe.addEventListener('click', function () {
      var data = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(LS) === 0) data[k] = localStorage.getItem(k); }
      var a = document.createElement('a'); a.download = 'hoahoc11-backup.json'; a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.click();
    });
    var pfh = main.querySelector('#pf-exp-hub'); if (pfh && global.HUB11) pfh.addEventListener('click', function () { global.HUB11.downloadUnifiedBackup(); showToast('Đã tải bản sao lưu gộp 4 môn.'); });
    var pfr = main.querySelector('#pf-rst'); if (pfr) pfr.addEventListener('click', function () { if (global.confirm('Xóa toàn bộ tiến độ Hóa Học 11 trên máy?')) { Object.keys(localStorage).filter(function (k) { return k.indexOf(LS) === 0; }).forEach(function (k) { localStorage.removeItem(k); }); location.reload(); } });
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
    document.getElementById('btn-theme-toggle').addEventListener('click', function () { if (global.HUB11) global.HUB11.toggleTheme(); if (state.tab === 'learn' && state.learnSub === 'labs' && global.CHEM11_LABS) global.CHEM11_LABS.draw(); });
    document.getElementById('btn-open-tools').addEventListener('click', function () { document.getElementById('chem-float').classList.add('hidden'); document.getElementById('chem-modal').classList.remove('hidden'); if (global.CHEM11_TOOLS) global.CHEM11_TOOLS.render(document.getElementById('chem-modal-body'), toolsCallbacks()); });
    document.getElementById('btn-close-tools').addEventListener('click', function () { document.getElementById('chem-modal').classList.add('hidden'); });
    var cf = document.getElementById('chem-fab'), cFl = document.getElementById('chem-float'), cFb = document.getElementById('chem-float-body');
    cf.addEventListener('click', function () { var hid = cFl.classList.toggle('hidden'); if (!hid && global.CHEM11_TOOLS) global.CHEM11_TOOLS.render(cFb, toolsCallbacks()); });
    document.getElementById('chem-float-expand').addEventListener('click', function () { cFl.classList.add('hidden'); document.getElementById('chem-modal').classList.remove('hidden'); if (global.CHEM11_TOOLS) global.CHEM11_TOOLS.render(document.getElementById('chem-modal-body'), toolsCallbacks()); });
    document.getElementById('chem-float-close').addEventListener('click', function () { cFl.classList.add('hidden'); });
    if (global.MATH11_CASIO) global.MATH11_CASIO.setupFloatingDrag(cFl, document.getElementById('chem-float-handle'));

    // Ctrl+V paste support on Study Guide
    document.addEventListener('paste', function (e) {
      if (state.subView !== 'study_guide' || !e.clipboardData) return;
      Array.from(e.clipboardData.items || []).forEach(function (it) {
        if (it.type && it.type.indexOf('image/') === 0) { var f = it.getAsFile(); if (f) addSgFile(f); }
      });
    });

    // Scratchpad
    var sf = document.getElementById('scratchpad-fab'), ov = document.getElementById('scratchpad-overlay'), cv = document.getElementById('scratchpad-canvas');
    var inkColor = '#0f766e', drawing = false, cur = null;
    sf.addEventListener('click', function () { ov.classList.remove('hidden'); redrawScratch(); });
    document.getElementById('scratchpad-close').addEventListener('click', function () { ov.classList.add('hidden'); });
    document.getElementById('scratchpad-undo').addEventListener('click', function () { scratchStrokes.pop(); redrawScratch(); });
    document.getElementById('scratchpad-clear').addEventListener('click', function () { scratchStrokes = []; scratchBg = null; redrawScratch(); });
    document.getElementById('scratchpad-eraser').addEventListener('click', function () { inkColor = document.documentElement.classList.contains('dark') ? '#0f172a' : '#f8fafc'; });
    document.querySelectorAll('[data-ink]').forEach(function (sw) { sw.addEventListener('click', function () { inkColor = sw.getAttribute('data-ink'); document.querySelectorAll('[data-ink]').forEach(function (x) { x.classList.toggle('is-active', x === sw); }); }); });
    cv.addEventListener('pointerdown', function (e) { drawing = true; var r = cv.getBoundingClientRect(); cur = { color: inkColor, w: 3, pts: [{ x: e.clientX - r.left, y: e.clientY - r.top }] }; scratchStrokes.push(cur); });
    cv.addEventListener('pointermove', function (e) { if (!drawing || !cur) return; var r = cv.getBoundingClientRect(); cur.pts.push({ x: e.clientX - r.left, y: e.clientY - r.top }); redrawScratch(); });
    cv.addEventListener('pointerup', function () { drawing = false; cur = null; });
    cv.addEventListener('pointercancel', function () { drawing = false; cur = null; });

    renderNav(); render(); updateFabs();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);

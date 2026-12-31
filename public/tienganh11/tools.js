/*
 * Tiếng Anh 11 · Global Success — Trạm Ngữ Âm IPA, TTS Offline & Từ Điển Tra Nhanh
 * 5 tab: Từ điển | Bất quy tắc | Ngữ âm | Viết lại | Viết luận.
 * Tích hợp Web Speech API (en-US / en-GB, 1.0x / 0.75x) hoàn toàn offline.
 * Xuất ra global.ENG11_TOOLS.
 */
(function (global) {
  'use strict';

  var state = {
    tab: 'dict', // dict | irreg | phon | rewrite | write
    accent: 'en-US',
    rate: 1.0,
    q: '',
    irregQ: '',
    rwQ: null, rwAns: '', rwChk: false,
    wUnit: 1, wText: ''
  };
  var cb = {};

  function speak(text, opts) {
    opts = opts || {};
    if (!text || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance === 'undefined') return false;
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(String(text).replace(/[\[\]]/g, ''));
      u.lang = opts.accent || state.accent || 'en-US';
      u.rate = opts.rate || state.rate || 1.0;
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function normWord(w) {
    return String(w || '').toLowerCase().replace(/[^a-z'-]/g, '').trim();
  }

  function lookupWord(raw, opts) {
    opts = opts || {};
    var w = normWord(raw);
    if (!w) return [];
    var items = (global.ENG11_VOCAB && global.ENG11_VOCAB.items) || [];
    var cands = [w];
    if (w.endsWith('ies') && w.length > 4) cands.push(w.slice(0, -3) + 'y');
    if (w.endsWith('es') && w.length > 3) cands.push(w.slice(0, -2));
    if (w.endsWith('s') && w.length > 2) cands.push(w.slice(0, -1));
    if (w.endsWith('ed') && w.length > 3) { cands.push(w.slice(0, -2)); cands.push(w.slice(0, -1)); }
    if (w.endsWith('ing') && w.length > 4) { cands.push(w.slice(0, -3)); cands.push(w.slice(0, -3) + 'e'); }

    var exact = items.filter(function (it) {
      var iw = normWord(it.word);
      return cands.indexOf(iw) !== -1;
    });
    if (exact.length || opts.exactOnly) return exact.slice(0, 12);
    return items.filter(function (it) {
      return it.word.toLowerCase().indexOf(w) !== -1 || it.mean.toLowerCase().indexOf(raw.trim().toLowerCase()) !== -1;
    }).slice(0, 20);
  }

  function checkWriting(text, targetMin, targetMax) {
    var t = String(text || '');
    var words = t.trim() ? t.trim().split(/\s+/).length : 0;
    var issues = [];
    if (/\s{2,}/.test(t)) issues.push('Có khoảng trắng kép thừa.');
    if (/(?:^|\s)i(?:\s|'|[.,!?]|$)/.test(t)) issues.push('Đại từ "I" phải luôn viết hoa.');
    if (/\b(?:must|should|can|could|may|might)\s+to\s+\w+/i.test(t)) issues.push('Sau động từ khuyết thiếu (must/should/can) dùng V nguyên mẫu, KHÔNG có "to".');
    if (t.trim() && /^[a-z]/.test(t.trim())) issues.push('Chữ cái đầu đoạn nên viết hoa.');
    var links = (t.match(/\b(firstly|secondly|moreover|however|therefore|consequently|in addition|on the one hand|on the other hand|for example|for instance|in conclusion|to sum up|because|although|despite)\b/gi) || []).length;
    var inRange = words >= (targetMin || 100) && words <= (targetMax || 150);
    return { words: words, links: links, issues: issues, inRange: inRange };
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function render(container, callbacks) {
    if (!container) return;
    if (callbacks) cb = callbacks;
    var isFloat = container.id === 'eng-float-body';

    var topMeta =
      '<div class="row-between" style="gap:6px; flex-wrap:wrap;">' +
        '<div class="row" style="gap:4px;">' +
          '<button type="button" class="chip ' + (state.accent === 'en-US' ? 'is-active' : '') + '" data-et-acc="en-US">US</button>' +
          '<button type="button" class="chip ' + (state.accent === 'en-GB' ? 'is-active' : '') + '" data-et-acc="en-GB">UK</button>' +
          '<button type="button" class="chip ' + (state.rate === 1.0 ? 'is-active' : '') + '" data-et-rt="1">1.0x</button>' +
          '<button type="button" class="chip ' + (state.rate === 0.75 ? 'is-active' : '') + '" data-et-rt="0.75">0.75x</button>' +
        '</div>' +
        (!isFloat && cb.onDockFloat ? '<button type="button" class="btn btn-subtle btn-sm" id="et-btn-dock">Thu gọn nổi</button>' : '') +
      '</div>';

    var topTabs =
      '<div class="segmented" style="grid-template-columns:repeat(5, minmax(0, 1fr));">' +
        '<button type="button" class="seg-btn ' + (state.tab === 'dict' ? 'is-active' : '') + '" data-et-tab="dict" style="font-size:0.7rem; padding:6px 2px;">Từ điển</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'irreg' ? 'is-active' : '') + '" data-et-tab="irreg" style="font-size:0.7rem; padding:6px 2px;">V bất qt</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'phon' ? 'is-active' : '') + '" data-et-tab="phon" style="font-size:0.7rem; padding:6px 2px;">Ngữ âm</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'rewrite' ? 'is-active' : '') + '" data-et-tab="rewrite" style="font-size:0.7rem; padding:6px 2px;">Viết lại</button>' +
        '<button type="button" class="seg-btn ' + (state.tab === 'write' ? 'is-active' : '') + '" data-et-tab="write" style="font-size:0.7rem; padding:6px 2px;">Viết luận</button>' +
      '</div>';

    var body = '';
    if (state.tab === 'dict') {
      var list = state.q.trim() ? lookupWord(state.q) : ((global.ENG11_VOCAB && global.ENG11_VOCAB.items) || []).slice(0, 20);
      body =
        '<input id="et-dict-q" class="input" placeholder="Tra từ Anh hoặc nghĩa Việt..." value="' + esc(state.q) + '">' +
        '<div class="stack-xs">' + (list.length ? list.map(function (v) {
          return '<div class="card-subtle row-between" style="gap:6px; padding:8px 10px;">' +
            '<div style="min-width:0; flex:1;"><strong class="text-sm">' + esc(v.word) + '</strong> <span class="text-xs text-muted">' + esc(v.ipa) + '</span><div class="text-xs">' + esc(v.mean) + '</div></div>' +
            '<button type="button" class="btn btn-subtle btn-sm" data-et-spk="' + esc(v.word) + '">Nghe</button>' +
          '</div>';
        }).join('') : '<div class="text-xs text-muted">Không tìm thấy từ khớp.</div>') + '</div>';
    } else if (state.tab === 'irreg') {
      var iq = state.irregQ.trim().toLowerCase();
      var irs = ((global.ENG11_VOCAB && global.ENG11_VOCAB.irregulars) || []).filter(function (v) {
        return !iq || v.join(' ').toLowerCase().indexOf(iq) !== -1;
      });
      body =
        '<input id="et-ir-q" class="input" placeholder="Tìm động từ bất quy tắc (go, run, write...)" value="' + esc(state.irregQ) + '">' +
        '<div class="stack-xs">' + irs.slice(0, 40).map(function (v) {
          return '<div class="card-subtle row-between text-xs" style="padding:6px 10px;"><span><strong>' + esc(v[0]) + '</strong> · ' + esc(v[1]) + ' · ' + esc(v[2]) + '</span><span class="text-muted">' + esc(v[3]) + '</span></div>';
        }).join('') + '</div>';
    } else if (state.tab === 'phon') {
      var g = global.ENG11_GRAMMAR || { endings: [], stressRules: [] };
      body =
        '<div class="card stack-xs" style="padding:0.75rem;"><strong class="text-sm">Quy tắc phát âm đuôi</strong>' +
        (g.endings || []).map(function (e) { return '<div class="text-xs" style="border-top:1px dashed var(--border-subtle); padding-top:4px;"><strong>' + esc(e.title) + ':</strong> ' + esc(e.rule) + '</div>'; }).join('') + '</div>' +
        '<div class="card stack-xs" style="padding:0.75rem;"><strong class="text-sm">Quy tắc trọng âm</strong>' +
        (g.stressRules || []).map(function (s) { return '<div class="text-xs" style="border-top:1px dashed var(--border-subtle); padding-top:4px;"><strong>' + esc(s.label) + ':</strong> ' + esc(s.rule) + ' — ' + s.words.join(', ') + (s.exceptions.length ? ' (ngoại lệ: ' + s.exceptions.join(', ') + ')' : '') + '</div>'; }).join('') + '</div>';
    } else if (state.tab === 'rewrite') {
      if (!state.rwQ && global.ENG11_ENGINE) state.rwQ = global.ENG11_ENGINE.generate({ type: 'rewrite' });
      var q = state.rwQ;
      var ok = state.rwChk && q && global.ENG11_ENGINE && global.ENG11_ENGINE.checkRewrite(state.rwAns, q.acceptedAnswers);
      body =
        '<div class="card stack-xs" style="padding:0.8rem;">' +
          '<div class="row-between"><strong class="text-sm">Máy biến đổi câu đồng nghĩa</strong><button type="button" class="btn btn-secondary btn-sm" id="et-rw-new">Câu mới</button></div>' +
          (q ? '<div class="text-sm">' + esc(q.stem) + '</div>' +
            '<input id="et-rw-in" class="input" placeholder="Gõ câu viết lại (don\'t = do not)..." value="' + esc(state.rwAns) + '">' +
            '<button type="button" class="btn btn-primary btn-sm" id="et-rw-chk">Kiểm tra</button>' +
            (state.rwChk ? '<div class="' + (ok ? 'solution-box' : 'trap-box') + ' text-xs"><strong>' + (ok ? 'Chính xác!' : 'Gợi ý đáp án: ' + esc(q.acceptedAnswers[0])) + '</strong><br>' + esc(q.explanation) + '</div>' : '')
          : '') +
        '</div>';
    } else {
      var wgs = (global.ENG11_GRAMMAR && global.ENG11_GRAMMAR.writingGuides) || [];
      var cur = wgs.find(function (w) { return w.unit === state.wUnit; }) || wgs[0];
      var res = cur ? checkWriting(state.wText, cur.targetMin, cur.targetMax) : { words: 0, links: 0, issues: [], inRange: false };
      body =
        '<div class="card stack-xs" style="padding:0.8rem;">' +
          '<select id="et-w-u" class="select">' + wgs.map(function (w) { return '<option value="' + w.unit + '"' + (w.unit === state.wUnit ? ' selected' : '') + '>Unit ' + w.unit + ': ' + esc(w.title) + ' (' + esc(w.form) + ')</option>'; }).join('') + '</select>' +
          (cur ? '<div class="text-xs"><strong>Dàn ý:</strong> ' + cur.outline.map(esc).join(' ') + '</div><div class="text-xs"><strong>Từ nối gợi ý:</strong> ' + cur.phrases.map(esc).join(' · ') + '</div>' : '') +
          '<textarea id="et-w-txt" class="textarea" rows="5" placeholder="Viết bài tại đây để đếm từ và quét lỗi ngữ pháp cơ bản...">' + esc(state.wText) + '</textarea>' +
          '<div class="solution-box text-xs tabular-nums">Số từ: <strong>' + res.words + '</strong>' + (cur ? ' / mục tiêu ' + cur.targetMin + '–' + cur.targetMax : '') + ' · Từ nối: <strong>' + res.links + '</strong>' +
            (res.issues.length ? '<div style="margin-top:4px; color:var(--color-danger);">' + res.issues.join('<br>') + '</div>' : '<div style="margin-top:4px;">Không phát hiện lỗi cơ bản.</div>') +
          '</div>' +
        '</div>';
    }

    container.innerHTML = '<div class="stack-sm">' + topMeta + topTabs + body + '</div>';
    container.querySelectorAll('[data-et-tab]').forEach(function (b) { b.addEventListener('click', function () { state.tab = b.getAttribute('data-et-tab'); render(container); }); });
    container.querySelectorAll('[data-et-acc]').forEach(function (b) { b.addEventListener('click', function () { state.accent = b.getAttribute('data-et-acc'); render(container); }); });
    container.querySelectorAll('[data-et-rt]').forEach(function (b) { b.addEventListener('click', function () { state.rate = Number(b.getAttribute('data-et-rt')); render(container); }); });
    container.querySelectorAll('[data-et-spk]').forEach(function (b) { b.addEventListener('click', function () { if (!speak(b.getAttribute('data-et-spk')) && cb.showToast) cb.showToast('Trình duyệt không hỗ trợ đọc offline.'); }); });
    var dBtn = container.querySelector('#et-btn-dock');
    if (dBtn && cb.onDockFloat) dBtn.addEventListener('click', function () { cb.onDockFloat(); });

    var dq = container.querySelector('#et-dict-q');
    if (dq) dq.addEventListener('input', function () { state.q = dq.value; render(container); var x = document.getElementById('et-dict-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    var iq2 = container.querySelector('#et-ir-q');
    if (iq2) iq2.addEventListener('input', function () { state.irregQ = iq2.value; render(container); var x = document.getElementById('et-ir-q'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
    var rwn = container.querySelector('#et-rw-new');
    if (rwn) rwn.addEventListener('click', function () { state.rwQ = global.ENG11_ENGINE.generate({ type: 'rewrite' }); state.rwAns = ''; state.rwChk = false; render(container); });
    var rwi = container.querySelector('#et-rw-in');
    if (rwi) rwi.addEventListener('input', function () { state.rwAns = rwi.value; });
    var rwc = container.querySelector('#et-rw-chk');
    if (rwc) rwc.addEventListener('click', function () { state.rwChk = true; render(container); });
    var wu = container.querySelector('#et-w-u');
    if (wu) wu.addEventListener('change', function () { state.wUnit = Number(wu.value); render(container); });
    var wt = container.querySelector('#et-w-txt');
    if (wt) wt.addEventListener('input', function () { state.wText = wt.value; render(container); var x = document.getElementById('et-w-txt'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
  }

  global.ENG11_TOOLS = {
    speak: speak,
    lookupWord: lookupWord,
    checkWriting: checkWriting,
    render: render
  };
})(typeof window !== 'undefined' ? window : globalThis);

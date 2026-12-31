/*
 * Tiếng Anh 11 · Global Success — Phòng Đọc Hiểu & Nghe Chép Chính Tả Tương Tác
 * - Reading: chạm bất kỳ từ nào để tra nghĩa + IPA + loa đọc; "Xem dẫn chứng" cuộn & tô sáng câu.
 * - Listening: phát hội thoại phân vai (TTS offline), điền từ chép chính tả, bật/tắt song ngữ EN–VI.
 * Xuất ra global.ENG11_STUDIO.
 */
(function (global) {
  'use strict';

  var state = {
    sub: 'reading', // reading | listening
    unit: 1,
    activeWord: null,
    hlIdx: -1,
    showVi: false,
    gaps: {},
    checked: false
  };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function renderHtml() {
    var sd = global.ENG11_STUDIO_DATA || { readings: [], listenings: [] };
    var top =
      '<div class="card stack-sm">' +
        '<div class="segmented" style="grid-template-columns:1fr 1fr;">' +
          '<button type="button" class="seg-btn ' + (state.sub === 'reading' ? 'is-active' : '') + '" data-es-sub="reading">Đọc hiểu tương tác</button>' +
          '<button type="button" class="seg-btn ' + (state.sub === 'listening' ? 'is-active' : '') + '" data-es-sub="listening">Nghe chép chính tả</button>' +
        '</div>' +
        '<select id="es-unit" class="select">' +
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (u) {
            return '<option value="' + u + '"' + (u === state.unit ? ' selected' : '') + '>Unit ' + u + '</option>';
          }).join('') +
        '</select>';

    if (state.sub === 'reading') {
      var r = sd.readings.find(function (x) { return x.unit === state.unit; }) || sd.readings[0];
      if (!r) return top + '<div class="text-xs text-muted">Chưa có bài đọc.</div></div>';
      var passageHtml = r.sentences.map(function (sent, si) {
        var words = sent.split(/\s+/).map(function (w) {
          var clean = w.replace(/[^a-zA-Z'-]/g, '');
          return clean ? '<button type="button" class="chip" data-es-word="' + esc(clean) + '" style="padding:1px 4px; margin:1px; border:0; background:transparent; font-size:0.875rem; font-weight:400;">' + esc(w) + '</button>' : esc(w);
        }).join(' ');
        var hi = state.hlIdx === si ? 'background:var(--accent-ch1-soft); border-radius:6px; padding:2px 4px;' : '';
        return '<span id="es-sent-' + si + '" style="display:inline; ' + hi + '">' + words + ' </span>';
      }).join('');

      var pop = '';
      if (state.activeWord) {
        var matches = global.ENG11_TOOLS ? global.ENG11_TOOLS.lookupWord(state.activeWord, { exactOnly: true }) : [];
        var m = matches[0];
        pop = '<div class="solution-box row-between text-xs" style="gap:8px;">' +
          '<div><strong>' + esc(state.activeWord) + '</strong>' + (m ? ' <span class="text-muted">' + esc(m.ipa) + '</span> — ' + esc(m.mean) : ' — Chưa có trong từ điển Unit.') + '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-es-spk="' + esc(state.activeWord) + '">Nghe</button>' +
        '</div>';
      }

      return top +
        '<div class="row-between"><strong class="text-sm">' + esc(r.title) + '</strong><button type="button" class="btn btn-secondary btn-sm" data-es-spk="' + esc(r.sentences.join(' ')) + '">Đọc cả bài</button></div>' +
        '<div class="text-xs text-muted">Chạm vào bất kỳ từ nào trong bài để tra nghĩa &amp; nghe phát âm.</div>' +
        '<div class="card-subtle" style="line-height:1.9;">' + passageHtml + '</div>' +
        pop +
        '<div class="stack-xs">' + r.questions.map(function (q, qi) {
          return '<div class="card-subtle stack-xs text-xs">' +
            '<strong>' + esc(q.q) + '</strong>' +
            '<div>Đáp án: ' + esc(q.a) + '</div>' +
            '<button type="button" class="btn btn-subtle btn-sm" style="width:fit-content;" data-es-ev="' + q.evidenceIdx + '">Xem dẫn chứng</button>' +
          '</div>';
        }).join('') + '</div></div>';
    }

    var ls = sd.listenings.find(function (x) { return x.unit === state.unit; }) || sd.listenings[0];
    if (!ls) return top + '<div class="text-xs text-muted">Chưa có bài nghe.</div></div>';
    var okCount = 0;
    ls.gaps.forEach(function (g, i) {
      if ((state.gaps[i] || '').trim().toLowerCase() === g.word.toLowerCase()) okCount++;
    });

    return top +
      '<div class="row-between" style="flex-wrap:wrap; gap:6px;"><strong class="text-sm">' + esc(ls.title) + '</strong>' +
      '<div class="row" style="gap:6px;"><button type="button" class="btn btn-primary btn-sm" id="es-play-all">Nghe hội thoại</button><button type="button" class="btn btn-subtle btn-sm" id="es-tog-vi">' + (state.showVi ? 'Ẩn dịch VI' : 'Song ngữ EN–VI') + '</button></div></div>' +
      '<div class="stack-xs">' + ls.lines.map(function (ln, li) {
        var gapIdx = ls.gaps.findIndex(function (g) { return g.lineIdx === li; });
        var lineHtml = esc(ln.en);
        if (gapIdx >= 0) {
          var g = ls.gaps[gapIdx];
          var re = new RegExp('\\b' + g.word + '\\b', 'i');
          var val = state.gaps[gapIdx] || '';
          var borderCol = state.checked ? (val.trim().toLowerCase() === g.word.toLowerCase() ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--border-default)';
          lineHtml = lineHtml.replace(re, '<input type="text" class="input" data-es-gap="' + gapIdx + '" value="' + esc(val) + '" placeholder="____" style="display:inline-block; width:125px; padding:2px 6px; min-height:28px; border-color:' + borderCol + ';">');
        }
        return '<div class="card-subtle stack-xs text-xs">' +
          '<div class="row-between"><strong>' + esc(ln.speaker) + ':</strong><button type="button" class="btn btn-subtle btn-sm" data-es-spk="' + esc(ln.en) + '" style="padding:2px 8px; font-size:0.7rem;">Nghe câu</button></div>' +
          '<div style="line-height:1.7;">' + lineHtml + '</div>' +
          (state.showVi ? '<div class="text-muted"><em>' + esc(ln.vi) + '</em></div>' : '') +
        '</div>';
      }).join('') + '</div>' +
      '<div class="row-between"><button type="button" class="btn btn-primary btn-sm" id="es-chk-gap">Chấm bài nghe</button>' +
      (state.checked ? '<span class="badge badge-brand tabular-nums">Đúng ' + okCount + '/' + ls.gaps.length + ' từ</span>' : '') + '</div>' +
      (state.checked ? '<div class="solution-box text-xs">Đáp án: ' + ls.gaps.map(function (g, i) { return '(' + (i + 1) + ') <strong>' + esc(g.word) + '</strong>'; }).join(' · ') + '</div>' : '') +
    '</div>';
  }

  function bind(root, onRerender) {
    root.querySelectorAll('[data-es-sub]').forEach(function (b) {
      b.addEventListener('click', function () { state.sub = b.getAttribute('data-es-sub'); state.hlIdx = -1; state.activeWord = null; if (onRerender) onRerender(); });
    });
    var u = root.querySelector('#es-unit');
    if (u) u.addEventListener('change', function () { state.unit = Number(u.value); state.activeWord = null; state.hlIdx = -1; state.gaps = {}; state.checked = false; if (onRerender) onRerender(); });
    root.querySelectorAll('[data-es-word]').forEach(function (b) {
      b.addEventListener('click', function () { state.activeWord = b.getAttribute('data-es-word'); if (onRerender) onRerender(); });
    });
    root.querySelectorAll('[data-es-ev]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.hlIdx = Number(b.getAttribute('data-es-ev'));
        if (onRerender) onRerender();
        setTimeout(function () {
          var el = document.getElementById('es-sent-' + state.hlIdx);
          if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      });
    });
    root.querySelectorAll('[data-es-spk]').forEach(function (b) {
      b.addEventListener('click', function () { if (global.ENG11_TOOLS) global.ENG11_TOOLS.speak(b.getAttribute('data-es-spk')); });
    });
    var pa = root.querySelector('#es-play-all');
    if (pa) pa.addEventListener('click', function () {
      var sd = global.ENG11_STUDIO_DATA;
      var ls = sd && sd.listenings.find(function (x) { return x.unit === state.unit; });
      if (ls && global.ENG11_TOOLS) global.ENG11_TOOLS.speak(ls.lines.map(function (l) { return l.speaker + ': ' + l.en; }).join(' '));
    });
    var tv = root.querySelector('#es-tog-vi');
    if (tv) tv.addEventListener('click', function () { state.showVi = !state.showVi; if (onRerender) onRerender(); });
    root.querySelectorAll('[data-es-gap]').forEach(function (inp) {
      inp.addEventListener('input', function () { state.gaps[Number(inp.getAttribute('data-es-gap'))] = inp.value; });
    });
    var cg = root.querySelector('#es-chk-gap');
    if (cg) cg.addEventListener('click', function () { state.checked = true; if (onRerender) onRerender(); });
  }

  global.ENG11_STUDIO = {
    renderHtml: renderHtml,
    bind: bind,
    setUnit: function (u) { state.unit = u; state.activeWord = null; state.hlIdx = -1; },
    setSub: function (s) { state.sub = s; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

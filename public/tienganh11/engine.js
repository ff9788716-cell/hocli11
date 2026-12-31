/*
 * Tiếng Anh 11 · Global Success — Engine Tự Sinh Vô Hạn Offline
 * 16 lõi sinh câu hỏi phủ đủ Units 1–10 & cấu trúc đề 2025+.
 * PRNG Mulberry32 + Mã đề 6 ký tự tái lập #TA11-XXXXXX.
 * Xuất ra global.ENG11_ENGINE.
 */
(function (global) {
  'use strict';

  var ALPHA = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var MAX_SEED = 1679616;
  var ALL_U = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10'];

  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    function next() {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next: next,
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; },
      shuffle: function (arr) {
        var o = arr.slice();
        for (var i = o.length - 1; i > 0; i--) {
          var j = Math.floor(next() * (i + 1)), tmp = o[i];
          o[i] = o[j]; o[j] = tmp;
        }
        return o;
      }
    };
  }

  function newSeed() {
    var s = 0;
    if (global.crypto && global.crypto.getRandomValues) {
      var u = new Uint32Array(1); global.crypto.getRandomValues(u); s = u[0];
    } else {
      s = Math.floor(Math.random() * MAX_SEED) ^ (Date.now() & 0xfffffff);
    }
    return (s % (MAX_SEED - 1)) + 1;
  }

  function enc36(n, len) {
    var s = '', x = Math.max(0, Math.floor(n));
    for (var i = 0; i < len; i++) { s = ALPHA.charAt(x % ALPHA.length) + s; x = Math.floor(x / ALPHA.length); }
    return s;
  }
  function dec36(str) {
    var n = 0;
    for (var i = 0; i < str.length; i++) {
      var k = ALPHA.indexOf(str.charAt(i)); if (k < 0) return -1;
      n = n * ALPHA.length + k;
    }
    return n;
  }
  function sumCh(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 13 + s.charCodeAt(i)) % ALPHA.length;
    return ALPHA.charAt(h);
  }
  function makeCode(preset, seed) {
    var body = String(preset || 'E').charAt(0).toUpperCase() + enc36(seed % MAX_SEED, 4);
    return '#TA11-' + body + sumCh(body);
  }
  function parseCode(raw) {
    var m = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^(?:TA11)?([A-Z])([0-9A-Z]{4})([0-9A-Z])$/);
    if (!m) return null;
    var body = m[1] + m[2];
    if (sumCh(body) !== m[3]) return null;
    var seed = dec36(m[2]);
    return seed > 0 ? { preset: m[1], seed: seed } : null;
  }

  function normalizeEngAnswer(raw) {
    return String(raw || '')
      .toLowerCase()
      .replace(/[\u2019\u2018`]/g, "'")
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bcan't\b/g, 'cannot')
      .replace(/\bmustn't\b/g, 'must not')
      .replace(/\bshouldn't\b/g, 'should not')
      .replace(/\bhasn't\b/g, 'has not')
      .replace(/\bhaven't\b/g, 'have not')
      .replace(/\bisn't\b/g, 'is not')
      .replace(/\baren't\b/g, 'are not')
      .replace(/\bwasn't\b/g, 'was not')
      .replace(/\bweren't\b/g, 'were not')
      .replace(/[.,!?;:"()\u2013\u2014]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function checkRewrite(userInput, acceptedList) {
    var u = normalizeEngAnswer(userInput);
    if (!u) return false;
    return (acceptedList || []).some(function (a) { return normalizeEngAnswer(a) === u; });
  }

  function shuffleOpts(r, correct, wrongs) {
    var uniq = [correct];
    wrongs.forEach(function (w) { if (w !== correct && uniq.indexOf(w) === -1) uniq.push(w); });
    if (uniq.length < 4) return null;
    var arr = r.shuffle(uniq.slice(0, 4));
    return { options: arr, answer: arr.indexOf(correct) };
  }

  var CORES = [];
  function def(id, ch, build) { CORES.push({ id: id, ch: ch, build: build }); }

  def('u1_tense', 'u1', function (r) {
    var s = r.pick([
      { p: 'She', base: 'visit', v2: 'visited', pp: 'has visited', yr: '2022', hint: 'since' },
      { p: 'He', base: 'run', v2: 'ran', pp: 'has run', yr: '2023', hint: 'last month' },
      { p: 'They', base: 'build', v2: 'built', pp: 'have built', yr: '2021', hint: 'since' }
    ]);
    var isPP = s.hint === 'since' && r.chance(0.5);
    var stem = isPP ? (s.p + ' _____ in this healthy club since ' + s.yr + '.') : (s.p + ' _____ the sports centre yesterday.');
    var ans = isPP ? s.pp : s.v2;
    var sh = shuffleOpts(r, ans, [isPP ? s.v2 : s.pp, s.base, s.base + 'ing']);
    return sh && { stem: stem, options: sh.options, answer: sh.answer, hint: isPP ? 'Dấu hiệu "since + mốc" -> Present Perfect.' : 'Dấu hiệu "yesterday" -> Past Simple.', explanation: isPP ? 'Dùng thì hiện tại hoàn thành với "since".' : 'Dùng quá khứ đơn với mốc thời gian đã kết thúc.' };
  });

  def('u2_modal', 'u2', function (r) {
    var item = r.pick([
      { s: "It's Sunday tomorrow, so students _____ wake up early.", a: "don't have to", w: ["mustn't", 'must', 'should to'], e: "Ngày nghỉ không cần thiết -> don't have to (không phải cấm mustn't)." },
      { s: 'You _____ use your phone during the final exam. It is forbidden.', a: "mustn't", w: ["don't have to", 'should', 'have to'], e: "Hành vi bị cấm -> mustn't." },
      { s: 'You look tired. You _____ get more sleep tonight.', a: 'should', w: ["mustn't", "don't have to", 'must to'], e: 'Lời khuyên nhẹ nhàng -> should + V.' }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: item.e };
  });

  def('u3_linking', 'u3', function (r) {
    var item = r.pick([
      { s: 'The soup smells _____.', a: 'delicious', w: ['deliciously', 'delight', 'deliciousness'] },
      { s: 'Your smart city plan sounds _____.', a: 'great', w: ['greatly', 'greatness', 'greaterly'] },
      { s: 'The garden looks _____ after the rain.', a: 'fresh', w: ['freshly', 'freshness', 'refresh'] }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: 'Sau Linking Verbs (smell, sound, look, feel...) luôn dùng Tính từ (Adj).' };
  });

  def('u4_gerund', 'u4', function (r) {
    var v = r.pick(['learn', 'exercise', 'volunteer', 'recycle']);
    var ing = v.endsWith('e') ? v.slice(0, -1) + 'ing' : v + 'ing';
    var sh = shuffleOpts(r, ing.charAt(0).toUpperCase() + ing.slice(1), [v, 'To ' + v, v + 'ed']);
    return sh && { stem: '_____ regularly brings great benefits to our community.', options: sh.options, answer: sh.answer, explanation: 'Gerund (V-ing) làm chủ ngữ của câu (chia động từ số ít).' };
  });

  def('u5_participle', 'u5', function (r) {
    var item = r.pick([
      { s: '_____ in 1070, the Temple of Literature attracts thousands of visitors.', a: 'Built', w: ['Building', 'Build', 'To building'], e: 'Nghĩa bị động -> Past participle (V3/ed).' },
      { s: '_____ to reduce emissions, the students cycled to school.', a: 'Wanting', w: ['Wanted', 'Want', 'Wants'], e: 'Nghĩa chủ động -> Present participle (V-ing).' }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: item.e };
  });

  def('u6_to_inf', 'u6', function (r) {
    var n = r.pick(['first', 'only', 'last', 'best']);
    var sh = shuffleOpts(r, 'to visit', ['visiting', 'visited', 'visit']);
    return sh && { stem: 'She was the ' + n + ' student _____ the ancient pagoda.', options: sh.options, answer: sh.answer, explanation: 'Sau số thứ tự (first, last, only, best) dùng to-infinitive (to V).' };
  });

  def('u7_perfect_part', 'u7', function (r) {
    var v = r.pick([['finish', 'finished'], ['complete', 'completed'], ['submit', 'submitted']]);
    var sh = shuffleOpts(r, 'Having ' + v[1], [v[0], v[1], 'To have ' + v[0]]);
    return sh && { stem: '_____ the project, Minh presented it to the class.', options: sh.options, answer: sh.answer, explanation: 'Hành động xảy ra trước một hành động khác ở quá khứ -> Having + V3/ed.' };
  });

  def('u8_cleft', 'u8', function (r) {
    var item = r.pick([
      { s: 'It is self-study _____ helps teenagers become independent.', a: 'that', w: ['who', 'where', 'whose'] },
      { s: 'It was Lan _____ organized the recycling workshop last week.', a: 'who', w: ['which', 'where', 'when'] }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: 'Câu chẻ: It is/was + thành phần nhấn mạnh + that/who + ...' };
  });

  def('u9_linking_words', 'u9', function (r) {
    var item = r.pick([
      { s: '_____ the heavy rain, the students joined the campaign.', a: 'Despite', w: ['Although', 'Because', 'However'], e: 'Sau Despite + cụm danh từ.' },
      { s: '_____ cyberbullying hurts teenagers, we must stop it.', a: 'Because', w: ['Because of', 'Despite', 'In spite of'], e: 'Sau Because + mệnh đề (S + V).' },
      { s: 'Social media is useful; _____, it can cause peer pressure.', a: 'however', w: ['therefore', 'because', 'despite'], e: 'Tương phản giữa 2 câu -> ; however,' }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: item.e };
  });

  def('u10_compound', 'u10', function (r) {
    var item = r.pick([
      { s: 'A healthy forest supports rich _____.', a: 'biodiversity', w: ['traffic jam', 'curfew', 'generation'] },
      { s: 'Mangrove trees protect coastal _____.', a: 'ecosystems', w: ['arguments', 'emissions', 'schedules'] }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: 'Chọn đúng danh từ / từ vựng chủ đề Unit 10 (The ecosystem).' };
  });

  def('phon_ed_s', 'u5', function (r) {
    var item = r.pick([
      { stem: 'Choose the word with a different -ed pronunciation:', a: 'wanted', w: ['worked', 'watched', 'helped'], e: 'wanted -> /ɪd/ (sau t/d); các từ còn lại -> /t/.' },
      { stem: 'Choose the word with a different -s/-es pronunciation:', a: 'watches', w: ['looks', 'helps', 'starts'], e: 'watches -> /ɪz/ (sau ch); các từ còn lại -> /s/.' }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.stem, options: sh.options, answer: sh.answer, explanation: item.e };
  });

  def('stress_23', 'u6', function (r) {
    var item = r.pick([
      { stem: 'Choose the word with a different primary stress:', a: 'pollution', w: ['heritage', 'festival', 'natural'], e: "po'llution nhấn âm 2 (đuôi -tion); các từ còn lại âm 1." },
      { stem: 'Choose the word with a different primary stress:', a: 'climate', w: ['promote', 'protect', 'reduce'], e: "'climate (N) nhấn âm 1; 3 động từ còn lại âm 2." }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.stem, options: sh.options, answer: sh.answer, explanation: item.e };
  });

  def('arrange_dialogue', 'u4', function (r) {
    var item = r.pick([
      { s: 'Arrange the conversation:\na. Should we cycle to school tomorrow?\nb. Yes, it reduces our carbon footprint.\nc. Great, see you at seven!', a: 'a - b - c', w: ['b - a - c', 'c - b - a', 'a - c - b'] },
      { s: 'Arrange the short note:\na. Thank you for the invitation.\nb. Dear Mai,\nc. I will gladly join your heritage trip.', a: 'b - a - c', w: ['a - b - c', 'c - a - b', 'b - c - a'] }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: 'Mở lời/hỏi -> phản hồi -> chốt/kết.' };
  });

  def('cloze_notice', 'u3', function (r) {
    var sh = shuffleOpts(r, 'sustainable', ['sustain', 'sustainably', 'sustainability']);
    return sh && { stem: '[Notice] Join our Youth Forum to build a more _____ city for everyone.', options: sh.options, answer: sh.answer, explanation: 'Trước danh từ "city" cần Tính từ (Adj) -> sustainable.' };
  });

  def('vocab_syn', 'u1', function (r) {
    var item = r.pick([
      { s: 'Closest in meaning: "We should cut down on sugar."', a: 'reduce', w: ['increase', 'preserve', 'damage'] },
      { s: 'Closest in meaning: "Never put off your homework."', a: 'delay', w: ['start', 'finish', 'enjoy'] }
    ]);
    var sh = shuffleOpts(r, item.a, item.w);
    return sh && { stem: item.s, options: sh.options, answer: sh.answer, explanation: 'Cụm động từ quen thuộc: cut down on = reduce; put off = delay.' };
  });

  def('rewrite_10', 'u8', function (r) {
    var item = r.pick([
      { stem: 'Rewrite using cleft sentence: "Nam planted this tree." -> It was Nam ...', ans: ['It was Nam who planted this tree', 'It was Nam that planted this tree'], exp: 'Câu chẻ nhấn mạnh người: It was + Nam + who/that + V...' },
      { stem: 'Rewrite using Present Perfect: "I started running in 2022." -> I have ...', ans: ['I have run since 2022', 'I have been running since 2022'], exp: 'Đổi started V-ing in + năm -> have/has V3 since + năm.' },
      { stem: 'Rewrite using modal verb: "It is a good idea to sleep early." -> You ...', ans: ['You should sleep early'], exp: "It's a good idea to V = You should + V." },
      { stem: 'Rewrite using Linking Verb: "The cake has a sweet taste." -> The cake ...', ans: ['The cake tastes sweet'], exp: 'have a + Adj + smell/taste = smell/taste + Adj.' }
    ]);
    return {
      type: 'rewrite',
      stem: item.stem,
      acceptedAnswers: item.ans,
      explanation: item.exp,
      hint: 'Giữ nguyên nghĩa và thì của câu gốc.'
    };
  });

  function isValidQuestion(q) {
    if (!q || !q.stem || !q.explanation) return false;
    if (q.type === 'rewrite') return Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length >= 1;
    if (!q.options || q.options.length !== 4 || q.answer < 0 || q.answer > 3) return false;
    var s = {};
    for (var i = 0; i < 4; i++) {
      if (!q.options[i] || s[q.options[i]]) return false;
      s[q.options[i]] = 1;
    }
    return true;
  }

  function makeQuestion(d, type, seed, tag) {
    var r = makeRng(seed);
    var body = d.build(r);
    if (!body) return null;
    var q = {
      id: 'ev_' + d.id + '_' + seed.toString(36) + (tag ? '_' + tag : ''),
      chapterId: d.ch,
      type: body.type || type || 'mcq',
      difficulty: 'Thông hiểu',
      isGenerated: true,
      genKind: d.id,
      genSeed: seed
    };
    Object.keys(body).forEach(function (k) { q[k] = body[k]; });
    return isValidQuestion(q) ? q : null;
  }

  function generate(spec) {
    spec = spec || {};
    var pool = spec.type === 'rewrite'
      ? CORES.filter(function (c) { return c.id === 'rewrite_10'; })
      : CORES.filter(function (c) { return c.id !== 'rewrite_10'; });
    if (spec.ch) {
      var fp = pool.filter(function (c) { return c.ch === spec.ch; });
      if (fp.length) pool = fp;
    }
    for (var i = 0; i < 20; i++) {
      var seed = spec.seed && i === 0 ? spec.seed : newSeed();
      var r = makeRng(seed ^ 0x9e3779b9);
      var d = spec.kind ? CORES.find(function (c) { return c.id === spec.kind; }) : r.pick(pool);
      var q = d && makeQuestion(d, spec.type || 'mcq', seed, spec.tag);
      if (q) return q;
    }
    return null;
  }

  function reroll(q) {
    if (q.genKind) return generate({ kind: q.genKind, type: q.type });
    return generate({ ch: q.chapterId, type: q.type });
  }

  function adaptiveBatch(n, stats) {
    var w = ALL_U.map(function (u) {
      var s = (stats && stats[u]) || { ok: 0, total: 0 };
      return s.total < 3 ? 1.5 : 1 + 4 * (1 - s.ok / s.total);
    });
    var sum = w.reduce(function (a, b) { return a + b; }, 0);
    var r = makeRng(newSeed()), out = [];
    for (var i = 0; i < n; i++) {
      var x = r.next() * sum, ui = ALL_U.length - 1;
      for (var k = 0; k < w.length; k++) { x -= w[k]; if (x <= 0) { ui = k; break; } }
      var q = generate({ ch: ALL_U[ui], type: i === 4 ? 'rewrite' : 'mcq', tag: String(i) });
      if (q) out.push(q);
    }
    return out;
  }

  function unitBatch(ch, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var q = generate({ ch: ch, type: 'mcq', tag: String(i) });
      if (q) out.push(q);
    }
    return out;
  }

  var PRESETS = {
    A: { title: 'Đề 15 phút Tiếng Anh (12 câu)', minutes: 15, chapters: ALL_U, count: 12 },
    B: { title: 'Đề 50 phút · Giữa HK1 (Units 1–3)', minutes: 50, chapters: ['u1', 'u2', 'u3'], count: 40 },
    C: { title: 'Đề 50 phút · Cuối HK1 (Units 1–5)', minutes: 50, chapters: ['u1', 'u2', 'u3', 'u4', 'u5'], count: 40 },
    D: { title: 'Đề 50 phút · Giữa HK2 (Units 6–8)', minutes: 50, chapters: ['u6', 'u7', 'u8'], count: 40 },
    E: { title: 'Đề 50 phút · Cuối HK2 (Units 1–10)', minutes: 50, chapters: ALL_U, count: 40 },
    Z: { title: 'Đề tự thiết kế Tiếng Anh 11', minutes: 50, chapters: ALL_U, count: 20 }
  };

  function composeQuestions(cfg, seed) {
    var r = makeRng(seed), qs = [], mcqCores = CORES.filter(function (c) { return c.id !== 'rewrite_10'; });
    var seq = [];
    while (seq.length < cfg.count) seq = seq.concat(r.shuffle(cfg.chapters));
    for (var i = 0; i < cfg.count; i++) {
      var ch = seq[i];
      var pool = mcqCores.filter(function (c) { return c.ch === ch; });
      var d = r.pick(pool.length ? pool : mcqCores);
      var q = makeQuestion(d, 'mcq', r.int(1, MAX_SEED - 1), 'e' + i);
      if (q) qs.push(q);
    }
    return qs;
  }

  function composePreset(letter, seed) {
    var p = PRESETS[letter];
    if (!p) return null;
    seed = seed || newSeed();
    var code = makeCode(letter, seed);
    return { code: code, seed: seed, preset: letter, minutes: p.minutes, title: p.title + ' · ' + code, questions: composeQuestions(p, seed) };
  }

  function composeFromCode(codeStr) {
    var c = parseCode(codeStr);
    if (!c || !PRESETS[c.preset] || c.preset === 'Z') return null;
    return composePreset(c.preset, c.seed);
  }

  function composeCustom(spec) {
    var seed = spec.seed || newSeed();
    var code = makeCode('Z', seed);
    var cfg = { chapters: spec.chapters && spec.chapters.length ? spec.chapters : ALL_U, count: spec.count || 20 };
    var qs = composeQuestions(cfg, seed);
    return { code: code, seed: seed, preset: 'Z', minutes: spec.minutes || 45, title: 'Đề tự tạo (' + qs.length + ' câu) · ' + code, questions: qs };
  }

  global.ENG11_ENGINE = {
    MAX_SEED: MAX_SEED, cores: CORES, PRESETS: PRESETS,
    makeRng: makeRng, makeCode: makeCode, parseCode: parseCode,
    normalizeEngAnswer: normalizeEngAnswer, checkRewrite: checkRewrite,
    isValidQuestion: isValidQuestion, makeQuestion: makeQuestion,
    generate: generate, reroll: reroll,
    adaptiveBatch: adaptiveBatch, unitBatch: unitBatch,
    composePreset: composePreset, composeFromCode: composeFromCode, composeCustom: composeCustom
  };
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * Hệ Sinh Thái Học Tập Lớp 11 · Kết Nối Tri Thức
 * Module lõi dùng chung (window.HUB11):
 * - Đồng bộ hub11_global_ (streak, ngày thi, theme, fontScale)
 * - Đọc tiến độ realtime 4 môn (math11_kntt_, phys11_kntt_, chem11_kntt_, eng11_gs_)
 * - Sao lưu / Khôi phục gộp 4 môn ra 1 file JSON duy nhất
 * - Lập lịch ôn thi tổ hợp (A00, A01, D07, D01, ALL4)
 * - Đồng hồ Pomodoro 25/5 có âm báo Web Audio API
 * - Xuất bản in đề / PDF A4 (@media print)
 */
(function (global) {
  'use strict';

  var GLOBAL_PREFIX = 'hub11_global_';
  var BACKUP_PREFIXES = ['hub11_global_', 'math11_kntt_', 'phys11_kntt_', 'chem11_kntt_', 'eng11_gs_'];
  var ALLOWED_FONTS = ['0.875', '0.9375', '1', '1.0625', '1.125', '1.25', '1.375'];

  var SUBJECTS = [
    {
      id: 'toan11',
      name: 'Toán 11',
      book: 'SGK Kết nối tri thức',
      glyph: '∫',
      prefix: 'math11_kntt_',
      chaptersLabel: '9 chương · 33 bài',
      totalLessons: 33,
      href: '../toan11/',
      examHref: '../toan11/',
      color: '#2563eb'
    },
    {
      id: 'vatli11',
      name: 'Vật Lí 11',
      book: 'SGK Kết nối tri thức',
      glyph: 'λ',
      prefix: 'phys11_kntt_',
      chaptersLabel: '4 chương · 26 bài',
      totalLessons: 26,
      href: '../vatli11/',
      examHref: '../vatli11/',
      color: '#0284c7'
    },
    {
      id: 'hoahoc11',
      name: 'Hóa Học 11',
      book: 'SGK Kết nối tri thức',
      glyph: '⌬',
      prefix: 'chem11_kntt_',
      chaptersLabel: '6 chương · 25 bài',
      totalLessons: 25,
      href: '../hoahoc11/',
      examHref: '../hoahoc11/',
      color: '#0f766e'
    },
    {
      id: 'tienganh11',
      name: 'Tiếng Anh 11',
      book: 'Global Success (KNTT)',
      glyph: 'EN',
      prefix: 'eng11_gs_',
      chaptersLabel: '10 Units · 4 Reviews',
      totalLessons: 14,
      href: '../tienganh11/',
      examHref: '../tienganh11/',
      color: '#c2410c'
    }
  ];

  // Danh mục đầy đủ tên bài chuẩn SGK cả 4 môn (33 Toán + 26 Lí + 25 Hóa + 14 Anh)
  var SYLLABUS = {
    toan11: [
      { id: 'ch1_l1', ch: 'Ch. I', title: 'Bài 1: Giá trị lượng giác của góc lượng giác' },
      { id: 'ch1_l2', ch: 'Ch. I', title: 'Bài 2: Công thức lượng giác' },
      { id: 'ch1_l3', ch: 'Ch. I', title: 'Bài 3: Hàm số lượng giác' },
      { id: 'ch1_l4', ch: 'Ch. I', title: 'Bài 4: Phương trình lượng giác cơ bản' },
      { id: 'ch2_l5', ch: 'Ch. II', title: 'Bài 5: Dãy số' },
      { id: 'ch2_l6', ch: 'Ch. II', title: 'Bài 6: Cấp số cộng' },
      { id: 'ch2_l7', ch: 'Ch. II', title: 'Bài 7: Cấp số nhân' },
      { id: 'ch3_l8', ch: 'Ch. III', title: 'Bài 8: Mẫu số liệu ghép nhóm' },
      { id: 'ch3_l9', ch: 'Ch. III', title: 'Bài 9: Các số đặc trưng đo xu thế trung tâm' },
      { id: 'ch4_l10', ch: 'Ch. IV', title: 'Bài 10: Đường thẳng và mặt phẳng trong không gian' },
      { id: 'ch4_l11', ch: 'Ch. IV', title: 'Bài 11: Hai đường thẳng song song' },
      { id: 'ch4_l12', ch: 'Ch. IV', title: 'Bài 12: Đường thẳng và mặt phẳng song song' },
      { id: 'ch4_l13', ch: 'Ch. IV', title: 'Bài 13: Hai mặt phẳng song song' },
      { id: 'ch4_l14', ch: 'Ch. IV', title: 'Bài 14: Phép chiếu song song' },
      { id: 'ch5_l15', ch: 'Ch. V', title: 'Bài 15: Giới hạn của dãy số' },
      { id: 'ch5_l16', ch: 'Ch. V', title: 'Bài 16: Giới hạn của hàm số' },
      { id: 'ch5_l17', ch: 'Ch. V', title: 'Bài 17: Hàm số liên tục' },
      { id: 'ch6_l18', ch: 'Ch. VI', title: 'Bài 18: Lũy thừa với số mũ thực' },
      { id: 'ch6_l19', ch: 'Ch. VI', title: 'Bài 19: Lôgarit' },
      { id: 'ch6_l20', ch: 'Ch. VI', title: 'Bài 20: Hàm số mũ và hàm số lôgarit' },
      { id: 'ch6_l21', ch: 'Ch. VI', title: 'Bài 21: Phương trình, bất phương trình mũ và lôgarit' },
      { id: 'ch7_l22', ch: 'Ch. VII', title: 'Bài 22: Hai đường thẳng vuông góc' },
      { id: 'ch7_l23', ch: 'Ch. VII', title: 'Bài 23: Đường thẳng vuông góc với mặt phẳng' },
      { id: 'ch7_l24', ch: 'Ch. VII', title: 'Bài 24: Phép chiếu vuông góc. Góc đường và mặt' },
      { id: 'ch7_l25', ch: 'Ch. VII', title: 'Bài 25: Hai mặt phẳng vuông góc & Góc nhị diện' },
      { id: 'ch7_l26', ch: 'Ch. VII', title: 'Bài 26: Khoảng cách trong không gian' },
      { id: 'ch7_l27', ch: 'Ch. VII', title: 'Bài 27: Thể tích' },
      { id: 'ch8_l28', ch: 'Ch. VIII', title: 'Bài 28: Biến cố hợp, giao, độc lập' },
      { id: 'ch8_l29', ch: 'Ch. VIII', title: 'Bài 29: Công thức cộng xác suất' },
      { id: 'ch8_l30', ch: 'Ch. VIII', title: 'Bài 30: Công thức nhân xác suất độc lập' },
      { id: 'ch9_l31', ch: 'Ch. IX', title: 'Bài 31: Định nghĩa và ý nghĩa của đạo hàm' },
      { id: 'ch9_l32', ch: 'Ch. IX', title: 'Bài 32: Các quy tắc tính đạo hàm' },
      { id: 'ch9_l33', ch: 'Ch. IX', title: 'Bài 33: Đạo hàm cấp hai' }
    ],
    vatli11: [
      { id: 'p_ch1_b1', ch: 'Ch. 1', title: 'Bài 1: Dao động điều hòa' },
      { id: 'p_ch1_b2', ch: 'Ch. 1', title: 'Bài 2: Mô tả dao động điều hòa' },
      { id: 'p_ch1_b3', ch: 'Ch. 1', title: 'Bài 3: Vận tốc, gia tốc trong DĐĐH' },
      { id: 'p_ch1_b4', ch: 'Ch. 1', title: 'Bài 4: Bài tập về dao động điều hòa' },
      { id: 'p_ch1_b5', ch: 'Ch. 1', title: 'Bài 5: Động năng, thế năng. Chuyển hóa năng lượng' },
      { id: 'p_ch1_b6', ch: 'Ch. 1', title: 'Bài 6: Dao động tắt dần, cưỡng bức, cộng hưởng' },
      { id: 'p_ch1_b7', ch: 'Ch. 1', title: 'Bài 7: Bài tập về sự chuyển hóa năng lượng' },
      { id: 'p_ch2_b8', ch: 'Ch. 2', title: 'Bài 8: Mô tả sóng' },
      { id: 'p_ch2_b9', ch: 'Ch. 2', title: 'Bài 9: Sóng ngang. Sóng dọc. Sự truyền năng lượng' },
      { id: 'p_ch2_b10', ch: 'Ch. 2', title: 'Bài 10: Thực hành đo tần số của sóng âm' },
      { id: 'p_ch2_b11', ch: 'Ch. 2', title: 'Bài 11: Sóng điện từ' },
      { id: 'p_ch2_b12', ch: 'Ch. 2', title: 'Bài 12: Giao thoa sóng' },
      { id: 'p_ch2_b13', ch: 'Ch. 2', title: 'Bài 13: Sóng dừng' },
      { id: 'p_ch2_b14', ch: 'Ch. 2', title: 'Bài 14: Bài tập về sóng' },
      { id: 'p_ch2_b15', ch: 'Ch. 2', title: 'Bài 15: Thực hành đo tốc độ truyền âm' },
      { id: 'p_ch3_b16', ch: 'Ch. 3', title: 'Bài 16: Lực tương tác giữa hai điện tích' },
      { id: 'p_ch3_b17', ch: 'Ch. 3', title: 'Bài 17: Khái niệm điện trường' },
      { id: 'p_ch3_b18', ch: 'Ch. 3', title: 'Bài 18: Điện trường đều' },
      { id: 'p_ch3_b19', ch: 'Ch. 3', title: 'Bài 19: Thế năng điện' },
      { id: 'p_ch3_b20', ch: 'Ch. 3', title: 'Bài 20: Điện thế' },
      { id: 'p_ch3_b21', ch: 'Ch. 3', title: 'Bài 21: Tụ điện' },
      { id: 'p_ch4_b22', ch: 'Ch. 4', title: 'Bài 22: Cường độ dòng điện' },
      { id: 'p_ch4_b23', ch: 'Ch. 4', title: 'Bài 23: Điện trở. Định luật Ohm' },
      { id: 'p_ch4_b24', ch: 'Ch. 4', title: 'Bài 24: Nguồn điện' },
      { id: 'p_ch4_b25', ch: 'Ch. 4', title: 'Bài 25: Năng lượng và công suất điện' },
      { id: 'p_ch4_b26', ch: 'Ch. 4', title: 'Bài 26: Thực hành đo suất điện động & điện trở trong' }
    ],
    hoahoc11: [
      { id: 'h_ch1_b1', ch: 'Ch. 1', title: 'Bài 1: Khái niệm về cân bằng hóa học' },
      { id: 'h_ch1_b2', ch: 'Ch. 1', title: 'Bài 2: Cân bằng trong dung dịch nước' },
      { id: 'h_ch1_b3', ch: 'Ch. 1', title: 'Bài 3: Ôn tập chương 1' },
      { id: 'h_ch2_b4', ch: 'Ch. 2', title: 'Bài 4: Nitrogen' },
      { id: 'h_ch2_b5', ch: 'Ch. 2', title: 'Bài 5: Ammonia. Muối ammonium' },
      { id: 'h_ch2_b6', ch: 'Ch. 2', title: 'Bài 6: Một số hợp chất của nitrogen với oxygen' },
      { id: 'h_ch2_b7', ch: 'Ch. 2', title: 'Bài 7: Sulfur và sulfur dioxide' },
      { id: 'h_ch2_b8', ch: 'Ch. 2', title: 'Bài 8: Sulfuric acid và muối sulfate' },
      { id: 'h_ch2_b9', ch: 'Ch. 2', title: 'Bài 9: Ôn tập chương 2' },
      { id: 'h_ch3_b10', ch: 'Ch. 3', title: 'Bài 10: Hợp chất hữu cơ và hóa học hữu cơ' },
      { id: 'h_ch3_b11', ch: 'Ch. 3', title: 'Bài 11: Phương pháp tách biệt và tinh chế' },
      { id: 'h_ch3_b12', ch: 'Ch. 3', title: 'Bài 12: Công thức phân tử hợp chất hữu cơ' },
      { id: 'h_ch3_b13', ch: 'Ch. 3', title: 'Bài 13: Cấu tạo hóa học hợp chất hữu cơ' },
      { id: 'h_ch3_b14', ch: 'Ch. 3', title: 'Bài 14: Ôn tập chương 3' },
      { id: 'h_ch4_b15', ch: 'Ch. 4', title: 'Bài 15: Alkane' },
      { id: 'h_ch4_b16', ch: 'Ch. 4', title: 'Bài 16: Hydrocarbon không no (Alkene, Alkyne)' },
      { id: 'h_ch4_b17', ch: 'Ch. 4', title: 'Bài 17: Arene (Hydrocarbon thơm)' },
      { id: 'h_ch4_b18', ch: 'Ch. 4', title: 'Bài 18: Ôn tập chương 4' },
      { id: 'h_ch5_b19', ch: 'Ch. 5', title: 'Bài 19: Dẫn xuất halogen' },
      { id: 'h_ch5_b20', ch: 'Ch. 5', title: 'Bài 20: Alcohol' },
      { id: 'h_ch5_b21', ch: 'Ch. 5', title: 'Bài 21: Phenol' },
      { id: 'h_ch5_b22', ch: 'Ch. 5', title: 'Bài 22: Ôn tập chương 5' },
      { id: 'h_ch6_b23', ch: 'Ch. 6', title: 'Bài 23: Hợp chất carbonyl (Aldehyde, Ketone)' },
      { id: 'h_ch6_b24', ch: 'Ch. 6', title: 'Bài 24: Carboxylic acid' },
      { id: 'h_ch6_b25', ch: 'Ch. 6', title: 'Bài 25: Ôn tập chương 6' }
    ],
    tienganh11: [
      { id: 'e_u1', ch: 'Unit 1', title: 'Unit 1: A long and healthy life' },
      { id: 'e_u2', ch: 'Unit 2', title: 'Unit 2: The generation gap' },
      { id: 'e_u3', ch: 'Unit 3', title: 'Unit 3: Cities of the future' },
      { id: 'e_r1', ch: 'Review 1', title: 'Review 1 (Units 1 – 2 – 3)' },
      { id: 'e_u4', ch: 'Unit 4', title: 'Unit 4: ASEAN and Viet Nam' },
      { id: 'e_u5', ch: 'Unit 5', title: 'Unit 5: Global warming' },
      { id: 'e_r2', ch: 'Review 2', title: 'Review 2 (Units 4 – 5)' },
      { id: 'e_u6', ch: 'Unit 6', title: 'Unit 6: Preserving our heritage' },
      { id: 'e_u7', ch: 'Unit 7', title: 'Unit 7: Education options for school-leavers' },
      { id: 'e_u8', ch: 'Unit 8', title: 'Unit 8: Becoming independent' },
      { id: 'e_r3', ch: 'Review 3', title: 'Review 3 (Units 6 – 7 – 8)' },
      { id: 'e_u9', ch: 'Unit 9', title: 'Unit 9: Social issues' },
      { id: 'e_u10', ch: 'Unit 10', title: 'Unit 10: The ecosystem' },
      { id: 'e_r4', ch: 'Review 4', title: 'Review 4 (Units 9 – 10)' }
    ]
  };

  var COMBOS = [
    { id: 'A00', label: 'A00 (Toán - Lí - Hóa)', subjects: ['toan11', 'vatli11', 'hoahoc11'] },
    { id: 'A01', label: 'A01 (Toán - Lí - Anh)', subjects: ['toan11', 'vatli11', 'tienganh11'] },
    { id: 'D07', label: 'D07 (Toán - Hóa - Anh)', subjects: ['toan11', 'hoahoc11', 'tienganh11'] },
    { id: 'D01', label: 'D01 (Toán - Anh)', subjects: ['toan11', 'tienganh11'] },
    { id: 'ALL4', label: 'Cả 4 môn (Toán - Lí - Hóa - Anh)', subjects: ['toan11', 'vatli11', 'hoahoc11', 'tienganh11'] }
  ];

  /* ---------- Storage helpers ---------- */
  function readRaw(key) {
    try { return global.localStorage ? global.localStorage.getItem(key) : null; } catch (e) { return null; }
  }
  function writeRaw(key, val) {
    try { if (global.localStorage) global.localStorage.setItem(key, val); } catch (e) {}
  }
  function readJson(fullKey, fallback) {
    var raw = readRaw(fullKey);
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }
  function writeJson(fullKey, val) {
    try { writeRaw(fullKey, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- Global Hub Sync ---------- */
  function getGlobalStreak() {
    return readJson(GLOBAL_PREFIX + 'streak', { count: 0, lastDate: '' });
  }

  function touchGlobalStreak() {
    var st = getGlobalStreak();
    var today = new Date().toISOString().slice(0, 10);
    if (st.lastDate === today) return st;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var yesterday = y.toISOString().slice(0, 10);
    st.count = st.lastDate === yesterday ? (st.count || 0) + 1 : 1;
    st.lastDate = today;
    writeJson(GLOBAL_PREFIX + 'streak', st);
    return st;
  }

  function getTargetExamDate() {
    return readRaw(GLOBAL_PREFIX + 'targetExamDate') || readRaw('math11_kntt_exam_date') || '';
  }

  function setTargetExamDate(isoDate) {
    var clean = /^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || '')) ? String(isoDate) : '';
    writeRaw(GLOBAL_PREFIX + 'targetExamDate', clean);
    // Đồng bộ xuống các môn dùng chung ngày thi
    if (clean) {
      writeJson('math11_kntt_exam_date', clean);
      writeJson('phys11_kntt_exam_date', clean);
      writeJson('chem11_kntt_exam_date', clean);
      writeJson('eng11_gs_exam_date', clean);
    }
    return clean;
  }

  function daysUntil(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var p = dateStr.split('-').map(Number);
    var target = new Date(p[0], p[1] - 1, p[2]).getTime();
    return Math.round((target - today) / 86400000);
  }

  function getTheme() {
    return readRaw(GLOBAL_PREFIX + 'theme') || readRaw('vatli11_theme') || 'system';
  }

  function applyTheme(mode) {
    var m = mode === 'dark' || mode === 'light' ? mode : 'system';
    writeRaw(GLOBAL_PREFIX + 'theme', m);
    writeRaw('vatli11_theme', m);
    if (typeof document !== 'undefined') {
      var prefersDark = global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches;
      var isDark = m === 'dark' || (m === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', isDark);
      var meta = document.getElementById('meta-theme-color');
      if (meta) meta.setAttribute('content', isDark ? '#0B1120' : '#F8FAFC');
      return isDark;
    }
    return m === 'dark';
  }

  function toggleTheme() {
    var isDarkNow = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    return applyTheme(isDarkNow ? 'light' : 'dark');
  }

  function getFontScale() {
    var v = readRaw(GLOBAL_PREFIX + 'fontScale') || readRaw('vatli11_font_scale') || '1';
    return ALLOWED_FONTS.indexOf(v) !== -1 ? v : '1';
  }

  function setFontScale(val) {
    var s = String(val);
    if (ALLOWED_FONTS.indexOf(s) === -1) s = '1';
    writeRaw(GLOBAL_PREFIX + 'fontScale', s);
    writeRaw('vatli11_font_scale', s);
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--font-scale', s);
    }
    return s;
  }

  /* ---------- Realtime Subject Snapshots ---------- */
  function getSubjectSnapshot(id) {
    var sub = SUBJECTS.find(function (s) { return s.id === id; });
    if (!sub) return null;
    var doneObj = readJson(sub.prefix + 'done_lessons', {});
    var doneLessons = Object.keys(doneObj).filter(function (k) { return !!doneObj[k]; }).length;
    var history = readJson(sub.prefix + 'exam_history', []);
    if (!Array.isArray(history)) history = [];
    var latestScore = history.length ? Number(history[history.length - 1].score) : null;
    var avgScore = history.length
      ? Math.round((history.reduce(function (s, e) { return s + (Number(e.score) || 0); }, 0) / history.length) * 100) / 100
      : null;
    var mistakes = readJson(sub.prefix + 'mistakes', {});
    var mistakeCount = mistakes && typeof mistakes === 'object' ? Object.keys(mistakes).length : 0;
    var fcStatus = readJson(sub.prefix + 'fc_status', {});
    var fcKnown = Object.keys(fcStatus).filter(function (k) { return fcStatus[k] === 'known'; }).length;
    var pct = sub.totalLessons > 0 ? Math.min(100, Math.round((doneLessons / sub.totalLessons) * 100)) : 0;

    return {
      id: sub.id,
      name: sub.name,
      book: sub.book,
      glyph: sub.glyph,
      chaptersLabel: sub.chaptersLabel,
      href: sub.href,
      examHref: sub.examHref,
      color: sub.color,
      doneLessons: doneLessons,
      totalLessons: sub.totalLessons,
      pct: pct,
      latestScore: isFinite(latestScore) ? latestScore : null,
      avgScore: isFinite(avgScore) ? avgScore : null,
      mistakeCount: mistakeCount,
      fcKnown: fcKnown,
      examCount: history.length
    };
  }

  function getAllSnapshots() {
    return SUBJECTS.map(function (s) { return getSubjectSnapshot(s.id); });
  }

  /* ---------- Unified JSON Backup / Restore (5 prefixes) ---------- */
  function exportEcosystemJson() {
    var data = {};
    if (global.localStorage) {
      for (var i = 0; i < global.localStorage.length; i++) {
        var k = global.localStorage.key(i);
        if (!k) continue;
        if (BACKUP_PREFIXES.some(function (p) { return k.indexOf(p) === 0; })) {
          data[k] = global.localStorage.getItem(k);
        }
      }
    }
    return JSON.stringify({
      app: 'hoc11_ecosystem',
      version: 1,
      exportedAt: new Date().toISOString(),
      keys: data
    }, null, 2);
  }

  function importEcosystemJson(rawText) {
    var obj;
    try { obj = JSON.parse(rawText); } catch (e) { return { ok: false, message: 'File JSON không hợp lệ.' }; }
    if (!obj || typeof obj !== 'object' || !obj.keys || typeof obj.keys !== 'object') {
      return { ok: false, message: 'Cấu trúc file sao lưu không đúng chuẩn Hệ Sinh Thái Lớp 11.' };
    }
    var count = 0;
    Object.keys(obj.keys).forEach(function (k) {
      if (BACKUP_PREFIXES.some(function (p) { return k.indexOf(p) === 0; })) {
        writeRaw(k, String(obj.keys[k]));
        count++;
      }
    });
    return { ok: true, count: count };
  }

  /* ---------- Combo Study Schedule Generator ---------- */
  function buildComboSchedule(comboId, targetDate) {
    var combo = COMBOS.find(function (c) { return c.id === comboId; }) || COMBOS[0];
    var dLeft = daysUntil(targetDate);
    var numDays = dLeft !== null && dLeft >= 1 ? Math.min(30, dLeft) : 14;
    var queues = {};
    var maxLen = 0;
    combo.subjects.forEach(function (sid) {
      var sub = SUBJECTS.find(function (s) { return s.id === sid; });
      var doneMap = readJson((sub ? sub.prefix : '') + 'done_lessons', {});
      var items = (SYLLABUS[sid] || []).filter(function (l) { return !doneMap[l.id]; }).map(function (l) {
        return { subjectId: sid, subjectName: sub.name, color: sub.color, id: l.id, ch: l.ch, title: l.title };
      });
      queues[sid] = items;
      if (items.length > maxLen) maxLen = items.length;
    });

    // Xen kẽ tròn vòng các môn
    var interleaved = [];
    for (var idx = 0; idx < maxLen; idx++) {
      combo.subjects.forEach(function (sid) {
        if (queues[sid][idx]) interleaved.push(queues[sid][idx]);
      });
    }

    var days = [];
    var now = new Date();
    var perDay = Math.max(1, Math.ceil(interleaved.length / numDays));
    for (var d = 0; d < numDays; d++) {
      var slice = interleaved.slice(d * perDay, (d + 1) * perDay);
      if (slice.length === 0) break;
      var dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
      days.push({
        dayNumber: d + 1,
        dateIso: dt.toISOString().slice(0, 10),
        items: slice
      });
    }
    return { combo: combo, totalItems: interleaved.length, numDays: days.length, days: days };
  }

  /* ---------- Pomodoro 25/5 + Web Audio Chime ---------- */
  var pomo = {
    mode: 'focus', // focus | break
    running: false,
    remainingSec: 25 * 60,
    timerId: null
  };

  function playChime() {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch (e) {}
  }

  function fmtMmSs(sec) {
    if (sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function renderPomodoroCard() {
    return (
      '<div class="card stack-xs" id="hub-pomo-card">' +
        '<div class="row-between">' +
          '<strong class="text-sm">Đồng hồ tập trung Pomodoro</strong>' +
          '<span class="badge ' + (pomo.mode === 'focus' ? 'badge-brand' : 'badge-success') + '" id="hub-pomo-mode">' +
            (pomo.mode === 'focus' ? 'Học 25 phút' : 'Nghỉ 5 phút') +
          '</span>' +
        '</div>' +
        '<div class="row-between" style="align-items:center;">' +
          '<span id="hub-pomo-clock" class="tabular-nums" style="font-size:1.75rem; font-weight:700; letter-spacing:-0.02em;">' + fmtMmSs(pomo.remainingSec) + '</span>' +
          '<div class="row" style="gap:6px;">' +
            '<button type="button" class="btn ' + (pomo.running ? 'btn-danger' : 'btn-primary') + ' btn-sm" id="hub-pomo-toggle">' + (pomo.running ? 'Tạm dừng' : 'Bắt đầu') + '</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="hub-pomo-switch">Đổi phiên</button>' +
            '<button type="button" class="btn btn-subtle btn-sm" id="hub-pomo-reset">Đặt lại</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function bindPomodoro(root, onToast) {
    if (!root) return;
    var tog = root.querySelector('#hub-pomo-toggle');
    var sw = root.querySelector('#hub-pomo-switch');
    var rst = root.querySelector('#hub-pomo-reset');
    function syncUi() {
      var clk = document.getElementById('hub-pomo-clock');
      var md = document.getElementById('hub-pomo-mode');
      var tg = document.getElementById('hub-pomo-toggle');
      if (clk) clk.textContent = fmtMmSs(pomo.remainingSec);
      if (md) {
        md.textContent = pomo.mode === 'focus' ? 'Học 25 phút' : 'Nghỉ 5 phút';
        md.className = 'badge ' + (pomo.mode === 'focus' ? 'badge-brand' : 'badge-success');
      }
      if (tg) {
        tg.textContent = pomo.running ? 'Tạm dừng' : 'Bắt đầu';
        tg.className = 'btn ' + (pomo.running ? 'btn-danger' : 'btn-primary') + ' btn-sm';
      }
    }
    if (tog) tog.addEventListener('click', function () {
      if (pomo.running) {
        clearInterval(pomo.timerId);
        pomo.timerId = null;
        pomo.running = false;
      } else {
        pomo.running = true;
        pomo.timerId = setInterval(function () {
          pomo.remainingSec -= 1;
          if (pomo.remainingSec <= 0) {
            playChime();
            touchGlobalStreak();
            pomo.mode = pomo.mode === 'focus' ? 'break' : 'focus';
            pomo.remainingSec = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
            clearInterval(pomo.timerId);
            pomo.timerId = null;
            pomo.running = false;
            if (onToast) onToast(pomo.mode === 'break' ? 'Hết 25 phút học — nghỉ giải lao 5 phút!' : 'Hết giờ nghỉ — bắt đầu phiên học mới!');
          }
          syncUi();
        }, 1000);
      }
      syncUi();
    });
    if (sw) sw.addEventListener('click', function () {
      if (pomo.timerId) { clearInterval(pomo.timerId); pomo.timerId = null; }
      pomo.running = false;
      pomo.mode = pomo.mode === 'focus' ? 'break' : 'focus';
      pomo.remainingSec = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
      syncUi();
    });
    if (rst) rst.addEventListener('click', function () {
      if (pomo.timerId) { clearInterval(pomo.timerId); pomo.timerId = null; }
      pomo.running = false;
      pomo.remainingSec = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
      syncUi();
    });
  }

  /* ---------- A4 Printable Exam Sheet (@media print) ---------- */
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function printExamA4(title, questions, opts) {
    if (typeof document === 'undefined' || !Array.isArray(questions) || questions.length === 0) return;
    opts = opts || {};
    var sheet = document.getElementById('hub11-print-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'hub11-print-sheet';
      document.body.appendChild(sheet);
    }
    var letters = ['A', 'B', 'C', 'D'];
    var parts = [
      { type: 'mcq', title: 'PHẦN I. Trắc nghiệm nhiều phương án lựa chọn' },
      { type: 'true_false', title: 'PHẦN II. Trắc nghiệm đúng sai' },
      { type: 'short_answer', title: 'PHẦN III. Trắc nghiệm trả lời ngắn' }
    ];
    var html = '<div class="pr-header"><h1>' + escapeHtml(title || 'Đề ôn tập Lớp 11') + '</h1>' +
      '<div class="pr-meta">Hệ Sinh Thái Lớp 11 · Kết Nối Tri Thức' + (opts.minutes ? ' · Thời gian: ' + opts.minutes + ' phút' : '') + (opts.examCode ? ' · Mã đề: ' + escapeHtml(opts.examCode) : '') + '</div></div>';
    var qNum = 0;
    var keyItems = [];
    parts.forEach(function (pt) {
      var list = questions.filter(function (q) { return q.type === pt.type; });
      if (!list.length) return;
      html += '<div class="pr-section">' + escapeHtml(pt.title) + '</div>';
      list.forEach(function (q) {
        qNum++;
        html += '<div class="pr-q"><div class="pr-q-stem"><strong>Câu ' + qNum + '.</strong> ' + escapeHtml(q.stem || '') + '</div>';
        if (q.tableHtml) html += '<div class="pr-table">' + q.tableHtml + '</div>';
        if (q.type === 'mcq' && Array.isArray(q.options)) {
          html += '<div class="pr-opts">' + q.options.map(function (o, idx) {
            return '<div><strong>' + letters[idx] + '.</strong> ' + escapeHtml(o) + '</div>';
          }).join('') + '</div>';
          keyItems.push('Câu ' + qNum + ': ' + letters[q.answer]);
        } else if (q.type === 'true_false' && Array.isArray(q.statements)) {
          html += '<ol type="a" class="pr-tf-list">' + q.statements.map(function (st) {
            return '<li>' + escapeHtml(st.text) + '</li>';
          }).join('') + '</ol>';
          keyItems.push('Câu ' + qNum + ': ' + q.statements.map(function (st) { return st.label + ':' + (st.answer ? 'Đ' : 'S'); }).join(' '));
        } else {
          html += '<div style="margin-top:4pt;">Trả lời: ....................</div>';
          keyItems.push('Câu ' + qNum + ': ' + String(q.answer).replace('.', ','));
        }
        html += '</div>';
      });
    });
    if (opts.includeKey) {
      html += '<div class="pr-ans-box"><strong>ĐÁP ÁN THAM KHẢO</strong><div class="pr-ans-grid" style="margin-top:6pt;">' +
        keyItems.map(function (k) { return '<div>' + escapeHtml(k) + '</div>'; }).join('') +
      '</div></div>';
    }
    sheet.innerHTML = html;
    if (global.renderMathInElement) {
      try {
        global.renderMathInElement(sheet, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false,
          strict: false
        });
      } catch (e) {}
    }
    setTimeout(function () { if (global.print) global.print(); }, 80);
  }

  global.HUB11 = {
    GLOBAL_PREFIX: GLOBAL_PREFIX,
    BACKUP_PREFIXES: BACKUP_PREFIXES,
    SUBJECTS: SUBJECTS,
    SYLLABUS: SYLLABUS,
    COMBOS: COMBOS,
    getGlobalStreak: getGlobalStreak,
    touchGlobalStreak: touchGlobalStreak,
    getTargetExamDate: getTargetExamDate,
    setTargetExamDate: setTargetExamDate,
    daysUntil: daysUntil,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    getFontScale: getFontScale,
    setFontScale: setFontScale,
    getSubjectSnapshot: getSubjectSnapshot,
    getAllSnapshots: getAllSnapshots,
    exportEcosystemJson: exportEcosystemJson,
    importEcosystemJson: importEcosystemJson,
    buildComboSchedule: buildComboSchedule,
    renderPomodoroCard: renderPomodoroCard,
    bindPomodoro: bindPomodoro,
    printExamA4: printExamA4
  };

  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);

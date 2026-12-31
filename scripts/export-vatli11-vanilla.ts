/**
 * Xuất 100% dữ liệu thực đã kiểm định từ src/content/ sang public/vatli11/data.js
 * Chạy: npx.cmd tsx scripts/export-vatli11-vanilla.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAIN_CHAPTERS } from '../src/content/curriculum';
import { SAMPLE_LESSONS } from '../src/content/sample-lessons';
import { EXTRA_LESSONS } from '../src/content/lessons-extra';
import { FORMULAS } from '../src/content/formulas';
import { ALL_BUILTIN_QUESTIONS } from '../src/content/question-bank';
import type { Lesson, Question } from '../src/content/schemas';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = path.join(ROOT, 'public', 'vatli11', 'data.js');

const allLessonsMap = new Map<string, Lesson>();
for (const l of [...SAMPLE_LESSONS, ...EXTRA_LESSONS]) {
  allLessonsMap.set(l.id, l);
}

const SIM_MAP: Record<string, string> = {
  'dao-dong': 'osc',
  'song-dung': 'wave',
  'khe-young': 'wave',
  'dien-truong': 'field',
  'mach-dien': 'circuit',
};

function escHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripEmojis(s: string): string {
  return String(s || '').replace(/[\u{1F680}\u{2728}\u{1F525}\u{1F4A1}\u{1F389}\u{1F916}\u{26A0}\u{FE0F}\u{270F}\u{1F6A9}]/gu, '');
}

// Convert markdown bold **...** safely inside HTML lesson blocks (keep $...$ valid for both HTML and strict KaTeX)
function mdToHtml(raw: string): string {
  const s = stripEmojis(String(raw || ''));
  const parts = s.split(/(\$[^$]+\$)/g);
  return parts
    .map((p) => {
      if (p.startsWith('$') && p.endsWith('$')) {
        return p.replace(/</g, '\\lt ').replace(/>/g, '\\gt ');
      }
      return escHtml(p).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>');
    })
    .join('');
}

function buildLessonBlocks(lesson: Lesson | undefined, fallbackTitle: string) {
  if (!lesson) {
    return {
      theoryHtml: `<p>${escHtml(fallbackTitle)} — ôn trọng tâm định nghĩa, công thức SI và bài tập vận dụng.</p>`,
      methodsHtml: '<p>Tóm tắt dữ kiện theo đơn vị chuẩn SI trước khi thay số.</p>',
      casioTipsHtml: '<p>Dùng Trạm Công Cụ Vật Lí hoặc Casio 580 để kiểm tra đổi tiếp đầu ngữ SI.</p>',
      trap: 'Luôn kiểm tra đơn vị cm, mm, μm, nm, ms, kHz, μC, nF trước khi bấm máy.',
      labId: '',
    };
  }
  const theoryParts: string[] = [];
  theoryParts.push(`<p><strong>Hiện tượng trọng tâm:</strong> ${mdToHtml(lesson.phenomenon.description)}</p>`);
  for (const c of lesson.cards) {
    theoryParts.push(`<p><strong>${escHtml(stripEmojis(c.title))}:</strong> ${mdToHtml(c.body)}</p>`);
  }
  theoryParts.push(`<p><strong>Ghi nhớ cốt lõi:</strong> ${mdToHtml(lesson.summaryCard.keyTakeaway)}</p>`);

  const methodParts: string[] = [];
  for (const ex of lesson.workedExamples) {
    const lines = ex.lines
      .map((ln) => `<li><strong>${escHtml(stripEmojis(ln.label))}:</strong> ${mdToHtml(ln.text)}</li>`)
      .join('');
    methodParts.push(
      `<p><strong>${escHtml(stripEmojis(ex.title))}:</strong> ${mdToHtml(ex.prompt)}</p>` +
        `<ul>${lines}</ul>` +
        `<p><em>Lưu ý ví dụ:</em> ${mdToHtml(ex.trapNote)}</p>`,
    );
  }
  const casioParts: string[] = [];
  if (lesson.guidedFills.length > 0) {
    const g = lesson.guidedFills[0];
    casioParts.push(
      `<p><strong>Tự kiểm nhanh:</strong> ${mdToHtml(g.prompt)} — ${mdToHtml(g.hint)}</p>`,
    );
  } else {
    casioParts.push('<p>Kiểm tra kết quả bằng Trạm Công Cụ Vật Lí (đổi đơn vị SI &amp; giải nhanh) ngay trên thanh công cụ.</p>');
  }

  return {
    theoryHtml: theoryParts.join(''),
    methodsHtml: methodParts.join('') || '<p>Áp dụng công thức chuẩn SI và giải từng bước.</p>',
    casioTipsHtml: casioParts.join(''),
    trap: stripEmojis(lesson.summaryCard.topTrap || 'Kiểm tra kỹ đơn vị SI trước khi tính toán.'),
    labId: lesson.phenomenon.simId ? SIM_MAP[lesson.phenomenon.simId] || '' : '',
  };
}

function mapDifficulty(d: string): string {
  if (d === 'biet') return 'Nhận biết';
  if (d === 'hieu') return 'Thông hiểu';
  return 'Vận dụng';
}

function mapQuestion(q: Question, customId?: string) {
  const id = customId || q.id;
  const base: Record<string, unknown> = {
    id,
    chapterId: q.chapter,
    lessonId: q.lessonId === 'c2-b12b' ? 'c2-b12' : q.lessonId,
    difficulty: mapDifficulty(q.difficulty),
    stem: stripEmojis(q.prompt),
    hint: stripEmojis(q.hints?.[0] || ''),
    explanation: stripEmojis(
      (q.solution?.steps || []).join(' ') || q.solution?.trapNote || 'Áp dụng công thức chuẩn SGK.',
    ),
    trap: stripEmojis(q.solution?.trapNote || ''),
  };

  if (q.type === 'multiple_choice' && q.options) {
    const keyIdx = ['A', 'B', 'C', 'D'].indexOf(String(q.correctAnswer));
    return {
      ...base,
      type: 'mcq',
      options: q.options.map((o) => stripEmojis(o.text)),
      answer: keyIdx >= 0 ? keyIdx : 0,
    };
  }
  if (q.type === 'true_false' && q.statements && Array.isArray(q.correctAnswer)) {
    const ansArr = q.correctAnswer as boolean[];
    return {
      ...base,
      type: 'true_false',
      statements: q.statements.map((st, idx) => ({
        label: 'abcd'[idx],
        text: stripEmojis(st.text),
        answer: Boolean(ansArr[idx]),
        explain: stripEmojis(st.explanation || ''),
      })),
    };
  }
  if (q.type === 'short_answer') {
    const num = Number(q.correctAnswer);
    const tol = q.rounding?.tolerance ?? Math.max(0.01, Math.abs(num) * 0.01);
    return {
      ...base,
      type: 'short_answer',
      unit: q.unit || '',
      answer: num,
      tolerance: tol,
    };
  }
  return {
    ...base,
    type: 'essay',
    rubric: (q.rubric || []).map((r) => `${stripEmojis(r.criterion)} (${r.maxPoints}đ)`),
  };
}

// Build 4 chapters · exactly 26 lessons (merge c2-b12b into c2-b12)
const youngLesson = allLessonsMap.get('c2-b12b');
const chaptersOut = MAIN_CHAPTERS.map((ch, cIdx) => {
  const chLessons = ch.lessons.filter((l) => l.id !== 'c2-b12b');
  const lessons = chLessons.map((meta) => {
    const src = allLessonsMap.get(meta.id);
    const built = buildLessonBlocks(src, meta.title);
    let title = `${meta.label}: ${meta.title}`;
    let theoryHtml = built.theoryHtml;
    let methodsHtml = built.methodsHtml;
    let trap = built.trap;
    if (meta.id === 'c2-b12' && youngLesson) {
      title = 'Bài 12: Giao thoa sóng (Sóng cơ & Khe Young)';
      const yb = buildLessonBlocks(youngLesson, youngLesson.title);
      theoryHtml += `<hr style="margin:10px 0; border:none; border-top:1px dashed var(--border-subtle);" /><h4>Phần mở rộng: Giao thoa ánh sáng khe Young</h4>${yb.theoryHtml}`;
      methodsHtml += yb.methodsHtml;
      trap = `${built.trap} | Khe Young: ${yb.trap}`;
    }
    return {
      id: `p_${meta.id}`,
      title: stripEmojis(title),
      subtitle: stripEmojis(meta.subtitle),
      theoryHtml,
      methodsHtml,
      casioTipsHtml: built.casioTipsHtml,
      trap,
      labId: built.labId,
    };
  });

  const chFormulas = FORMULAS.filter((f) => f.chapter === ch.id);
  const flashcards = chFormulas.map((f) => ({
    id: `pfc_${f.id}`,
    front: stripEmojis(f.flashcardPrompt || f.title),
    back: `$${f.latex}$`,
    note: stripEmojis(
      (f.symbols || []).map((s) => `$${s.symbol}$: ${s.meaning} (${s.unitSI})`).join('; ') || f.condition || '',
    ),
    trap: stripEmojis(f.trap || ''),
  }));

  const chQs = ALL_BUILTIN_QUESTIONS.filter((q) => q.chapter === ch.id);
  const practiceQs = chQs.filter((q) => !q.examPoolOnly).map((q) => mapQuestion(q));

  return {
    id: ch.id,
    number: `Chương ${cIdx + 1}`,
    title: stripEmojis(ch.title),
    subtitle: stripEmojis(ch.subtitle),
    semester: ch.semester === 'Học kì I' ? 'HK I' : 'HK II',
    lessons,
    flashcards,
    questions: practiceQs,
  };
});

// Formulas list for Sổ CT tab
const formulasOut = FORMULAS.map((f) => ({
  id: f.id,
  chapterId: f.chapter,
  chapterNumber: f.chapter === 'ch0' ? 'Nền tảng' : `Chương ${f.chapter.slice(2)}`,
  title: stripEmojis(f.title),
  latex: f.latex,
  derived: f.derived || [],
  symbols: (f.symbols || []).map((s) => ({ symbol: s.symbol, meaning: stripEmojis(s.meaning), unitSI: s.unitSI })),
  condition: stripEmojis(f.condition || ''),
  trap: stripEmojis(f.trap || ''),
}));

// Diagnostic: 18 basic questions (5 ch1 + 5 ch2 + 4 ch3 + 4 ch4)
const diagTargets: Record<string, number> = { ch1: 5, ch2: 5, ch3: 4, ch4: 4 };
const diagnosticOut: Record<string, unknown>[] = [];
for (const [chId, need] of Object.entries(diagTargets)) {
  const pool = ALL_BUILTIN_QUESTIONS.filter(
    (q) => q.chapter === chId && !q.examPoolOnly && (q.type === 'multiple_choice' || q.type === 'short_answer'),
  );
  const sorted = [...pool].sort((a, b) => (a.difficulty === 'biet' ? 0 : 1) - (b.difficulty === 'biet' ? 0 : 1));
  sorted.slice(0, need).forEach((q, i) => diagnosticOut.push(mapQuestion(q, `pdiag_${chId}_${i + 1}`)));
}

// 4 official fixed 50-minute exams (examPoolOnly first, then practice pool)
function buildOfficialExam(
  id: string,
  number: string,
  title: string,
  scope: string,
  chapters: string[],
  prefix: string,
) {
  const pool = ALL_BUILTIN_QUESTIONS.filter((q) => chapters.includes(q.chapter));
  const prefer = [...pool.filter((q) => q.examPoolOnly), ...pool.filter((q) => !q.examPoolOnly)];
  const mcqs = prefer.filter((q) => q.type === 'multiple_choice').slice(0, 12);
  const tfs = prefer.filter((q) => q.type === 'true_false').slice(0, 4);
  const sas = prefer.filter((q) => q.type === 'short_answer').slice(0, 6);
  const chosen = [...mcqs, ...tfs, ...sas].map((q, i) => mapQuestion(q, `${prefix}_${i + 1}`));
  return { id, number, title, scope, minutes: 50, questions: chosen };
}

const examsOut = [
  buildOfficialExam('pexam_gk1', 'Đề số 1', 'Đề Thi Giữa Học Kì I (50 phút)', 'Chương 1 · Dao động', ['ch1'], 'px1'),
  buildOfficialExam('pexam_ck1', 'Đề số 2', 'Đề Thi Cuối Học Kì I (50 phút)', 'Chương 1–2 · Dao động & Sóng', ['ch1', 'ch2'], 'px2'),
  buildOfficialExam('pexam_gk2', 'Đề số 3', 'Đề Thi Giữa Học Kì II (50 phút)', 'Chương 3 · Điện trường', ['ch3'], 'px3'),
  buildOfficialExam('pexam_ck2', 'Đề số 4', 'Đề Thi Cuối Học Kì II / Tổng ôn (50 phút)', 'Chương 1–4 · Cả năm', ['ch1', 'ch2', 'ch3', 'ch4'], 'px4'),
];

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
const banner = `/*
 * Vật Lí 11 · Kết nối tri thức — Dữ liệu xuất trực tiếp từ src/content/ (không chỉnh tay).
 * Gồm: 4 chương · 26 bài (đã gộp 12b khe Young vào Bài 12), 36 công thức, 18 câu chẩn đoán, 4 đề 50 phút.
 */
(function (global) {
  'use strict';
  global.PHYS11_DATA = ${JSON.stringify(chaptersOut)};
  global.PHYS11_FORMULAS = ${JSON.stringify(formulasOut)};
  global.PHYS11_DIAGNOSTIC = ${JSON.stringify(diagnosticOut)};
  global.PHYS11_EXAMS = ${JSON.stringify(examsOut)};
})(typeof window !== 'undefined' ? window : globalThis);
`;

fs.writeFileSync(OUT_FILE, banner, 'utf8');
const totalLessons = chaptersOut.reduce((s, c) => s + c.lessons.length, 0);
const totalQs = chaptersOut.reduce((s, c) => s + c.questions.length, 0);
console.log(
  `EXPORT_PHYS11_OK: ${chaptersOut.length} chapters, ${totalLessons} lessons, ${formulasOut.length} formulas, ${totalQs} practice Qs, ${diagnosticOut.length} diag, ${examsOut.length} exams (${examsOut.map((e) => e.questions.length).join('/')}) -> ${(banner.length / 1024).toFixed(1)} KB`,
);

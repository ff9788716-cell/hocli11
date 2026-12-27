import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { FULL_CURRICULUM } from '../src/content/curriculum';
import { FORMULAS } from '../src/content/formulas';
import { SAMPLE_LESSONS } from '../src/content/sample-lessons';
import { FormulaItemSchema, LessonSchema, QuestionSchema, type Question } from '../src/content/schemas';
import { ALL_BUILTIN_QUESTIONS, EXAM_ONLY_QUESTIONS, EXTRA_EXAM_CONFIGS, MOCK_EXAM_CONFIGS, PRACTICE_QUESTIONS } from '../src/content/question-bank';
import { buildExamFromConfig } from '../src/lib/exam-generator';
import { gradeQuestion } from '../src/lib/grading';
import { scanParsedTextIssues } from '../src/lib/latex-guard';
import { formatNumberVN } from '../src/lib/number-parse';
import { verifyParametricQuestion } from '../src/lib/parametric-engine';
import { INDEPENDENT_SOLVERS, answersMatch } from './independent-solvers';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

function validateKatex(label: string, tex: string, displayMode: boolean, errors: string[]) {
  try {
    katex.renderToString(tex, {
      displayMode,
      throwOnError: true,
      trust: false,
      strict: 'ignore',
    });
  } catch (err) {
    errors.push(`KaTeX lỗi [${label}]: "${tex}" -> ${err instanceof Error ? err.message : String(err)}`);
  }
}

function run() {
  const errors: string[] = [];

  // 1) Validate all schemas
  FORMULAS.forEach((f) => FormulaItemSchema.parse(f));
  SAMPLE_LESSONS.forEach((l) => LessonSchema.parse(l));
  ALL_BUILTIN_QUESTIONS.forEach((q) => QuestionSchema.parse(q));

  // 2) Unique IDs
  const checkUnique = (label: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`Trùng ${label} ID: ${id}`);
      seen.add(id);
    }
  };
  checkUnique('Formula', FORMULAS.map((f) => f.id));
  checkUnique('Lesson', SAMPLE_LESSONS.map((l) => l.id));
  checkUnique('Question', ALL_BUILTIN_QUESTIONS.map((q) => q.id));

  // 3) Referential integrity & 34/34 lessons coverage
  const validTopics = new Set(FULL_CURRICULUM.flatMap((c) => c.lessons.map((l) => l.topicId)));
  const qMap = new Map(ALL_BUILTIN_QUESTIONS.map((q) => [q.id, q]));
  const fMap = new Map(FORMULAS.map((f) => [f.id, f]));

  for (const f of FORMULAS) {
    if (!validTopics.has(f.topicId)) errors.push(`Formula ${f.id} có topicId không hợp lệ: ${f.topicId}`);
  }
  for (const q of ALL_BUILTIN_QUESTIONS) {
    if (!validTopics.has(q.topicId)) errors.push(`Question ${q.id} có topicId không hợp lệ: ${q.topicId}`);
  }
  for (const l of SAMPLE_LESSONS) {
    for (const wid of l.warmupIds) if (!qMap.has(wid)) errors.push(`Lesson ${l.id} thiếu warmupId: ${wid}`);
    for (const pid of l.practiceIds) if (!qMap.has(pid)) errors.push(`Lesson ${l.id} thiếu practiceId: ${pid}`);
    for (const fid of l.formulaAnatomyIds) if (!fMap.has(fid)) errors.push(`Lesson ${l.id} thiếu formulaId: ${fid}`);
  }

  const definedLessonIds = new Set(SAMPLE_LESSONS.map((l) => l.id));
  for (const ch of FULL_CURRICULUM) {
    for (const meta of ch.lessons) {
      if (!definedLessonIds.has(meta.id)) {
        errors.push(`Thiếu bài học 7 bước cho ${meta.id} (${meta.title})`);
      }
    }
  }

  // 4) Scan for raw HTML, corrupted control chars, AND strict KaTeX syntax
  for (const f of FORMULAS) {
    validateKatex(f.id, f.latex, true, errors);
    (f.derived ?? []).forEach((d) => validateKatex(f.id, d, true, errors));
    f.symbols.forEach((s) => validateKatex(f.id, s.symbol, false, errors));
  }

  const allObjects: { id: string; obj: unknown }[] = [
    ...FORMULAS.map((f) => ({ id: f.id, obj: f })),
    ...SAMPLE_LESSONS.map((l) => ({ id: l.id, obj: l })),
    ...ALL_BUILTIN_QUESTIONS.map((q) => ({ id: q.id, obj: q })),
  ];
  for (const entry of allObjects) {
    for (const str of collectStrings(entry.obj)) {
      for (const issue of scanParsedTextIssues(str)) {
        errors.push(`[${entry.id}] ${issue.message}`);
      }
      const matches = str.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g);
      for (const m of matches) {
        validateKatex(entry.id, m[1] ?? m[2], Boolean(m[1]), errors);
      }
    }
  }

  // 5) Semantic consistency across ALL 301 questions
  for (const q of ALL_BUILTIN_QUESTIONS) {
    if (q.type === 'multiple_choice' && q.options) {
      const uniqueOptTexts = new Set(q.options.map((o) => o.text.trim()));
      if (uniqueOptTexts.size !== 4) errors.push(`Câu MC [${q.id}] có phương án trùng nội dung.`);
      for (const o of q.options) {
        const startsOk = /^Đúng\b/i.test(o.explanation.trim());
        if (o.key === q.correctAnswer && !startsOk) {
          errors.push(`MC đáp án đúng không bắt đầu bằng "Đúng" [${q.id} ${o.key}]`);
        }
        if (o.key !== q.correctAnswer && startsOk) {
          errors.push(`MC phương án sai lại bắt đầu bằng "Đúng" [${q.id} ${o.key}]`);
        }
      }
    }
    if (q.type === 'true_false' && q.statements) {
      const expected = q.statements.map((s) => s.answer);
      if (JSON.stringify(expected) !== JSON.stringify(q.correctAnswer)) {
        errors.push(`Câu Đ/S [${q.id}] correctAnswer không khớp statements[].answer.`);
      }
      for (const st of q.statements) {
        const startsOk = /^Đúng\b/i.test(st.explanation.trim());
        const startsBad = /^Sai\b/i.test(st.explanation.trim());
        if (st.answer && !startsOk) errors.push(`TF đúng nhưng giải thích không ghi "Đúng" [${q.id} ${st.key}]`);
        if (!st.answer && !startsBad) errors.push(`TF sai nhưng giải thích không ghi "Sai" [${q.id} ${st.key}]`);
      }
    }
    if (q.type === 'short_answer') {
      const dec = q.rounding?.decimals ?? 2;
      const vn = formatNumberVN(Number(q.correctAnswer), dec);
      const dot = vn.replace(',', '.');
      if (!gradeQuestion(q, vn).isCorrect) errors.push(`SA không pass định dạng dấu phẩy [${q.id}]: ${vn}`);
      if (!gradeQuestion(q, dot).isCorrect) errors.push(`SA không pass định dạng dấu chấm [${q.id}]: ${dot}`);
    }
    if (q.type === 'essay') {
      const sum = (q.rubric ?? []).reduce((s, r) => s + r.points, 0);
      if (Math.abs(sum - 1.5) > 1e-6) errors.push(`Essay rubric sum != 1.5 [${q.id}]: ${sum}`);
    }
  }

  // 6) Verify all 4 official + 4 extra mock exam matrices build cleanly with 0 warnings
  for (const cfg of MOCK_EXAM_CONFIGS) {
    const built = buildExamFromConfig(cfg, ALL_BUILTIN_QUESTIONS);
    if (built.questions.length !== 20) {
      errors.push(`Đề [${cfg.id}] phải có 20 câu, thực tế: ${built.questions.length}`);
    }
    if (Math.abs(built.totalPoints - 10) > 1e-6) {
      errors.push(`Đề [${cfg.id}] tổng điểm phải là 10.0, thực tế: ${built.totalPoints}`);
    }
    if (
      Math.abs(built.levelBreakdown.biet - 4) > 1e-6 ||
      Math.abs(built.levelBreakdown.hieu - 3) > 1e-6 ||
      Math.abs(built.levelBreakdown.van_dung - 3) > 1e-6
    ) {
      errors.push(`Đề [${cfg.id}] tỉ lệ B/H/VD sai: ${JSON.stringify(built.levelBreakdown)}`);
    }
    if (built.warnings.length > 0) {
      errors.push(`Đề [${cfg.id}] có cảnh báo thiếu câu: ${built.warnings.join(' | ')}`);
    }
  }
  for (const cfg of EXTRA_EXAM_CONFIGS) {
    const built = buildExamFromConfig(cfg, ALL_BUILTIN_QUESTIONS);
    if (built.warnings.length > 0) {
      errors.push(`Đề mở rộng [${cfg.id}] có cảnh báo thiếu câu: ${built.warnings.join(' | ')}`);
    }
  }

  // 7) Layer-1 independent physics re-solvers (100% coverage for SA, TF, Essay & all parametric questions)
  const masterRows: string[] = [];
  let solvedCount = 0;

  for (const q of ALL_BUILTIN_QUESTIONS as Question[]) {
    if (q.id.startsWith('gen-')) {
      const ok = verifyParametricQuestion(q);
      solvedCount++;
      if (!ok) {
        errors.push(`LỆCH ĐÁP ÁN PARAMETRIC [${q.id}]`);
      }
      const ansLabel =
        typeof q.correctAnswer === 'number'
          ? `${q.correctAnswer} ${q.unit ?? ''}`.trim()
          : Array.isArray(q.correctAnswer)
            ? q.correctAnswer.map((b, i) => `${['a', 'b', 'c', 'd'][i]}=${b ? 'Đ' : 'S'}`).join(', ')
            : q.correctAnswer;
      masterRows.push(
        `| \`${q.id}\` | ${q.chapter.toUpperCase()} | \`${q.type}\` | \`${q.difficulty}\` | Tự sinh | ${String(ansLabel).replace(/\|/g, '/')} | ${ok ? '✅ Khớp template' : '❌ LỆCH'} | [ ] |`,
      );
      continue;
    }

    const solver = INDEPENDENT_SOLVERS[q.id];
    let solverStatus = 'Lý thuyết (Lớp 2 soát nhất quán ✅)';

    if ((q.type === 'short_answer' || q.type === 'true_false' || q.type === 'essay') && !solver) {
      errors.push(`THIẾU SOLVER LỚP 1 cho câu [${q.id}] (${q.type})`);
      solverStatus = '❌ Thiếu solver';
    }

    if (solver) {
      const computed = solver();
      solvedCount++;
      if (!answersMatch(computed, q.correctAnswer)) {
        errors.push(
          `LỆCH ĐÁP ÁN [${q.id}]: khai báo=${JSON.stringify(q.correctAnswer)}, code giải lại=${JSON.stringify(computed)}`,
        );
        solverStatus = `❌ LỆCH (${JSON.stringify(computed)})`;
      } else {
        solverStatus = '✅ Khớp code';
      }
    }

    const ansLabel =
      typeof q.correctAnswer === 'number'
        ? `${q.correctAnswer} ${q.unit ?? ''}`.trim()
        : Array.isArray(q.correctAnswer)
          ? q.correctAnswer.map((b, i) => `${['a', 'b', 'c', 'd'][i]}=${b ? 'Đ' : 'S'}`).join(', ')
          : q.correctAnswer;

    masterRows.push(
      `| \`${q.id}\` | ${q.chapter.toUpperCase()} | \`${q.type}\` | \`${q.difficulty}\` | ${q.examPoolOnly ? 'Đề thi' : 'Luyện'} | ${String(ansLabel).replace(/\|/g, '/')} | ${solverStatus} | [ ] |`,
    );
  }

  if (errors.length > 0) {
    console.error('VERIFY_CONTENT_FAILED:');
    errors.forEach((e) => console.error(' -', e));
    process.exit(1);
  }

  // 8) Export master 301-question 3-layer review report
  const masterMd = [
    '# Bảng Duyệt Tổng Hợp Toàn Năm (301 câu · 34 bài 7 bước · 34 công thức)',
    '',
    `> Xuất tự động từ \`npm run verify:content\` · Ngày: \`${new Date().toISOString().slice(0, 10)}\``,
    `> **Kiểm tra tự động (Lớp 1 & Lớp 2):**`,
    `> - **${ALL_BUILTIN_QUESTIONS.length}** câu hỏi (${PRACTICE_QUESTIONS.length} luyện + ${EXAM_ONLY_QUESTIONS.length} \`examPoolOnly\`): **${solvedCount}** câu đã pass code giải lại độc lập (**100% câu trả lời ngắn, Đúng/Sai và Tự luận**).`,
    `> - **0** lỗi KaTeX strict (\`trust: false\`), **0** thẻ HTML thô, **0** lệch giải thích Đúng/Sai hay phương án nhiễu.`,
    `> - **34/34** bài học 7 bước đủ liên kết · **4/4** ma trận đề thử (\`GKI, CKI, GKII, CKII\`) khớp **20 câu · 10,0đ · 4B/3H/3VD · 0 cảnh báo**.`,
    '> **Lưu ý:** Toàn bộ câu hỏi gốc vẫn giữ `reviewed: false` cho đến khi giáo viên hoàn tất **Lớp 3**.',
    '',
    '## Toàn bộ 301 câu hỏi',
    '',
    '| ID | Chương | Dạng | Mức | Nguồn | Đáp án | Lớp 1 (Code giải lại) | Lớp 3 (GV duyệt) |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...masterRows,
    '',
  ].join('\n');

  const masterOutPath = path.resolve('BANG_DUYET_TONG_HOP_301_CAU.md');
  fs.writeFileSync(masterOutPath, masterMd, 'utf8');

  console.log(
    `VERIFY_CONTENT_OK: ${FORMULAS.length} formulas, ${SAMPLE_LESSONS.length} lessons, ${ALL_BUILTIN_QUESTIONS.length} total questions (${PRACTICE_QUESTIONS.length} practice + ${EXAM_ONLY_QUESTIONS.length} examOnly, ${solvedCount} independently re-solved incl. 100% SA/TF/Essay). 0 KaTeX/semantic errors. All ${MOCK_EXAM_CONFIGS.length} official matrices verified (20q · 10.0đ · 4B/3H/3VD · 0 warnings). Exported ${path.basename(masterOutPath)}.`,
  );
}

run();

import {
  HOA11_MCQS,
  HOA11_SHORT_QUESTIONS,
  HOA11_TF_QUESTIONS,
  type ChemMcq,
  type ChemShortQuestion,
  type ChemTfQuestion,
  type ChemTopic,
} from './chemistry';
import { HOA11_ALL_LESSONS } from './syllabus-hk2';

export type ChemGenChapter = 'all' | 'ch0' | 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6';

export const CHEM_GEN_CHAPTERS: Array<{ id: ChemGenChapter; label: string }> = [
  { id: 'all', label: 'Cả năm (tách theo chương)' },
  { id: 'ch0', label: 'Chặng 0 · Nền tảng' },
  { id: 'ch1', label: 'Ch1 · Cân bằng & pH' },
  { id: 'ch2', label: 'Ch2 · Nitrogen – Sulfur' },
  { id: 'ch3', label: 'Ch3 · Đại cương HC' },
  { id: 'ch4', label: 'Ch4 · Hydrocarbon' },
  { id: 'ch5', label: 'Ch5 · Alcohol & Phenol' },
  { id: 'ch6', label: 'Ch6 · Carbonyl & Acid' },
];

export interface GeneratedChemMcq {
  id: string;
  chapterId: Exclude<ChemGenChapter, 'all'>;
  chapterLabel: string;
  q: string;
  opts: [string, string, string, string];
  ans: 0 | 1 | 2 | 3;
  exp: string;
  isGenerated: boolean;
}

export interface ChemExamSection {
  chapterId: Exclude<ChemGenChapter, 'all'>;
  title: string;
  questions: ChemMcq[];
}

export interface GeneratedChemExam {
  mode: 'full' | 'quick' | 'all-year';
  title: string;
  durationMinutes: number;
  mcqs: ChemMcq[];
  sections?: ChemExamSection[];
  tfs: ChemTfQuestion[];
  shorts: ChemShortQuestion[];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function fmtVi(num: number, decimals = 2): string {
  const rounded = Number(num.toFixed(decimals));
  return String(rounded).replace('.', ',');
}

function shuffleWithAnswer(
  correct: string,
  distractors: string[],
): { opts: [string, string, string, string]; ans: 0 | 1 | 2 | 3 } {
  const uniqueWrong = Array.from(new Set(distractors.filter((d) => d !== correct)));
  const pool = [correct, ...uniqueWrong.slice(0, 3)];
  let pad = 1;
  while (pool.length < 4) {
    const candidate = `${correct} (mẫu ${pad++})`;
    if (!pool.includes(candidate)) pool.push(candidate);
  }
  const shuffled = pool
    .map((text, idx) => ({ text, isRight: idx === 0 }))
    .sort(() => Math.random() - 0.5);
  return {
    opts: shuffled.map((x) => x.text) as [string, string, string, string],
    ans: shuffled.findIndex((x) => x.isRight) as 0 | 1 | 2 | 3,
  };
}

let seq = 0;
function nextId(prefix: string): string {
  seq += 1;
  return `gen-${prefix}-${Date.now().toString(36)}-${seq}`;
}

function tplMolGasDkc(): GeneratedChemMcq {
  const n = pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]);
  const gas = pick(['SO<sub>2</sub>', 'CO<sub>2</sub>', 'NO<sub>2</sub>', 'H<sub>2</sub>', 'NH<sub>3</sub>']);
  const vol = Number((n * 24.79).toFixed(4));
  const correct = `${fmtVi(n, 2)} mol.`;
  const wrong = [
    `${fmtVi(vol / 22.4, 2)} mol.`,
    `${fmtVi(n * 2, 2)} mol.`,
    `${fmtVi(n / 2, 2)} mol.`,
    `${fmtVi(n + 0.15, 2)} mol.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('dkc'),
    chapterId: 'ch0',
    chapterLabel: 'Chặng 0 · Nền tảng',
    q: `Số mol của ${fmtVi(vol, 4)} L khí ${gas} ở điều kiện chuẩn (25°C, 1 bar) là`,
    opts,
    ans,
    exp: `n = V / 24,79 = ${fmtVi(vol, 4)} / 24,79 = <b>${fmtVi(n, 2)} mol</b> (dùng 24,79 theo chuẩn GDPT 2018).`,
    isGenerated: true,
  };
}

function tplMolSolution(): GeneratedChemMcq {
  const vMl = pick([100, 150, 200, 250, 400, 500]);
  const cm = pick([0.2, 0.4, 0.5, 0.8, 1.0, 1.5]);
  const salt = pick(['NaCl', 'Na<sub>2</sub>SO<sub>4</sub>', 'KOH', 'HNO<sub>3</sub>']);
  const n = Number(((vMl / 1000) * cm).toFixed(3));
  const correct = `${fmtVi(n, 3)} mol.`;
  const wrong = [
    `${fmtVi(n * 10, 3)} mol.`,
    `${fmtVi(n * 2, 3)} mol.`,
    `${fmtVi(n / 2, 3)} mol.`,
    `${fmtVi(n + 0.1, 3)} mol.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('cmv'),
    chapterId: 'ch0',
    chapterLabel: 'Chặng 0 · Nền tảng',
    q: `Số mol ${salt} có trong ${vMl} mL dung dịch ${fmtVi(cm, 1)} M là`,
    opts,
    ans,
    exp: `Đổi ${vMl} mL = ${fmtVi(vMl / 1000, 2)} L ⇒ n = C<sub>M</sub>·V = ${fmtVi(cm, 1)} × ${fmtVi(vMl / 1000, 2)} = <b>${fmtVi(n, 3)} mol</b>.`,
    isGenerated: true,
  };
}

function tplPhStrong(): GeneratedChemMcq {
  const exp = randInt(1, 4);
  const isBase = Math.random() < 0.5;
  const conc = Number((10 ** -exp).toFixed(exp));
  const concStr = conc.toString().replace('.', ',');
  const pH = isBase ? 14 - exp : exp;
  const substance = isBase ? pick(['NaOH', 'KOH']) : pick(['HCl', 'HNO<sub>3</sub>']);
  const correct = `${pH}.`;
  const wrong = [
    `${14 - pH}.`,
    `${Math.max(0, pH - 1)}.`,
    `${Math.min(14, pH + 1)}.`,
    `${Math.min(14, pH + 2)}.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('ph'),
    chapterId: 'ch1',
    chapterLabel: 'Chương 1 · Cân bằng',
    q: `Giá trị pH của dung dịch ${substance} ${concStr} M ở 25°C là`,
    opts,
    ans,
    exp: isBase
      ? `[OH<sup>-</sup>] = 10<sup>-${exp}</sup> M ⇒ pOH = ${exp} ⇒ pH = 14 − ${exp} = <b>${pH}</b>.`
      : `[H<sup>+</sup>] = 10<sup>-${exp}</sup> M ⇒ pH = -lg(10<sup>-${exp}</sup>) = <b>${pH}</b>.`,
    isGenerated: true,
  };
}

function tplTitration(): GeneratedChemMcq {
  const vAcid = pick([10, 20, 25, 40, 50]);
  const cBase = pick([0.1, 0.2, 0.25, 0.5]);
  const ratio = pick([0.5, 1, 1.25, 1.5, 2]);
  const vBase = Number((vAcid * ratio).toFixed(1));
  const cAcid = Number(((cBase * vBase) / vAcid).toFixed(3));
  const correct = `${fmtVi(cAcid, 3)} M.`;
  const wrong = [
    `${fmtVi(cAcid * 2, 3)} M.`,
    `${fmtVi(cAcid / 2, 3)} M.`,
    `${fmtVi(cBase, 3)} M.`,
    `${fmtVi(cAcid + 0.1, 3)} M.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('titr'),
    chapterId: 'ch1',
    chapterLabel: 'Chương 1 · Cân bằng',
    q: `Chuẩn độ ${vAcid} mL dung dịch HCl cần vừa đủ ${fmtVi(vBase, 1)} mL dung dịch NaOH ${fmtVi(cBase, 2)} M. Nồng độ mol của dung dịch HCl là`,
    opts,
    ans,
    exp: `Tại điểm tương đương: C<sub>a</sub>·V<sub>a</sub> = C<sub>b</sub>·V<sub>b</sub> ⇒ C<sub>HCl</sub> = (${fmtVi(cBase, 2)} × ${fmtVi(vBase, 1)}) / ${vAcid} = <b>${fmtVi(cAcid, 3)} M</b>.`,
    isGenerated: true,
  };
}

function tplKcAmmonia(): GeneratedChemMcq {
  const n2 = pick([0.2, 0.4, 0.5, 1]);
  const h2 = pick([0.1, 0.2, 0.5]);
  const nh3 = pick([0.2, 0.3, 0.4, 0.6]);
  const kc = (nh3 * nh3) / (n2 * h2 * h2 * h2);
  const kcStr = kc >= 10 ? fmtVi(kc, 1) : fmtVi(kc, 2);
  const correct = `${kcStr}.`;
  const wrong = [
    `${fmtVi(nh3 / (n2 * h2), 2)}.`,
    `${fmtVi(kc * 2, kc >= 10 ? 1 : 2)}.`,
    `${fmtVi(kc / 2, kc >= 10 ? 1 : 2)}.`,
    `${fmtVi((nh3 * nh3) / (n2 * h2), 2)}.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('kc'),
    chapterId: 'ch2',
    chapterLabel: 'Chương 2 · Nitrogen – Sulfur',
    q: `Cho cân bằng N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g). Tại cân bằng: [N<sub>2</sub>] = ${fmtVi(n2, 1)} M; [H<sub>2</sub>] = ${fmtVi(h2, 1)} M; [NH<sub>3</sub>] = ${fmtVi(nh3, 1)} M. Hằng số cân bằng K<sub>C</sub> xấp xỉ bằng`,
    opts,
    ans,
    exp: `K<sub>C</sub> = [NH<sub>3</sub>]<sup>2</sup> / ([N<sub>2</sub>]·[H<sub>2</sub>]<sup>3</sup>) = ${fmtVi(nh3, 1)}<sup>2</sup> / (${fmtVi(n2, 1)} × ${fmtVi(h2, 1)}<sup>3</sup>) = <b>${kcStr}</b>.`,
    isGenerated: true,
  };
}

function tplBaSO4Precipitate(): GeneratedChemMcq {
  const vMl = pick([100, 150, 200, 250, 300, 400, 500]);
  const cm = pick([0.2, 0.4, 0.5, 1.0, 1.5, 2.0]);
  const n = (vMl / 1000) * cm;
  const m = n * 233;
  const correct = `${fmtVi(m, 2)} gam.`;
  const wrong = [
    `${fmtVi(n * 142, 2)} gam.`,
    `${fmtVi(n * 233 * 2, 2)} gam.`,
    `${fmtVi((n * 233) / 2, 2)} gam.`,
    `${fmtVi(n * 137, 2)} gam.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('baso4'),
    chapterId: 'ch2',
    chapterLabel: 'Chương 2 · Nitrogen – Sulfur',
    q: `Cho dung dịch BaCl<sub>2</sub> dư vào ${vMl} mL dung dịch Na<sub>2</sub>SO<sub>4</sub> ${fmtVi(cm, 1)} M. Khối lượng kết tủa trắng BaSO<sub>4</sub> thu được là`,
    opts,
    ans,
    exp: `n<sub>Na2SO4</sub> = ${fmtVi(vMl / 1000, 2)} × ${fmtVi(cm, 1)} = ${fmtVi(n, 3)} mol ⇒ m<sub>BaSO4</sub> = ${fmtVi(n, 3)} × 233 = <b>${fmtVi(m, 2)} gam</b>.`,
    isGenerated: true,
  };
}

function tplOleumNeutralize(): GeneratedChemMcq {
  const k = pick([1, 2, 3]);
  const mOleumPerMol = 98 + k * 80;
  const nOleum = pick([0.005, 0.01, 0.02]);
  const mOleum = Number((nOleum * mOleumPerMol).toFixed(2));
  const nH2SO4 = nOleum * (k + 1);
  const nKOH = nH2SO4 * 2;
  const cKOH = pick([1, 2]);
  const vMl = Math.round((nKOH / cKOH) * 1000);
  const correct = `${vMl} mL.`;
  const wrong = [`${Math.round(vMl / 2)} mL.`, `${vMl * 2} mL.`, `${vMl + 20} mL.`, `${Math.max(10, vMl - 20)} mL.`];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('oleum'),
    chapterId: 'ch2',
    chapterLabel: 'Chương 2 · Nitrogen – Sulfur',
    q: `Hòa tan hết ${fmtVi(mOleum, 2)} gam oleum H<sub>2</sub>SO<sub>4</sub>·${k > 1 ? k : ''}SO<sub>3</sub> vào nước dư. Thể tích dung dịch KOH ${cKOH} M cần để trung hòa hoàn toàn dung dịch thu được là`,
    opts,
    ans,
    exp: `M<sub>oleum</sub> = ${mOleumPerMol} ⇒ n<sub>oleum</sub> = ${fmtVi(nOleum, 3)} mol ⇒ n<sub>H2SO4</sub> = ${k + 1}·n<sub>oleum</sub> = ${fmtVi(nH2SO4, 3)} mol ⇒ n<sub>KOH</sub> = ${fmtVi(nKOH, 3)} mol ⇒ V = <b>${vMl} mL</b>.`,
    isGenerated: true,
  };
}

function tplEmpiricalMs(): GeneratedChemMcq {
  const presets = [
    { emp: 'CH<sub>2</sub>O', mEmp: 30, n: 2, formula: 'C<sub>2</sub>H<sub>4</sub>O<sub>2</sub>' },
    { emp: 'CH<sub>2</sub>O', mEmp: 30, n: 3, formula: 'C<sub>3</sub>H<sub>6</sub>O<sub>3</sub>' },
    { emp: 'CH<sub>3</sub>', mEmp: 15, n: 2, formula: 'C<sub>2</sub>H<sub>6</sub>' },
    { emp: 'CH<sub>2</sub>', mEmp: 14, n: 4, formula: 'C<sub>4</sub>H<sub>8</sub>' },
    { emp: 'CH<sub>2</sub>', mEmp: 14, n: 3, formula: 'C<sub>3</sub>H<sub>6</sub>' },
    { emp: 'C<sub>2</sub>H<sub>5</sub>', mEmp: 29, n: 2, formula: 'C<sub>4</sub>H<sub>10</sub>' },
  ];
  const p = pick(presets);
  const M = p.mEmp * p.n;
  const wrongPool = presets.filter((x) => x.formula !== p.formula).map((x) => `${x.formula}.`);
  const { opts, ans } = shuffleWithAnswer(`${p.formula}.`, wrongPool);
  return {
    id: nextId('ms'),
    chapterId: 'ch3',
    chapterLabel: 'Chương 3 · Đại cương HC',
    q: `Hợp chất hữu cơ X có công thức đơn giản nhất là ${p.emp}. Phổ khối lượng (MS) của X có pic ion phân tử lớn nhất ở m/z = ${M}. Công thức phân tử của X là`,
    opts,
    ans,
    exp: `M<sub>${p.emp}</sub> = ${p.mEmp} ⇒ n = ${M} / ${p.mEmp} = ${p.n} ⇒ CTPT là <b>${p.formula}</b>.`,
    isGenerated: true,
  };
}

function tplAlkaneCombustion(): GeneratedChemMcq {
  const nAlkane = pick([0.05, 0.1, 0.15, 0.2, 0.25]);
  const cCount = randInt(2, 5);
  const nCO2 = Number((nAlkane * cCount).toFixed(2));
  const nH2O = Number((nAlkane * (cCount + 1)).toFixed(2));
  const formula = `C<sub>${cCount}</sub>H<sub>${2 * cCount + 2}</sub>.`;
  const wrong = [2, 3, 4, 5, 6]
    .filter((k) => k !== cCount)
    .map((k) => `C<sub>${k}</sub>H<sub>${2 * k + 2}</sub>.`);
  const { opts, ans } = shuffleWithAnswer(formula, wrong);
  return {
    id: nextId('alkane'),
    chapterId: 'ch4',
    chapterLabel: 'Chương 4 · Hydrocarbon',
    q: `Đốt cháy hoàn toàn một alkane mạch hở X thu được ${fmtVi(nCO2, 2)} mol CO<sub>2</sub> và ${fmtVi(nH2O, 2)} mol H<sub>2</sub>O. Công thức phân tử của X là`,
    opts,
    ans,
    exp: `n<sub>X</sub> = n<sub>H2O</sub> − n<sub>CO2</sub> = ${fmtVi(nAlkane, 2)} mol ⇒ số C = n<sub>CO2</sub> / n<sub>X</sub> = ${cCount} ⇒ <b>C<sub>${cCount}</sub>H<sub>${2 * cCount + 2}</sub></b>.`,
    isGenerated: true,
  };
}

function tplAlcoholHydrogen(): GeneratedChemMcq {
  const nAlc = pick([0.1, 0.2, 0.3, 0.4, 0.5]);
  const ohCount = pick([1, 2, 3]);
  const name = ohCount === 1 ? 'ethanol (C<sub>2</sub>H<sub>5</sub>OH)' : ohCount === 2 ? 'ethylene glycol (C<sub>2</sub>H<sub>4</sub>(OH)<sub>2</sub>)' : 'glycerol (C<sub>3</sub>H<sub>5</sub>(OH)<sub>3</sub>)';
  const nH2 = Number((nAlc * (ohCount / 2)).toFixed(3));
  const vH2 = Number((nH2 * 24.79).toFixed(3));
  const correct = `${fmtVi(vH2, 3)} L.`;
  const wrong = [
    `${fmtVi(nAlc * ohCount * 24.79, 3)} L.`,
    `${fmtVi((nAlc * 24.79) / 2, 3)} L.`,
    `${fmtVi(nAlc * 24.79, 3)} L.`,
    `${fmtVi(vH2 + 2.479, 3)} L.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('alc'),
    chapterId: 'ch5',
    chapterLabel: 'Chương 5 · Alcohol & Phenol',
    q: `Cho ${fmtVi(nAlc, 1)} mol ${name} tác dụng hoàn toàn với Na dư. Thể tích khí H<sub>2</sub> thu được (đkc: 24,79 L/mol) là`,
    opts,
    ans,
    exp: `Mỗi nhóm -OH tạo 0,5 mol H<sub>2</sub> ⇒ n<sub>H2</sub> = (${ohCount}/2) × ${fmtVi(nAlc, 1)} = ${fmtVi(nH2, 3)} mol ⇒ V = ${fmtVi(nH2, 3)} × 24,79 = <b>${fmtVi(vH2, 3)} L</b>.`,
    isGenerated: true,
  };
}

function tplSilverMirror(): GeneratedChemMcq {
  const isHCHO = Math.random() < 0.35;
  const nAld = pick([0.05, 0.1, 0.15, 0.2, 0.25]);
  const factor = isHCHO ? 4 : 2;
  const nAg = Number((nAld * factor).toFixed(2));
  const mAg = Number((nAg * 108).toFixed(1));
  const name = isHCHO ? 'HCHO' : pick(['CH<sub>3</sub>CHO', 'C<sub>2</sub>H<sub>5</sub>CHO', 'C<sub>3</sub>H<sub>7</sub>CHO']);
  const correct = `${fmtVi(mAg, 1)} gam.`;
  const wrong = [
    `${fmtVi((nAld * 2 * 108) * (isHCHO ? 1 : 2), 1)} gam.`,
    `${fmtVi(nAld * 108, 1)} gam.`,
    `${fmtVi(mAg + 10.8, 1)} gam.`,
    `${fmtVi(Math.max(5.4, mAg - 10.8), 1)} gam.`,
  ];
  const { opts, ans } = shuffleWithAnswer(correct, wrong);
  return {
    id: nextId('ag'),
    chapterId: 'ch6',
    chapterLabel: 'Chương 6 · Carbonyl & Acid',
    q: `Cho ${fmtVi(nAld, 2)} mol ${name} phản ứng hoàn toàn với lượng dư thuốc thử Tollens ([Ag(NH<sub>3</sub>)<sub>2</sub>]OH). Khối lượng Ag kết tủa thu được là`,
    opts,
    ans,
    exp: `1 mol ${name} tạo <b>${factor} mol Ag</b> ⇒ n<sub>Ag</sub> = ${fmtVi(nAg, 2)} mol ⇒ m<sub>Ag</sub> = ${fmtVi(nAg, 2)} × 108 = <b>${fmtVi(mAg, 1)} gam</b>.`,
    isGenerated: true,
  };
}

const CHAPTER_TEMPLATES: Record<Exclude<ChemGenChapter, 'all'>, Array<() => GeneratedChemMcq>> = {
  ch0: [tplMolGasDkc, tplMolSolution],
  ch1: [tplPhStrong, tplTitration],
  ch2: [tplKcAmmonia, tplBaSO4Precipitate, tplOleumNeutralize],
  ch3: [tplEmpiricalMs],
  ch4: [tplAlkaneCombustion],
  ch5: [tplAlcoholHydrogen],
  ch6: [tplSilverMirror],
};

const CHAPTER_TITLES: Record<Exclude<ChemGenChapter, 'all'>, string> = {
  ch0: 'Chặng 0 · Nền tảng (Mol & đkc)',
  ch1: 'Chương 1 · Cân bằng hóa học & pH',
  ch2: 'Chương 2 · Nitrogen – Sulfur',
  ch3: 'Chương 3 · Đại cương hóa học hữu cơ',
  ch4: 'Chương 4 · Hydrocarbon',
  ch5: 'Chương 5 · Dẫn xuất halogen – Alcohol – Phenol',
  ch6: 'Chương 6 · Carbonyl – Carboxylic acid',
};

function staticPoolForChapter(chapterId: Exclude<ChemGenChapter, 'all'>, topic?: ChemTopic): GeneratedChemMcq[] {
  const fromLessons: GeneratedChemMcq[] = [];
  for (const lesson of HOA11_ALL_LESSONS) {
    if (lesson.chapterId !== chapterId) continue;
    for (const q of [lesson.warmup, ...lesson.quickChecks]) {
      fromLessons.push({
        id: `lsn-${q.id}`,
        chapterId,
        chapterLabel: `${lesson.code} · ${lesson.title}`,
        q: q.q,
        opts: q.opts,
        ans: q.ans,
        exp: q.exp,
        isGenerated: false,
      });
    }
  }
  if (chapterId === 'ch2') {
    const ch2 = HOA11_MCQS.filter((q) => !topic || q.topic === topic).map<GeneratedChemMcq>((q) => ({
      id: `ch2-${q.id}`,
      chapterId: 'ch2',
      chapterLabel: q.topic,
      q: q.q,
      opts: q.opts,
      ans: q.ans,
      exp: q.exp,
      isGenerated: false,
    }));
    return topic ? ch2 : [...ch2, ...fromLessons];
  }
  return fromLessons;
}

export function generateChemByChapter(
  chapter: Exclude<ChemGenChapter, 'all'>,
  count = 8,
  topic?: ChemTopic,
): GeneratedChemMcq[] {
  const out: GeneratedChemMcq[] = [];
  const tpls = CHAPTER_TEMPLATES[chapter];
  const calcCount = Math.min(count, Math.max(2, Math.ceil(count * 0.5)));
  for (let i = 0; i < calcCount; i++) {
    out.push(tpls[i % tpls.length]());
  }
  const pool = staticPoolForChapter(chapter, topic).sort(() => Math.random() - 0.5);
  for (const q of pool) {
    if (out.length >= count) break;
    out.push(q);
  }
  while (out.length < count) {
    out.push(tpls[out.length % tpls.length]());
  }
  return out;
}

export function generateChemMcqBatch(
  count = 10,
  topic?: ChemTopic,
  chapter: ChemGenChapter = 'all',
): GeneratedChemMcq[] {
  if (chapter !== 'all') {
    return generateChemByChapter(chapter, count, chapter === 'ch2' ? topic : undefined);
  }
  if (topic) {
    return generateChemByChapter('ch2', count, topic);
  }
  // Structured per-chapter batch (keeps each chapter grouped in order instead of randomly dumping)
  const chapters: Array<Exclude<ChemGenChapter, 'all'>> = ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'];
  const out: GeneratedChemMcq[] = [];
  let idx = 0;
  while (out.length < count) {
    const ch = chapters[idx % chapters.length];
    const q = generateChemByChapter(ch, 1)[0];
    if (q) out.push(q);
    idx += 1;
  }
  return out;
}

export function generateChemExam(mode: 'full' | 'quick' | 'all-year'): GeneratedChemExam {
  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

  if (mode === 'all-year') {
    // Structured 18 MCQs explicitly grouped per chapter (total 18 = 2+3+4+2+3+2+2)
    const blueprint: Array<{ ch: Exclude<ChemGenChapter, 'all'>; count: number }> = [
      { ch: 'ch0', count: 2 },
      { ch: 'ch1', count: 3 },
      { ch: 'ch2', count: 4 },
      { ch: 'ch3', count: 2 },
      { ch: 'ch4', count: 3 },
      { ch: 'ch5', count: 2 },
      { ch: 'ch6', count: 2 },
    ];
    let runningId = 1000;
    const sections: ChemExamSection[] = blueprint.map(({ ch, count }) => ({
      chapterId: ch,
      title: CHAPTER_TITLES[ch],
      questions: generateChemByChapter(ch, count).map<ChemMcq>((g) => ({
        id: runningId++,
        topic: 'Nitrogen',
        q: g.q,
        opts: g.opts,
        ans: g.ans,
        exp: g.exp,
      })),
    }));
    const mcqs = sections.flatMap((s) => s.questions);
    return {
      mode,
      title: 'Đề cả năm theo cấu trúc từng chương (45 phút)',
      durationMinutes: 45,
      mcqs,
      sections,
      tfs: shuffle(HOA11_TF_QUESTIONS).slice(0, 4),
      shorts: shuffle(HOA11_SHORT_QUESTIONS).slice(0, 6),
    };
  }

  const isFull = mode === 'full';
  return {
    mode,
    title: isFull ? 'Đề 45 phút (Chương 2)' : 'Đề 15 phút (Luyện nhanh)',
    durationMinutes: isFull ? 45 : 15,
    mcqs: shuffle(HOA11_MCQS).slice(0, isFull ? 18 : 10),
    tfs: shuffle(HOA11_TF_QUESTIONS).slice(0, isFull ? 4 : 2),
    shorts: shuffle(HOA11_SHORT_QUESTIONS).slice(0, isFull ? 6 : 4),
  };
}

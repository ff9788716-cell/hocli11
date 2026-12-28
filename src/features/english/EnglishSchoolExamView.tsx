import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { UnderlinedPrompt } from './EnglishLessonPage';
import {
  SCHOOL_EXAM_PACKS,
  type SchoolMcqItem,
} from '@/subjects/anh11/data/school-exams';
import { saveEnglishExamResult } from '@/subjects/anh11/db';
import { checkEnglishRewrite, countEnglishWords } from '@/subjects/anh11/grading';

interface Props {
  onGraded: () => Promise<void>;
}

export function EnglishSchoolExamView({ onGraded }: Props) {
  const [packId, setPackId] = useState(SCHOOL_EXAM_PACKS[0].id);
  const [rewriteSetIdx, setRewriteSetIdx] = useState(0);
  const [pronAns, setPronAns] = useState<Record<number, number>>({});
  const [stressAns, setStressAns] = useState<Record<number, number>>({});
  const [langAns, setLangAns] = useState<Record<number, number>>({});
  const [clozeAns, setClozeAns] = useState<Record<number, number>>({});
  const [readAns, setReadAns] = useState<Record<number, number>>({});
  const [matchAns, setMatchAns] = useState<Record<number, string>>({});
  const [phrasalAns, setPhrasalAns] = useState<Record<number, string>>({});
  const [essayDraft, setEssayDraft] = useState('');
  const [rewAns, setRewAns] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);
  const [gradedSets, setGradedSets] = useState<Record<number, boolean>>({});

  const pack = useMemo(
    () => SCHOOL_EXAM_PACKS.find((p) => p.id === packId) ?? SCHOOL_EXAM_PACKS[0],
    [packId],
  );

  const activeRewriteSet =
    pack.rewriteSets.length > 0
      ? (pack.rewriteSets[rewriteSetIdx] ?? pack.rewriteSets[0])
      : null;

  const sortedDefs = useMemo(() => {
    if (!pack.matching) return [];
    return [...pack.matching.pairs].sort((a, b) => a.letter.localeCompare(b.letter));
  }, [pack.matching]);

  const resetAll = () => {
    setPronAns({});
    setStressAns({});
    setLangAns({});
    setClozeAns({});
    setReadAns({});
    setMatchAns({});
    setPhrasalAns({});
    setEssayDraft('');
    setRewAns({});
    setGraded(false);
    setGradedSets({});
  };

  const switchPack = (id: string) => {
    setPackId(id);
    setRewriteSetIdx(0);
    resetAll();
  };

  const stats = useMemo(() => {
    const countMcq = (list: SchoolMcqItem[], ansMap: Record<number, number>) =>
      list.reduce((s, q, i) => s + (ansMap[i] === q.ans ? 1 : 0), 0);

    const pronOk = countMcq(pack.pronunciation, pronAns);
    const stressOk = countMcq(pack.stress, stressAns);
    const langOk = countMcq(pack.language, langAns);
    const clozeOk = pack.cloze ? countMcq(pack.cloze.qs, clozeAns) : 0;
    const readOk = pack.reading ? countMcq(pack.reading.qs, readAns) : 0;
    const matchOk = pack.matching
      ? pack.matching.pairs.reduce(
          (s, p) => s + ((matchAns[p.id] ?? '').toLowerCase() === p.letter ? 1 : 0),
          0,
        )
      : 0;
    const phrasalOk = pack.phrasalFill
      ? pack.phrasalFill.items.reduce(
          (s, it, i) => s + (checkEnglishRewrite(phrasalAns[i] ?? '', it.ans).ok ? 1 : 0),
          0,
        )
      : 0;
    const rewOk = activeRewriteSet
      ? activeRewriteSet.items.reduce(
          (s, it, i) => s + (checkEnglishRewrite(rewAns[`${rewriteSetIdx}:${i}`] ?? '', it.ans).ok ? 1 : 0),
          0,
        )
      : 0;

    const totalCorrect = pronOk + stressOk + langOk + clozeOk + readOk + matchOk + phrasalOk + rewOk;
    const totalItems =
      pack.pronunciation.length +
      pack.stress.length +
      pack.language.length +
      (pack.cloze?.qs.length ?? 0) +
      (pack.reading?.qs.length ?? 0) +
      (pack.matching?.pairs.length ?? 0) +
      (pack.phrasalFill?.items.length ?? 0) +
      (activeRewriteSet?.items.length ?? 0);

    const score10 = totalItems > 0 ? Math.round((totalCorrect / totalItems) * 100) / 10 : 0;
    return { pronOk, stressOk, langOk, clozeOk, readOk, matchOk, phrasalOk, rewOk, totalCorrect, totalItems, score10 };
  }, [pack, pronAns, stressAns, langAns, clozeAns, readAns, matchAns, phrasalAns, rewAns, rewriteSetIdx, activeRewriteSet]);

  const isActiveSetGraded = graded || Boolean(gradedSets[rewriteSetIdx]);

  const handleSubmit = async () => {
    setGraded(true);
    setGradedSets((prev) => ({ ...prev, [rewriteSetIdx]: true }));
    await saveEnglishExamResult({
      examId: `school-${pack.id}-${rewriteSetIdx}`,
      title: `${pack.title}${activeRewriteSet && pack.rewriteSets.length > 1 ? ` (${activeRewriteSet.label})` : ''}`,
      mode: 'periodic',
      score: stats.score10,
      maxScore: 10,
      correct: stats.totalCorrect,
      total: stats.totalItems,
    });
    await onGraded();
  };

  const renderMcqBlock = (
    items: SchoolMcqItem[],
    ansMap: Record<number, number>,
    setAns: React.Dispatch<React.SetStateAction<Record<number, number>>>,
    keyPrefix: string,
  ) => (
    <div className="space-y-3">
      {items.map((q, i) => {
        const chosen = ansMap[i];
        const ok = chosen === q.ans;
        return (
          <div
            key={`${keyPrefix}-${i}`}
            className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs sm:text-sm"
          >
            <p className="font-bold text-[var(--text-primary)]">{q.q}</p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {q.opts.map((opt, oi) => {
                const letter = String.fromCharCode(65 + oi);
                let cls = 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ch1)]';
                let keyCls = 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                if (graded) {
                  if (oi === q.ans) {
                    cls = 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
                    keyCls = 'border-[var(--color-success)] bg-[var(--color-success)] text-white';
                  } else if (oi === chosen) {
                    cls = 'border-[var(--color-error-border)] bg-[var(--color-error-soft)] text-[var(--color-error)] font-medium';
                    keyCls = 'border-[var(--color-error)] bg-[var(--color-error)] text-white';
                  } else {
                    cls = 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] opacity-60';
                  }
                } else if (chosen === oi) {
                  cls = 'border-[var(--accent-ch1)] bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)] font-medium';
                  keyCls = 'border-[var(--accent-ch1)] bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]';
                }
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={graded}
                    onClick={() => setAns((prev) => ({ ...prev, [i]: oi }))}
                    className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left text-[15px] transition-all duration-150 active:scale-[0.99] ${cls}`}
                  >
                    <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${keyCls}`}>
                      {letter}
                    </span>
                    <span className="min-w-0 leading-snug">
                      <UnderlinedPrompt text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
            {graded && (
              <p className={`text-xs ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                <strong>{ok ? '✓ Đúng!' : `✕ Đáp án: ${String.fromCharCode(65 + q.ans)}.`}</strong>{' '}
                <span className="text-[var(--text-secondary)]">{q.exp}</span>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Pack Selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {SCHOOL_EXAM_PACKS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => switchPack(p.id)}
            className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold ${
              packId === p.id
                ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* Pack Header */}
      <Card className="space-y-1.5">
        <span className="inline-block rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ch1)]">
          {pack.badge}
        </span>
        <h2 className="text-lg font-bold text-[var(--text-primary)]">{pack.title}</h2>
        <p className="text-xs text-[var(--text-secondary)]">{pack.subtitle}</p>
      </Card>

      {/* I. Pronunciation */}
      <Card className="space-y-3">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          I. Phát âm — Pronunciation ({pack.pronunciation.length} câu)
        </h3>
        {renderMcqBlock(pack.pronunciation, pronAns, setPronAns, `${pack.id}-pron`)}
      </Card>

      {/* II. Stress */}
      <Card className="space-y-3">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          II. Trọng âm — Primary Stress ({pack.stress.length} câu)
        </h3>
        {renderMcqBlock(pack.stress, stressAns, setStressAns, `${pack.id}-stress`)}
      </Card>

      {/* III. Vocab, Grammar & Comm */}
      <Card className="space-y-3">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          III. Từ vựng, Ngữ pháp &amp; Giao tiếp ({pack.language.length} câu)
        </h3>
        {renderMcqBlock(pack.language, langAns, setLangAns, `${pack.id}-lang`)}
      </Card>

      {/* IV. Cloze Reading */}
      {pack.cloze && (
        <Card className="space-y-3">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              IV. Đọc điền từ (Cloze Test · 5 câu): {pack.cloze.title}
            </h3>
            {pack.cloze.note && (
              <p className="mt-1 rounded-lg bg-[var(--color-warn-soft)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]">
                {pack.cloze.note}
              </p>
            )}
          </div>
          <p
            lang="en"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)]"
          >
            {pack.cloze.text}
          </p>
          {renderMcqBlock(pack.cloze.qs, clozeAns, setClozeAns, `${pack.id}-cloze`)}
        </Card>
      )}

      {/* V. Reading Comprehension */}
      {pack.reading && (
        <Card className="space-y-3">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            V. Đọc hiểu (Reading · 4 câu): {pack.reading.title}
          </h3>
          <p
            lang="en"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)]"
          >
            {pack.reading.text}
          </p>
          {renderMcqBlock(pack.reading.qs, readAns, setReadAns, `${pack.id}-read`)}
        </Card>
      )}

      {/* VI. Matching Words with Meanings */}
      {pack.matching && (
        <Card className="space-y-3">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              VI. Nối từ với nghĩa tiếng Anh ({pack.matching.title})
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Đọc cột B (a–j), rồi chọn chữ cái đúng tương ứng với từng từ ở cột A (1–10).
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
            <div className="font-bold uppercase text-[var(--accent-ch1)]">Cột B — Nghĩa tiếng Anh</div>
            {sortedDefs.map((d) => (
              <p key={d.letter} lang="en" className="text-[var(--text-primary)]">
                <strong className="text-[var(--accent-ch1)]">{d.letter}.</strong> {d.definition}
              </p>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {pack.matching.pairs.map((p) => {
              const picked = (matchAns[p.id] ?? '').toLowerCase();
              const ok = picked === p.letter;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                    graded
                      ? ok
                        ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]/50'
                        : 'border-[var(--color-error)] bg-[var(--color-error-soft)]/50'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-page)]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[var(--text-primary)]">
                      {p.id}. {p.word}
                    </span>
                    {graded && (
                      <div className={`mt-0.5 font-bold ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {ok ? `✓ Đúng (${p.letter})` : `✕ Đáp án: ${p.letter}`}
                      </div>
                    )}
                  </div>
                  <select
                    aria-label={`Chọn nghĩa cho ${p.word}`}
                    disabled={graded}
                    value={matchAns[p.id] ?? ''}
                    onChange={(e) => setMatchAns((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="min-h-[44px] w-20 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-2 text-sm font-bold text-[var(--text-primary)]"
                  >
                    <option value="">--</option>
                    {sortedDefs.map((d) => (
                      <option key={d.letter} value={d.letter}>
                        {d.letter}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* VI-B. Phrasal Verb Fill-in */}
      {pack.phrasalFill && (
        <Card className="space-y-3">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">{pack.phrasalFill.title}</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Chọn đúng cụm động từ trong khung và chia đúng thì (VD: brought up, came across).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
            {pack.phrasalFill.bank.map((pv) => (
              <span
                key={pv}
                lang="en"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ch1)]"
              >
                {pv}
              </span>
            ))}
          </div>
          <div className="space-y-2.5">
            {pack.phrasalFill.items.map((item, i) => {
              const ok = checkEnglishRewrite(phrasalAns[i] ?? '', item.ans).ok;
              return (
                <div
                  key={item.q}
                  className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs sm:text-sm"
                >
                  <p className="font-bold text-[var(--text-primary)]">{item.q}</p>
                  <input
                    type="text"
                    disabled={graded}
                    value={phrasalAns[i] ?? ''}
                    onChange={(e) => setPhrasalAns((prev) => ({ ...prev, [i]: e.target.value }))}
                    placeholder="Điền cụm động từ..."
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
                  />
                  {graded && (
                    <div className="space-y-0.5 text-xs">
                      <p className={`font-bold ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {ok ? '✓ Chính xác!' : `✕ Đáp án: ${item.ans.join(' / ')}`}
                      </p>
                      <p className="text-[var(--text-secondary)]">{item.exp}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* VII. Sentence Transformation (Sets) */}
      {activeRewriteSet && (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              VII. Viết lại câu — {activeRewriteSet.label}
            </h3>
            {pack.rewriteSets.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {pack.rewriteSets.map((s, si) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setRewriteSetIdx(si);
                    }}
                    className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                      rewriteSetIdx === si
                        ? 'bg-[var(--accent-ch1)] text-[var(--accent-ch1-ink)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {activeRewriteSet.items.map((item, i) => {
              const key = `${rewriteSetIdx}:${i}`;
              const ok = checkEnglishRewrite(rewAns[key] ?? '', item.ans).ok;
              return (
                <div
                  key={key}
                  className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs sm:text-sm"
                >
                  <p className="font-bold text-[var(--text-primary)]">{item.q}</p>
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">
                    Bắt đầu bằng:{' '}
                    <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-[var(--accent-ch1)]">
                      {item.hint}
                    </code>
                  </p>
                  <input
                    type="text"
                    disabled={isActiveSetGraded}
                    value={rewAns[key] ?? ''}
                    onChange={(e) => setRewAns((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder="Gõ câu viết lại hoàn chỉnh..."
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
                  />
                  {isActiveSetGraded && (
                    <div className="space-y-0.5 text-xs">
                      <p className={`font-bold ${ok ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {ok ? '✓ Chính xác!' : `✕ Đáp án chuẩn: ${item.ans[0]}`}
                      </p>
                      <p className="text-[var(--text-secondary)]">{item.exp}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {pack.rewriteSets.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {!isActiveSetGraded ? (
                <Button
                  variant="secondary"
                  onClick={() => setGradedSets((prev) => ({ ...prev, [rewriteSetIdx]: true }))}
                >
                  Chấm riêng {activeRewriteSet.label}
                </Button>
              ) : (
                <span className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent-ch1-soft)] px-3 text-xs font-bold text-[var(--accent-ch1)]">
                  Điểm {activeRewriteSet.label}: {stats.rewOk}/{activeRewriteSet.items.length}
                </span>
              )}
            </div>
          )}
        </Card>
      )}

      {/* VIII. Essay Writing (~200 words) */}
      {pack.writing && (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Viết Essay (1,0 pt · {pack.writing.targetWords})
            </h3>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                countEnglishWords(essayDraft) >= 180 && countEnglishWords(essayDraft) <= 220
                  ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                  : 'bg-[var(--accent-ch1-soft)] text-[var(--accent-ch1)]'
              }`}
            >
              {countEnglishWords(essayDraft)} từ
            </span>
          </div>
          <p lang="en" className="rounded-xl bg-[var(--bg-page)] p-3 text-sm font-semibold text-[var(--text-primary)]">
            {pack.writing.prompt}
          </p>
          <ul className="space-y-1 rounded-xl bg-[var(--color-warn-soft)]/60 p-3 text-xs text-[var(--text-primary)]">
            {pack.writing.outline.map((line) => (
              <li key={line}>• {line}</li>
            ))}
          </ul>
          <textarea
            rows={7}
            value={essayDraft}
            onChange={(e) => setEssayDraft(e.target.value)}
            placeholder="Viết bài Essay tiếng Anh khoảng 200 từ tại đây..."
            aria-label="Bài viết Essay"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-page)] p-3 text-sm leading-relaxed text-[var(--text-primary)]"
          />
        </Card>
      )}

      {/* Submit & Score Breakdown */}
      <Card className="space-y-3 border-[var(--accent-ch1)]">
        {graded && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-2xl font-bold text-[var(--text-primary)]">
                {stats.score10.toFixed(1)}
                <span className="text-sm font-medium text-[var(--text-secondary)]">/10đ</span>
              </div>
              <span className="rounded-lg bg-[var(--accent-ch1-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-ch1)]">
                Đúng {stats.totalCorrect}/{stats.totalItems} câu
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-[var(--text-secondary)] sm:grid-cols-4">
              <span>Phát âm: <strong>{stats.pronOk}/{pack.pronunciation.length}</strong></span>
              <span>Trọng âm: <strong>{stats.stressOk}/{pack.stress.length}</strong></span>
              <span>MCQ: <strong>{stats.langOk}/{pack.language.length}</strong></span>
              {pack.cloze && <span>Cloze: <strong>{stats.clozeOk}/{pack.cloze.qs.length}</strong></span>}
              {pack.reading && <span>Đọc hiểu: <strong>{stats.readOk}/{pack.reading.qs.length}</strong></span>}
              {pack.matching && <span>Nối từ: <strong>{stats.matchOk}/{pack.matching.pairs.length}</strong></span>}
              {pack.phrasalFill && <span>Phrasal: <strong>{stats.phrasalOk}/{pack.phrasalFill.items.length}</strong></span>}
              {activeRewriteSet && <span>Viết lại: <strong>{stats.rewOk}/{activeRewriteSet.items.length}</strong></span>}
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {!graded ? (
            <Button fullWidth onClick={() => void handleSubmit()}>
              Nộp bài &amp; Chấm điểm ({stats.totalItems} câu)
            </Button>
          ) : (
            <Button fullWidth variant="secondary" onClick={resetAll}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Làm lại đề này</span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

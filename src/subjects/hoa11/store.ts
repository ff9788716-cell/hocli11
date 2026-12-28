import { useCallback, useState } from 'react';

export const HOA11_STORE_KEY = 'hoa11_hk1_2026_v1';

export interface ChemistryProgress {
  completedLessons: string[];
  masteredFc: number[];
  mcqCorrect: number[];
  mcqWrong: number[];
  shortCorrect: number[];
  bestScore: number | null;
}

const EMPTY_PROGRESS: ChemistryProgress = {
  completedLessons: [],
  masteredFc: [],
  mcqCorrect: [],
  mcqWrong: [],
  shortCorrect: [],
  bestScore: null,
};

function readProgress(): ChemistryProgress {
  try {
    const raw = localStorage.getItem(HOA11_STORE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ChemistryProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      masteredFc: Array.isArray(parsed.masteredFc) ? parsed.masteredFc : [],
      mcqCorrect: Array.isArray(parsed.mcqCorrect) ? parsed.mcqCorrect : [],
      mcqWrong: Array.isArray(parsed.mcqWrong) ? parsed.mcqWrong : [],
      shortCorrect: Array.isArray(parsed.shortCorrect) ? parsed.shortCorrect : [],
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : null,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function writeProgress(next: ChemistryProgress): void {
  try {
    localStorage.setItem(HOA11_STORE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota / private mode errors
  }
}

export function useChemistryProgress() {
  const [progress, setProgress] = useState<ChemistryProgress>(() => readProgress());

  const update = useCallback((fn: (prev: ChemistryProgress) => ChemistryProgress) => {
    setProgress((prev) => {
      const next = fn(prev);
      writeProgress(next);
      return next;
    });
  }, []);

  const markLessonCompleted = useCallback(
    (id: string, done: boolean) => {
      update((prev) => {
        const has = prev.completedLessons.includes(id);
        if (done && !has) return { ...prev, completedLessons: [...prev.completedLessons, id] };
        if (!done && has) {
          return { ...prev, completedLessons: prev.completedLessons.filter((x) => x !== id) };
        }
        return prev;
      });
    },
    [update],
  );

  const markFlashcard = useCallback(
    (id: number, mastered: boolean) => {
      update((prev) => {
        const has = prev.masteredFc.includes(id);
        if (mastered && !has) return { ...prev, masteredFc: [...prev.masteredFc, id] };
        if (!mastered && has) return { ...prev, masteredFc: prev.masteredFc.filter((x) => x !== id) };
        return prev;
      });
    },
    [update],
  );

  const recordMcq = useCallback(
    (id: number, isCorrect: boolean) => {
      update((prev) => {
        if (isCorrect) {
          return {
            ...prev,
            mcqCorrect: prev.mcqCorrect.includes(id) ? prev.mcqCorrect : [...prev.mcqCorrect, id],
            mcqWrong: prev.mcqWrong.filter((x) => x !== id),
          };
        }
        return {
          ...prev,
          mcqWrong: prev.mcqWrong.includes(id) ? prev.mcqWrong : [...prev.mcqWrong, id],
        };
      });
    },
    [update],
  );

  const recordShort = useCallback(
    (id: number) => {
      update((prev) =>
        prev.shortCorrect.includes(id)
          ? prev
          : { ...prev, shortCorrect: [...prev.shortCorrect, id] },
      );
    },
    [update],
  );

  const recordBestScore = useCallback(
    (score: number) => {
      update((prev) =>
        prev.bestScore === null || score > prev.bestScore
          ? { ...prev, bestScore: score }
          : prev,
      );
    },
    [update],
  );

  const resetAll = useCallback(() => {
    writeProgress(EMPTY_PROGRESS);
    setProgress(EMPTY_PROGRESS);
  }, []);

  return {
    progress,
    markLessonCompleted,
    markFlashcard,
    recordMcq,
    recordShort,
    recordBestScore,
    resetAll,
  };
}

export const HOA11_DRAFTS_KEY = 'hoa11_essay_drafts_v1';

function readDrafts(): Record<string, string> {
  try {
    const raw = localStorage.getItem(HOA11_DRAFTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function useChemDrafts() {
  const [drafts, setDrafts] = useState<Record<string, string>>(() => readDrafts());

  const setDraft = useCallback((key: string, value: string) => {
    setDrafts((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(HOA11_DRAFTS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota / private mode errors
      }
      return next;
    });
  }, []);

  return { drafts, setDraft };
}

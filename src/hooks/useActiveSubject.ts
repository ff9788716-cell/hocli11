import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  LAST_SUBJECT_KEY,
  getSubjectConfig,
  isSharedPath,
  resolveActiveSubject,
  type SubjectConfig,
} from '@/subjects/registry';

function readLastSubject(): string | null {
  try {
    return localStorage.getItem(LAST_SUBJECT_KEY);
  } catch {
    return null;
  }
}

export function useActiveSubject(): SubjectConfig {
  const { pathname } = useLocation();
  const last = readLastSubject();
  const subjectId = resolveActiveSubject(pathname, last);
  const config = getSubjectConfig(subjectId);

  useEffect(() => {
    if (!isSharedPath(pathname)) {
      try {
        localStorage.setItem(LAST_SUBJECT_KEY, subjectId);
      } catch {
        // ignore storage errors (e.g. private browsing)
      }
    }
    document.documentElement.dataset.subject = subjectId;
    document.title = `Lớp 11 · ${config.name}`;
  }, [pathname, subjectId, config.name]);

  return config;
}

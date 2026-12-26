import { useEffect } from 'react';

interface HotkeyHandlers {
  onChoice?: (key: 'A' | 'B' | 'C' | 'D') => void;
  onEnter?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  enabled?: boolean;
}

export function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function useHotkeys({
  onChoice,
  onEnter,
  onPrev,
  onNext,
  enabled = true,
}: HotkeyHandlers) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingElement(e.target) || isTypingElement(document.activeElement)) return;

      const upper = e.key.toUpperCase();
      if (onChoice && (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D')) {
        e.preventDefault();
        onChoice(upper);
        return;
      }
      if (onEnter && e.key === 'Enter') {
        e.preventDefault();
        onEnter();
        return;
      }
      if (onPrev && e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
        return;
      }
      if (onNext && e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onChoice, onEnter, onPrev, onNext, enabled]);
}

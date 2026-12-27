import { useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useLocation } from 'react-router-dom';

const CHECK_THROTTLE_MS = 30_000;
const PERIODIC_CHECK_MS = 5 * 60_000;

function isProtectedRoute(pathname: string): boolean {
  return /^\/thi\/[^/]+/.test(pathname) || pathname === '/de-cuong' || pathname === '/quan-tri';
}

function isTypingInField(): boolean {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * Silent safe PWA auto-updater:
 * - Automatically checks for new builds on load, app focus, network reconnect, and every 5 minutes.
 * - Applies updates silently without showing an annoying banner whenever the user is NOT mid-exam,
 *   NOT on `/de-cuong` or `/quan-tri`, and NOT actively typing in a form field.
 * - If an update arrives during a protected activity, it waits quietly and applies automatically
 *   as soon as the user navigates away or finishes typing.
 */
export function PwaUpdateBanner() {
  const { pathname } = useLocation();
  const regRef = useRef<ServiceWorkerRegistration | null>(null);
  const lastCheckRef = useRef(0);
  const reloadingRef = useRef(false);

  const checkForUpdate = () => {
    const reg = regRef.current;
    if (!reg) return;
    const now = Date.now();
    if (now - lastCheckRef.current < CHECK_THROTTLE_MS) return;
    lastCheckRef.current = now;
    void reg.update().catch(() => {
      // ignore offline check failures
    });
  };

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, reg) {
      if (!reg) return;
      regRef.current = reg;
      lastCheckRef.current = Date.now();
      void reg.update().catch(() => {
        // ignore offline check failures
      });
    },
    onRegisterError(err: unknown) {
      console.warn('PWA register error:', err);
    },
  });

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    };
    const onFocus = () => checkForUpdate();
    const onOnline = () => checkForUpdate();
    const timer = window.setInterval(checkForUpdate, PERIODIC_CHECK_MS);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  useEffect(() => {
    if (!needRefresh || reloadingRef.current) return;

    const tryAutoApply = () => {
      if (reloadingRef.current) return;
      if (isProtectedRoute(pathname) || isTypingInField()) return;
      reloadingRef.current = true;
      void updateServiceWorker(true);
    };

    tryAutoApply();

    if (isProtectedRoute(pathname)) return;
    let focusTimer: number | undefined;
    const onFocusOut = () => {
      window.clearTimeout(focusTimer);
      focusTimer = window.setTimeout(tryAutoApply, 150);
    };
    document.addEventListener('focusout', onFocusOut);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, [needRefresh, pathname, updateServiceWorker]);

  return null;
}

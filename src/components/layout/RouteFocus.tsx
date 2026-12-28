import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/** Après un changement d'écran, place le focus sur son titre pour le clavier et les lecteurs d'écran. */
export function RouteFocus() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    document.querySelector<HTMLElement>('h1')?.focus();
  }, [pathname]);

  return null;
}

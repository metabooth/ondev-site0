import { useEffect, useState } from 'react';

/**
 * A tiny hash-based router. The site ships as a single bundled `index.html` browsed locally inside
 * the app's WebView, so a hash router (no server, no history rewrites) keeps every "page" inside one
 * document while still giving each its own history entry — so the app's hardware Back works
 * naturally (the WebView goes back through the hash history before leaving the screen).
 */
export type RouteName = 'home' | 'announcement' | 'chat';

const ROUTES: RouteName[] = ['home', 'announcement', 'chat'];

function parseHash(): RouteName {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return (ROUTES as string[]).includes(raw) ? (raw as RouteName) : 'home';
}

export function useHashRoute(): RouteName {
  const [route, setRoute] = useState<RouteName>(parseHash);
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

/** Reads a query param from the current hash (e.g. `#/chat?c=first-love`). */
export function getHashParam(key: string): string | null {
  const q = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(q).get(key);
}

/** Navigates to a route (pushing a history entry), optionally with query params. */
export function navigate(route: RouteName, params?: Record<string, string>) {
  const query = params ? `?${new URLSearchParams(params).toString()}` : '';
  window.location.hash = route === 'home' && !query ? '#/' : `#/${route}${query}`;
}

/** Goes back one entry, or home when there is no in-app history to pop. */
export function goBack() {
  if (window.history.length > 1) window.history.back();
  else navigate('home');
}

import { useEffect, useState } from 'react';

/**
 * A tiny hash-based router. The site ships as a single bundled `index.html` browsed locally inside
 * the app's WebView, so a hash router (no server, no history rewrites) keeps every "page" inside one
 * document while still giving each its own history entry — so the app's hardware Back works
 * naturally (the WebView goes back through the hash history before leaving the screen).
 */
export type RouteName = 'home' | 'announcement';

function parseHash(): RouteName {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return raw === 'announcement' ? 'announcement' : 'home';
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

/** Navigates to a route, pushing a new history entry (so Back returns to the previous view). */
export function navigate(route: RouteName) {
  window.location.hash = route === 'home' ? '#/' : `#/${route}`;
}

/** Goes back one entry, or home when there is no in-app history to pop. */
export function goBack() {
  if (window.history.length > 1) window.history.back();
  else navigate('home');
}

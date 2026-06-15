/**
 * Web → native host navigation, via the app's registered deep-link scheme.
 *
 * The embedding app declares `com.google.ai.edge.gallery://` as a deep-link scheme
 * (see AndroidManifest.xml) and the Dash Chat WebView resolves these against the nav graph's
 * registered deep links (see `GalleryNavGraph` + `DashChatScreen`). Using the real scheme means the
 * same links also work as true Android deep links (notifications, ACTION_VIEW), not just inside the
 * WebView. When the page is opened in a plain browser there is no host, so we show a hint instead.
 */
import { isAiEdgeAvailable } from './aiEdge';
import { showToast } from './toast';

export type HostRoute = 'characters' | 'chat';

/** The app's deep-link scheme, registered in AndroidManifest.xml. */
const DEEPLINK_SCHEME = 'com.google.ai.edge.gallery';

/** Maps semantic routes to the app deep-link host (the nav destination). */
const DEEPLINK_HOST: Record<HostRoute, string> = {
  characters: 'characters',
  chat: 'mainpage',
};

const FALLBACK_HINT: Record<HostRoute, string> = {
  characters: '앱에서 열면 캐릭터 목록 화면으로 이동해요.',
  chat: '앱에서 열면 채팅 화면으로 이동해요.',
};

/**
 * Triggers a deep link by synthesizing a real anchor click. A programmatic `<a>` click is the most
 * reliable way to make the Android WebView invoke `shouldOverrideUrlLoading` for a custom
 * (non-http) scheme — assigning `window.location.href` is not consistently intercepted across
 * WebView versions, which is why direct navigation can silently fail.
 */
function fireDeepLink(uri: string) {
  const a = document.createElement('a');
  a.href = uri;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** Hands navigation off to the native host, or shows a hint when running outside the app. */
export function openHostRoute(route: HostRoute) {
  if (isAiEdgeAvailable()) {
    fireDeepLink(`${DEEPLINK_SCHEME}://${DEEPLINK_HOST[route]}`);
  } else {
    showToast(FALLBACK_HINT[route]);
  }
}

/** Opens the app's character list / "캐릭터 만들기" screen. */
export const openCharacters = () => openHostRoute('characters');

/** Opens the app's chat (main) screen. */
export const openChat = () => openHostRoute('chat');

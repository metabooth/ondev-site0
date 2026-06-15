/** Text-to-speech, via `window.AiEdgeTts` (see `DashChatTtsBridge.kt`). */
import { nextRequestId } from './types';

export interface TtsHandlers {
  onStart?: () => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export interface TtsUtterance {
  requestId: string;
  stop: () => void;
}

const handlers = new Map<string, TtsHandlers>();
let installed = false;

function install() {
  if (installed) return;
  installed = true;
  window.aiEdgeTtsOnStart = (id) => handlers.get(id)?.onStart?.();
  window.aiEdgeTtsOnDone = (id) => {
    const h = handlers.get(id);
    handlers.delete(id);
    h?.onDone();
  };
  window.aiEdgeTtsOnError = (id, message) => {
    const h = handlers.get(id);
    handlers.delete(id);
    h?.onError(message);
  };
}

/** True when a TTS engine is initialized and ready to speak. */
export function isTtsReady(): boolean {
  try {
    return !!window.AiEdgeTts?.isReady();
  } catch {
    return false;
  }
}

/** Speaks `text`. Returns `null` when no TTS bridge is present. */
export function speak(text: string, h: TtsHandlers): TtsUtterance | null {
  const bridge = window.AiEdgeTts;
  if (!bridge) return null;

  install();
  const requestId = nextRequestId('tts');
  handlers.set(requestId, h);
  try {
    bridge.speak(requestId, text);
  } catch (e) {
    handlers.delete(requestId);
    h.onError(e instanceof Error ? e.message : '음성 합성을 시작하지 못했어요.');
    return null;
  }
  return {
    requestId,
    stop: () => {
      handlers.delete(requestId);
      try {
        bridge.stop(requestId);
      } catch {
        /* best effort */
      }
    },
  };
}

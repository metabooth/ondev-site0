/** Speech-to-text, via `window.AiEdgeStt` (see `DashChatSttBridge.kt`). */
import { nextRequestId } from './types';

export interface SttHandlers {
  /** Live interim transcript while the user is still speaking. */
  onPartial?: (text: string) => void;
  /** Final recognized utterance. */
  onResult: (text: string) => void;
  onError: (message: string) => void;
}

export interface SttSession {
  requestId: string;
  /** Stop listening and finalize (fires `onResult`). */
  stop: () => void;
  /** Abort without a final result. */
  cancel: () => void;
}

const handlers = new Map<string, SttHandlers>();
let installed = false;

function install() {
  if (installed) return;
  installed = true;
  window.aiEdgeSttOnPartial = (id, text) => handlers.get(id)?.onPartial?.(text);
  window.aiEdgeSttOnResult = (id, text) => {
    const h = handlers.get(id);
    handlers.delete(id);
    h?.onResult(text);
  };
  window.aiEdgeSttOnError = (id, message) => {
    const h = handlers.get(id);
    handlers.delete(id);
    h?.onError(message);
  };
}

/** True when a speech recognizer is available on the device. */
export function isSttAvailable(): boolean {
  try {
    return !!window.AiEdgeStt?.isAvailable();
  } catch {
    return false;
  }
}

/** Starts listening. Returns `null` when no STT bridge is present. */
export function startListening(h: SttHandlers): SttSession | null {
  const bridge = window.AiEdgeStt;
  if (!bridge) return null;

  install();
  const requestId = nextRequestId('stt');
  handlers.set(requestId, h);
  try {
    bridge.start(requestId);
  } catch (e) {
    handlers.delete(requestId);
    h.onError(e instanceof Error ? e.message : '음성 인식을 시작하지 못했어요.');
    return null;
  }
  return {
    requestId,
    stop: () => {
      try {
        bridge.stop(requestId);
      } catch {
        /* best effort */
      }
    },
    cancel: () => {
      handlers.delete(requestId);
      try {
        bridge.cancel(requestId);
      } catch {
        /* best effort */
      }
    },
  };
}

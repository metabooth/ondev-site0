/** On-device LLM, via `window.AiEdgeLlm` (see `DashChatLlmBridge.kt`). */
import { nextRequestId } from './types';

export interface LlmStreamHandlers {
  onToken: (token: string) => void;
  onDone: (fullText: string) => void;
  onError: (message: string) => void;
}

export interface LlmGeneration {
  requestId: string;
  cancel: () => void;
}

const handlers = new Map<string, LlmStreamHandlers>();
let installed = false;

function install() {
  if (installed) return;
  installed = true;
  window.aiEdgeLlmOnToken = (id, token) => handlers.get(id)?.onToken(token);
  window.aiEdgeLlmOnDone = (id, full) => {
    const h = handlers.get(id);
    handlers.delete(id);
    h?.onDone(full);
  };
  window.aiEdgeLlmOnError = (id, message) => {
    const h = handlers.get(id);
    handlers.delete(id);
    h?.onError(message);
  };
}

/** True when running inside the app (the LLM bridge has been injected). */
export function isLlmAvailable(): boolean {
  return typeof window.AiEdgeLlm !== 'undefined';
}

/** True when a model is loaded and ready to generate right now. */
export function isLlmReady(): boolean {
  try {
    return !!window.AiEdgeLlm?.isReady();
  } catch {
    return false;
  }
}

/**
 * Streams a prompt through the bridge. Returns `null` (doing nothing) when no bridge is present, so
 * callers can detect that and fall back to a local generator.
 */
export function streamPrompt(prompt: string, h: LlmStreamHandlers): LlmGeneration | null {
  const bridge = window.AiEdgeLlm;
  if (!bridge) return null;

  install();
  const requestId = nextRequestId('llm');
  handlers.set(requestId, h);
  try {
    bridge.sendPrompt(requestId, prompt);
  } catch (e) {
    handlers.delete(requestId);
    h.onError(e instanceof Error ? e.message : '추론을 시작하지 못했어요.');
    return null;
  }
  return {
    requestId,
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

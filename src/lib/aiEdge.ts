/**
 * Thin wrapper over the on-device LLM bridge that the embedding Android app injects as
 * `window.AiEdgeLlm` (see `DashChatLlmBridge.kt`). The bridge shares the app's current
 * conversation/model — there is no separate session.
 *
 * Contract (mirrors the native bridge):
 * - `AiEdgeLlm.isReady(): boolean`
 * - `AiEdgeLlm.sendPrompt(requestId, prompt)` — streams deltas back through
 *   `window.aiEdgeLlmOnToken`, finishes with `window.aiEdgeLlmOnDone`, errors via
 *   `window.aiEdgeLlmOnError`.
 * - `AiEdgeLlm.cancel(requestId)` — stops the in-flight generation.
 *
 * In a plain browser (dev/preview) the bridge is absent; callers should branch on
 * {@link isAiEdgeReady} and fall back to a local mock so the page still works.
 */

export interface AiEdgeBridge {
  isReady(): boolean;
  sendPrompt(requestId: string, prompt: string): void;
  cancel(requestId: string): void;
  newConversation(): void;
}

declare global {
  interface Window {
    AiEdgeLlm?: AiEdgeBridge;
    aiEdgeLlmOnToken?: (requestId: string, token: string) => void;
    aiEdgeLlmOnDone?: (requestId: string, fullText: string) => void;
    aiEdgeLlmOnError?: (requestId: string, message: string) => void;
  }
}

/** True when running inside the app (the native bridge has been injected). */
export function isAiEdgeAvailable(): boolean {
  return typeof window.AiEdgeLlm !== 'undefined';
}

/** True when a model is loaded and ready to generate right now. */
export function isAiEdgeReady(): boolean {
  try {
    return !!window.AiEdgeLlm?.isReady();
  } catch {
    return false;
  }
}

export interface StreamHandlers {
  onToken: (token: string) => void;
  onDone: (fullText: string) => void;
  onError: (message: string) => void;
}

export interface Generation {
  requestId: string;
  cancel: () => void;
}

// The native bridge runs a single generation at a time, but we still route callbacks by requestId
// so a stale/cancelled request can never write into a newer one.
const handlers = new Map<string, StreamHandlers>();
let callbacksInstalled = false;
let counter = 0;

function installCallbacks() {
  if (callbacksInstalled) return;
  callbacksInstalled = true;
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

function nextRequestId(): string {
  counter += 1;
  return `web-${Date.now()}-${counter}`;
}

/**
 * Streams a prompt through the native bridge. Returns `null` (and does nothing) when no bridge is
 * present, so callers can detect that and fall back to a local generator.
 */
export function streamPrompt(prompt: string, h: StreamHandlers): Generation | null {
  const bridge = window.AiEdgeLlm;
  if (!bridge) return null;

  installCallbacks();
  const requestId = nextRequestId();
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

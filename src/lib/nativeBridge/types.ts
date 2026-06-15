/**
 * Type declarations for the native JS bridges the embedding Android app injects into the WebView.
 *
 * Three engines mirror what the native app itself uses, so any page hosted in the app can drive the
 * on-device LLM / STT / TTS exactly like the native chat does:
 * - `window.AiEdgeLlm` — on-device language model (see `DashChatLlmBridge.kt`)
 * - `window.AiEdgeStt` — speech-to-text     (see `DashChatSttBridge.kt`)
 * - `window.AiEdgeTts` — text-to-speech     (see `DashChatTtsBridge.kt`)
 *
 * Each bridge takes a caller-supplied `requestId` and pushes results back by invoking global
 * callbacks on `window`, keyed by that id — so concurrent/stale requests never cross wires.
 */

export interface AiEdgeLlmBridge {
  isReady(): boolean;
  sendPrompt(requestId: string, prompt: string): void;
  cancel(requestId: string): void;
  newConversation(): void;
}

export interface AiEdgeSttBridge {
  /** A speech recognizer is present on the device. */
  isAvailable(): boolean;
  /** Begin listening; partial + final text arrive via the `aiEdgeSttOn*` callbacks. */
  start(requestId: string): void;
  /** Stop listening and finalize the current utterance. */
  stop(requestId: string): void;
  /** Abort without producing a final result. */
  cancel(requestId: string): void;
}

export interface AiEdgeTtsBridge {
  /** A TTS engine is initialized and ready to speak. */
  isReady(): boolean;
  /** Synthesize + play `text`; lifecycle arrives via the `aiEdgeTtsOn*` callbacks. */
  speak(requestId: string, text: string): void;
  /** Stop any in-flight playback. */
  stop(requestId: string): void;
}

declare global {
  interface Window {
    // Bridges (absent in a plain browser).
    AiEdgeLlm?: AiEdgeLlmBridge;
    AiEdgeStt?: AiEdgeSttBridge;
    AiEdgeTts?: AiEdgeTtsBridge;

    // LLM callbacks.
    aiEdgeLlmOnToken?: (requestId: string, token: string) => void;
    aiEdgeLlmOnDone?: (requestId: string, fullText: string) => void;
    aiEdgeLlmOnError?: (requestId: string, message: string) => void;

    // STT callbacks.
    aiEdgeSttOnPartial?: (requestId: string, text: string) => void;
    aiEdgeSttOnResult?: (requestId: string, text: string) => void;
    aiEdgeSttOnError?: (requestId: string, message: string) => void;

    // TTS callbacks.
    aiEdgeTtsOnStart?: (requestId: string) => void;
    aiEdgeTtsOnDone?: (requestId: string) => void;
    aiEdgeTtsOnError?: (requestId: string, message: string) => void;
  }
}

/** True when running inside the app (any bridge injected). */
export function isEmbedded(): boolean {
  return (
    typeof window.AiEdgeLlm !== 'undefined' ||
    typeof window.AiEdgeStt !== 'undefined' ||
    typeof window.AiEdgeTts !== 'undefined'
  );
}

let counter = 0;

/** A unique per-request id, used to route bridge callbacks back to their caller. */
export function nextRequestId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now()}-${counter}`;
}

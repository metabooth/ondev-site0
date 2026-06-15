/**
 * Unified entry point for the app's native bridges (LLM / STT / TTS).
 *
 * Any page hosted inside the app can `import { ... } from '../lib/nativeBridge'` to drive the same
 * on-device engines the native chat uses. In a plain browser the bridges are absent and the wrappers
 * return `null` / `false`, so callers can degrade gracefully.
 */
export * from './types';
export * from './llm';
export * from './stt';
export * from './tts';

import type { LlmGeneration, LlmStreamHandlers } from '@on-dev/dash-chat';
import type { ChatCharacter } from './types';

/**
 * Browser-only fallback used when no LLM bridge is present (dev/preview). Streams a short, in-character
 * canned reply so the chat screen is fully usable outside the app. Returns an {@link LlmGeneration} so
 * the caller cancels it exactly like a real generation.
 */
const REPLIES = [
  '오, 그거 흥미로운데? 좀 더 얘기해줘 😊',
  '음… 나도 그렇게 생각해. 너는 어떻게 느꼈어?',
  '좋아, 그럼 우리 다음엔 뭘 해볼까? ✨',
  '그 얘기 들으니까 기분이 좋아지네 ㅎㅎ',
  '맞아맞아, 완전 공감돼. 더 들려줄래?',
];

export function streamMockReply(
  character: ChatCharacter,
  userText: string,
  h: LlmStreamHandlers,
): LlmGeneration {
  const base = userText.trim().endsWith('?')
    ? `좋은 질문이야! ${REPLIES[Math.floor(Math.random() * REPLIES.length)]}`
    : `${character.name}이야. ${REPLIES[Math.floor(Math.random() * REPLIES.length)]}`;
  const chars = Array.from(base);
  let i = 0;
  let cancelled = false;
  let full = '';

  const timer = window.setInterval(() => {
    if (cancelled) return;
    const step = 1 + Math.floor(Math.random() * 2);
    const chunk = chars.slice(i, i + step).join('');
    i += step;
    full += chunk;
    if (chunk) h.onToken(chunk);
    if (i >= chars.length) {
      window.clearInterval(timer);
      h.onDone(full);
    }
  }, 45);

  return {
    requestId: `mock-${Date.now()}`,
    cancel: () => {
      cancelled = true;
      window.clearInterval(timer);
    },
  };
}

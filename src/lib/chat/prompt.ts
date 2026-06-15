import type { ChatCharacter, ChatMessage } from './types';

/**
 * Builds the prompt sent to the on-device LLM each turn.
 *
 * We send a self-contained prompt (persona + recent history + the new user turn) so the character
 * and context are honored regardless of whether the bridge's engine keeps its own session — the
 * shared bridge runs whatever the app's model is, and we can't set a separate system prompt through
 * it. History is capped so the prompt stays small.
 */
const MAX_HISTORY_TURNS = 6;

export function buildChatPrompt(
  character: ChatCharacter,
  history: ChatMessage[],
  userText: string,
): string {
  const persona = [
    `당신은 '${character.name}'(이)라는 이름의 AI 캐릭터입니다.`,
    character.persona,
    '사용자와 친근하게 한국어로 대화하세요. 답변은 보통 한두 문장으로 짧고 자연스럽게 말하고,',
    '목록·마크다운은 쓰지 마세요. 감정은 이모지 한두 개로 자연스럽게 표현해도 좋아요.',
  ].join(' ');

  const convo = history
    .filter((m) => m.text.trim())
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => `${m.role === 'user' ? '사용자' : character.name}: ${m.text.trim()}`)
    .join('\n');

  return `${persona}\n\n${convo ? `${convo}\n` : ''}사용자: ${userText}\n${character.name}:`;
}

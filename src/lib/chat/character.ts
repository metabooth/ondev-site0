import type { Character } from '../../types';
import type { ChatCharacter } from './types';

/** Adapts a feed {@link Character} into the persona/avatar shape the chat screen needs. */
export function toChatCharacter(c: Character): ChatCharacter {
  return {
    id: c.id,
    name: c.title,
    persona: `${c.description} 장르·분위기는 ${c.meta} 입니다. 이 설정에 어울리는 성격과 말투를 유지하세요.`,
    avatar: c.image,
    background: c.image,
    greeting: `안녕! 나는 ${c.title}야. 오늘 무슨 얘기 해볼까?`,
  };
}

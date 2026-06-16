import type { Character, RecommendedCharacter } from '../types';

import featuredImage from '../assets/images/featured.jpg';
import recommendImage from '../assets/images/recommend.jpg';
import firstLoveImage from '../assets/images/firstlove.svg';
import chaesonghwaImage from '../assets/images/chaesonghwa.jpg';
import killImage from '../assets/images/killkillkill.jpg';
import cardeaImage from '../assets/images/cardea.jpg';

export const categories = ['홈', '신작', '랭킹', '장르'] as const;

export const featured = {
  eyebrow: 'Featured',
  title: 'Character AI를 닮은 대화형 소셜 피드',
  description:
    '루나톡은 사용자 제작 캐릭터, 채팅 스토리, 랭킹, 장르별 추천을 한 번에 제공합니다. 시선이 가는 카드 디자인과 미려한 인터페이스로 캐릭터 피드를 즐겨보세요.',
  image: featuredImage
};

export const recommended: RecommendedCharacter = {
  label: 'New',
  meta: '판타지 · 어반판타지',
  image: recommendImage
};

export const characters: Character[] = [
  {
    id: 'first-love',
    label: 'New',
    title: '노을 지던 그 하굣길',
    description: '벚꽃 흩날리던 그날, 너에게 못 한 말이 있어',
    meta: '첫사랑 · 청춘 · 로맨스',
    stats: '32.5K • 412',
    image: firstLoveImage
  },
  {
    id: 'chaesonghwa',
    label: 'New',
    title: '채송화',
    description: '헤어? 여기서 뭐하십니까? 숲다체 일...',
    meta: '여성 · 능글',
    stats: '7K • 279',
    image: chaesonghwaImage
  },
  {
    id: 'kill-kill-kill',
    label: 'Hot',
    title: 'KILL KILL KILL',
    description: '뽑아라! 베어라! 죽여라! 검은 단원...',
    meta: '학생 · 시륜 · 학원',
    stats: '26.8K • 583',
    image: killImage
  },
  {
    id: 'cardea',
    label: 'Hot',
    title: '카르데아 아카데미!',
    description: '아카데미 하렘물',
    meta: '판타지 · 학원',
    stats: '10.2K • 389',
    image: cardeaImage
  }
];

/** Looks up a character by id (falls back to the first). */
export function getCharacterById(id: string | null | undefined): Character {
  return characters.find((c) => c.id === id) ?? characters[0];
}

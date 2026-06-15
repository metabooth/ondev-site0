export interface Character {
  /** 라우팅/조회용 안정 식별자 (예: 채팅 링크 `#/chat?c=<id>`) */
  id: string;
  /** 캐릭터/스토리 제목 */
  title: string;
  /** 한 줄 소개 */
  description: string;
  /** 장르/태그 등 메타 정보 */
  meta: string;
  /** "조회수 • 댓글수" 형태의 통계 문자열 */
  stats: string;
  /** Hot, New 등 배지 라벨 */
  label: string;
  /** 카드 이미지 (에셋 import 결과) */
  image: string;
}

export interface RecommendedCharacter {
  label: string;
  meta: string;
  image: string;
}

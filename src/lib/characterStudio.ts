import type { LlmGeneration, LlmStreamHandlers } from '@on-dev/dash-chat';

/**
 * Content + helpers for the "생성형 AI 캐릭터 스튜디오" demo. When the on-device LLM is available the
 * page streams a real generation; otherwise these helpers fabricate a fun profile and replay it as a
 * simulated stream so the experience is identical in a plain browser.
 */

export const VIBES = [
  '츤데레',
  '다정한',
  '4차원',
  '시크한',
  '열정적인',
  '몽환적인',
  '장난꾸러기',
  '카리스마',
] as const;

export const THEMES = ['판타지', '일상', 'SF', '학원', '느와르', '사이버펑크'] as const;

export type Vibe = (typeof VIBES)[number];
export type Theme = (typeof THEMES)[number];

/** Builds the instruction sent to the on-device LLM. */
export function buildPrompt(vibes: string[], theme: string): string {
  const vibeText = vibes.length > 0 ? vibes.join(', ') : '자유로운';
  return [
    '다음 조건으로 가상의 AI 캐릭터 한 명을 창작해줘.',
    `- 분위기: ${vibeText}`,
    `- 테마: ${theme}`,
    '',
    '아래 형식 그대로, 각 항목을 한 줄씩 채워줘:',
    '이름: <개성 있는 한국어 이름>',
    '한 줄 소개: <매력적인 한 문장>',
    '성격: <두세 문장>',
    '첫 인사: <캐릭터가 사용자에게 건네는 첫 대사>',
    '',
    '재미있고 생생하게, 한국어로만 답해줘.',
  ].join('\n');
}

// --- Sample-mode generator (used when no on-device LLM is available) ---------------------------

const NAME_PARTS = {
  first: ['하', '서', '루', '이', '아', '도', '세', '윤', '레', '카'],
  second: ['린', '아', '나', '온', '한', '재', '미', '오', '이', '엘'],
};

const INTRO_BY_THEME: Record<string, string[]> = {
  판타지: ['잊혀진 왕국의 마지막 마법사', '달빛을 엮어 검을 만드는 방랑 기사'],
  일상: ['편의점 야간 알바 6년차 동네 친구', '비 오는 날이면 꼭 전화하는 단짝'],
  SF: ['감정을 학습 중인 안드로이드 동반자', '소행성 채굴선의 외로운 항법사'],
  학원: ['전학 첫날부터 사고를 친 문제아', '도서관에서만 마주치는 1등 선배'],
  느와르: ['빚을 갚으려 마지막 한 건만 맡은 해결사', '재즈바 구석을 지키는 정보상'],
  사이버펑크: ['뒷골목 데이터를 훔치는 해커', '네온 거리의 의체 정비사'],
};

const TRAIT_BY_VIBE: Record<string, string> = {
  츤데레: '퉁명스럽게 굴지만 결국엔 누구보다 살뜰히 챙긴다',
  다정한: '작은 변화도 놓치지 않고 따뜻하게 보듬어준다',
  '4차원': '엉뚱한 비유와 예측 불가한 화제로 대화를 끌고 간다',
  시크한: '말은 적지만 핵심을 정확히 짚는 쿨한 매력이 있다',
  열정적인: '무슨 일이든 두 배의 에너지로 함께 달려준다',
  몽환적인: '나른하고 시적인 말투로 분위기를 물들인다',
  장난꾸러기: '드립과 장난으로 한순간도 지루할 틈을 주지 않는다',
  카리스마: '한마디로 분위기를 휘어잡는 묵직한 존재감이 있다',
};

const GREETING_BY_VIBE: Record<string, string> = {
  츤데레: '딱히 너 기다린 건 아니야. ...그래도 왔으니까 됐어.',
  다정한: '왔구나, 오늘 하루는 좀 어땠어? 천천히 다 들어줄게.',
  '4차원': '너 혹시… 화요일이 무슨 색인지 생각해본 적 있어?',
  시크한: '왔어? 용건만 간단히. 농담이고, 편하게 말해.',
  열정적인: '좋아, 딱 맞춰 왔다! 오늘 우리 뭐부터 해볼까?',
  몽환적인: '어서 와… 방금 네 생각을 닮은 노래를 듣고 있었어.',
  장난꾸러기: '등장! 자, 오늘의 첫 번째 미션부터 시작해볼까 ㅋㅋ',
  카리스마: '왔군. 자리에 앉아. 네 이야기, 내가 끝까지 듣지.',
};

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Fabricates a full profile (sample mode) in the same labelled format the prompt asks for. */
export function generateSampleProfile(vibes: string[], theme: string): string {
  const name = pick(NAME_PARTS.first) + pick(NAME_PARTS.second);
  const intro = pick(INTRO_BY_THEME[theme] ?? INTRO_BY_THEME['일상']);
  const leadVibe = vibes[0] ?? '다정한';
  const traits = (vibes.length > 0 ? vibes : ['다정한'])
    .map((v) => TRAIT_BY_VIBE[v])
    .filter(Boolean);
  const personality =
    traits.length > 1
      ? `${traits[0]}. 동시에 ${traits.slice(1).join(', ')}.`
      : `${traits[0]}.`;
  const greeting = GREETING_BY_VIBE[leadVibe] ?? GREETING_BY_VIBE['다정한'];

  return [
    `이름: ${name}`,
    `한 줄 소개: ${intro}`,
    `성격: ${personality}`,
    `첫 인사: ${greeting}`,
  ].join('\n');
}

/**
 * Replays `text` as a simulated token stream so sample mode feels like a live generation. Returns a
 * {@link LlmGeneration} so the caller can cancel it exactly like a real one.
 */
export function streamSample(text: string, h: LlmStreamHandlers): LlmGeneration {
  const chars = Array.from(text);
  let i = 0;
  let cancelled = false;

  const timer = window.setInterval(() => {
    if (cancelled) return;
    // Emit a few characters per tick for a lively but readable pace.
    const step = 2 + Math.floor(Math.random() * 3);
    const chunk = chars.slice(i, i + step).join('');
    i += step;
    if (chunk) h.onToken(chunk);
    if (i >= chars.length) {
      window.clearInterval(timer);
      h.onDone(text);
    }
  }, 28);

  return {
    requestId: `sample-${Date.now()}`,
    cancel: () => {
      cancelled = true;
      window.clearInterval(timer);
    },
  };
}

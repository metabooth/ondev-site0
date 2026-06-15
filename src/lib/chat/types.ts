export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  /** True while the assistant reply is still streaming in. */
  streaming?: boolean;
}

/** What the chat screen knows about the character it's talking to. */
export interface ChatCharacter {
  id: string;
  name: string;
  /** Personality woven into the LLM prompt. */
  persona: string;
  /** Avatar (assistant bubble) image url. */
  avatar: string;
  /** Full-screen background image url. */
  background: string;
  /** Optional opening line shown before the first turn. */
  greeting?: string;
}

/** The high-level activity state, mirroring the native chat (drives the mic orb color/animation). */
export type ChatStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

/** A burst of emoji extracted from a reply, floated over the screen (see native EmotionOverlay). */
export interface EmotionCue {
  id: number;
  emojis: string[];
}

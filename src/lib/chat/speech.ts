/**
 * Text helpers for the speech pipeline, mirroring the native app's `EmotionText`:
 * - extract emoji for the floating emotion overlay,
 * - strip emoji / markdown / code so the TTS engine never reads symbols aloud,
 * - split a stream into complete sentences so TTS can start speaking before the LLM finishes.
 */

// Emoji ranges (pictographs, symbols, dingbats, flags) + modifiers/ZWJ joiners.
const EMOJI_RE =
  /(?:\p{Regional_Indicator}\p{Regional_Indicator}|\p{Extended_Pictographic}(?:‍\p{Extended_Pictographic})*[️\u{1f3fb}-\u{1f3ff}]*)/gu;

/** Returns the emoji clusters found in `text` (for the emotion overlay). */
export function extractEmojis(text: string): string[] {
  return text.match(EMOJI_RE) ?? [];
}

/** Strips emoji, markdown decoration and code so only speakable prose remains. */
export function sanitizeForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ') // fenced code
    .replace(/`[^`]*`/g, ' ') // inline code
    .replace(/[*_#>~|]/g, ' ') // markdown punctuation
    .replace(EMOJI_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SENTENCE_END = /[.!?…。！？\n]/;
// Soft cap so a long clause without punctuation still gets spoken promptly.
const SOFT_FLUSH_CHARS = 60;

/**
 * Pulls complete sentences out of a growing buffer for incremental TTS. Returns the ready sentences
 * and the leftover tail to carry forward. Pass `flush: true` (on stream end) to also return the tail.
 */
export function drainSentences(
  buffer: string,
  flush: boolean,
): { sentences: string[]; rest: string } {
  const sentences: string[] = [];
  let rest = buffer;

  // Emit each run up to and including a terminator.
  let match = rest.search(SENTENCE_END);
  while (match >= 0) {
    const sentence = rest.slice(0, match + 1).trim();
    if (sentence) sentences.push(sentence);
    rest = rest.slice(match + 1);
    match = rest.search(SENTENCE_END);
  }

  // No terminator yet but the tail is long — flush at the last space to avoid clipping a word.
  if (!flush && rest.length >= SOFT_FLUSH_CHARS) {
    const cut = rest.lastIndexOf(' ');
    const at = cut > 20 ? cut : rest.length;
    const chunk = rest.slice(0, at).trim();
    if (chunk) sentences.push(chunk);
    rest = rest.slice(at);
  }

  if (flush && rest.trim()) {
    sentences.push(rest.trim());
    rest = '';
  }

  return { sentences, rest };
}

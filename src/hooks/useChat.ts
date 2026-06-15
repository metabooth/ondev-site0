import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isLlmReady,
  isSttAvailable,
  isTtsReady,
  speak as ttsSpeak,
  startListening as sttStart,
  streamPrompt,
  type LlmGeneration,
  type SttSession,
  type TtsUtterance,
} from '../lib/nativeBridge';
import type { ChatCharacter, ChatMessage, EmotionCue } from '../lib/chat/types';
import { buildChatPrompt } from '../lib/chat/prompt';
import { streamMockReply } from '../lib/chat/mockLlm';
import { drainSentences, extractEmojis, sanitizeForSpeech } from '../lib/chat/speech';

let msgSeq = 0;
const newId = (p: string) => `${p}-${Date.now()}-${msgSeq++}`;

export interface UseChat {
  messages: ChatMessage[];
  listening: boolean;
  thinking: boolean;
  speaking: boolean;
  muted: boolean;
  partialTranscript: string;
  error: string;
  emotionCue: EmotionCue | null;
  /** Send a typed/recognized message and stream the reply. */
  sendText: (text: string) => void;
  /** Tap-to-talk: start listening, or stop+finalize if already listening. */
  toggleListening: () => void;
  /** Stop TTS playback immediately. */
  stopSpeaking: () => void;
  /** Toggle "쉿!" mute — replies still appear but aren't spoken. */
  toggleMuted: () => void;
}

/**
 * Drives one character conversation over the native bridges (LLM/STT/TTS), reproducing the native
 * chat's turn flow: speech or text → streaming LLM reply → sentence-by-sentence TTS. Falls back to a
 * local mock reply when no LLM bridge is present so the screen works in a plain browser.
 */
export function useChat(character: ChatCharacter): UseChat {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    character.greeting
      ? [{ id: newId('a'), role: 'assistant', text: character.greeting }]
      : [],
  );
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [partialTranscript, setPartial] = useState('');
  const [error, setError] = useState('');
  const [emotionCue, setEmotionCue] = useState<EmotionCue | null>(null);

  // Control-flow refs read inside bridge callbacks (always latest).
  const llmGen = useRef<LlmGeneration | null>(null);
  const stt = useRef<SttSession | null>(null);
  const tts = useRef<TtsUtterance | null>(null);
  const speakQueue = useRef<string[]>([]);
  const speakingRef = useRef(false);
  const llmDone = useRef(true);
  const mutedRef = useRef(false);
  const assistantId = useRef<string | null>(null);
  const assistantText = useRef('');
  const sentenceBuf = useRef('');
  const historyRef = useRef<ChatMessage[]>(messages);
  const emotionSeq = useRef(0);

  historyRef.current = messages;
  mutedRef.current = muted;

  const setAssistant = useCallback((text: string, streaming: boolean) => {
    const id = assistantId.current;
    if (!id) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text, streaming } : m)),
    );
  }, []);

  // --- TTS queue (sequential; speaks sanitized sentences) -----------------------------------------
  const pumpSpeech = useCallback(() => {
    if (speakingRef.current) return;
    if (mutedRef.current || !isTtsReady()) {
      speakQueue.current = [];
      setSpeaking(false);
      return;
    }
    const next = speakQueue.current.shift();
    if (!next) {
      setSpeaking(false);
      return;
    }
    speakingRef.current = true;
    setSpeaking(true);
    const done = () => {
      speakingRef.current = false;
      tts.current = null;
      pumpSpeech();
    };
    tts.current = ttsSpeak(next, { onStart: () => {}, onDone: done, onError: done }) ?? null;
    if (!tts.current) done(); // no bridge — skip
  }, []);

  const enqueueSpeech = useCallback(
    (sentences: string[]) => {
      for (const s of sentences) {
        const clean = sanitizeForSpeech(s);
        if (clean) speakQueue.current.push(clean);
      }
      pumpSpeech();
    },
    [pumpSpeech],
  );

  const stopSpeaking = useCallback(() => {
    speakQueue.current = [];
    tts.current?.stop();
    tts.current = null;
    speakingRef.current = false;
    setSpeaking(false);
  }, []);

  // --- LLM turn ----------------------------------------------------------------------------------
  const sendText = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || thinking) return;
      setError('');
      setPartial('');

      const userMsg: ChatMessage = { id: newId('u'), role: 'user', text };
      const aId = newId('a');
      assistantId.current = aId;
      assistantText.current = '';
      sentenceBuf.current = '';
      llmDone.current = false;
      const history = historyRef.current;

      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: aId, role: 'assistant', text: '', streaming: true },
      ]);
      setThinking(true);

      const handlers = {
        onToken: (token: string) => {
          assistantText.current += token;
          setAssistant(assistantText.current, true);
          sentenceBuf.current += token;
          const { sentences, rest } = drainSentences(sentenceBuf.current, false);
          sentenceBuf.current = rest;
          if (sentences.length) enqueueSpeech(sentences);
        },
        onDone: (fullText: string) => {
          const finalText = fullText || assistantText.current;
          assistantText.current = finalText;
          setAssistant(finalText, false);
          // Speak whatever sentence tail hasn't been flushed yet.
          const tail = drainSentences(sentenceBuf.current, true);
          sentenceBuf.current = '';
          if (tail.sentences.length) enqueueSpeech(tail.sentences);
          const emojis = extractEmojis(finalText);
          if (emojis.length) {
            setEmotionCue({ id: emotionSeq.current++, emojis: [...new Set(emojis)] });
          }
          llmDone.current = true;
          llmGen.current = null;
          setThinking(false);
          pumpSpeech(); // in case the tail just got queued
        },
        onError: (message: string) => {
          setError(message);
          setAssistant(assistantText.current, false);
          llmDone.current = true;
          llmGen.current = null;
          setThinking(false);
        },
      };

      const prompt = buildChatPrompt(character, history, text);
      llmGen.current = isLlmReady()
        ? streamPrompt(prompt, handlers)
        : null;
      if (!llmGen.current) {
        // No on-device model — keep the screen alive with a local reply.
        llmGen.current = streamMockReply(character, text, handlers);
      }
    },
    [character, thinking, enqueueSpeech, setAssistant, pumpSpeech],
  );

  // --- STT (tap to talk) -------------------------------------------------------------------------
  const toggleListening = useCallback(() => {
    if (listening) {
      stt.current?.stop();
      return;
    }
    if (!isSttAvailable()) {
      setError('이 기기에서는 음성 입력을 사용할 수 없어요.');
      return;
    }
    stopSpeaking(); // barge-in
    setError('');
    setPartial('');
    const session = sttStart({
      onPartial: (t) => setPartial(t),
      onResult: (t) => {
        setListening(false);
        setPartial('');
        stt.current = null;
        if (t.trim()) sendText(t);
      },
      onError: (m) => {
        setListening(false);
        setPartial('');
        stt.current = null;
        setError(m);
      },
    });
    if (!session) {
      setError('음성 인식을 시작하지 못했어요.');
      return;
    }
    stt.current = session;
    setListening(true);
  }, [listening, sendText, stopSpeaking]);

  const toggleMuted = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (next) stopSpeaking();
      return next;
    });
  }, [stopSpeaking]);

  // Tear everything down on unmount.
  useEffect(
    () => () => {
      llmGen.current?.cancel();
      stt.current?.cancel();
      tts.current?.stop();
      speakQueue.current = [];
    },
    [],
  );

  return {
    messages,
    listening,
    thinking,
    speaking,
    muted,
    partialTranscript,
    error,
    emotionCue,
    sendText,
    toggleListening,
    stopSpeaking,
    toggleMuted,
  };
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { FaArrowLeft, FaPaperPlane, FaUserFriends } from 'react-icons/fa';
import { getCharacterById } from '../data/content';
import { toChatCharacter } from '../lib/chat/character';
import { useChat } from '../hooks/useChat';
import { getHashParam, goBack } from '../hooks/useHashRoute';
import { openCharacters } from '@on-dev/dash-chat';
import ChatBubble from '../components/chat/ChatBubble';
import EmotionOverlay from '../components/chat/EmotionOverlay';
import MicOrb from '../components/chat/MicOrb';

/**
 * Full-screen character chat — a web reimplementation of the native MainPage. Talks to the on-device
 * LLM/STT/TTS through the unified native bridge (`@on-dev/dash-chat`); falls back to a local mock reply
 * in a plain browser so the screen is always usable.
 */
function ChatPage() {
  // Resolve the character once from the `?c=<id>` hash param.
  const character = useMemo(() => toChatCharacter(getCharacterById(getHashParam('c'))), []);
  const chat = useChat(character);

  const lastAssistantId = useMemo(() => {
    for (let i = chat.messages.length - 1; i >= 0; i--) {
      if (chat.messages[i].role === 'assistant') return chat.messages[i].id;
    }
    return null;
  }, [chat.messages]);

  // Auto-scroll the transcript to the newest message.
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.messages, chat.partialTranscript]);

  const status = chat.listening
    ? '듣고 있어요…'
    : chat.thinking
      ? '생각 중…'
      : chat.speaking
        ? '말하는 중…'
        : '연결됨 · 메시지를 보내보세요';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#140A2B] text-white">
      {/* Hero background */}
      <img
        src={character.background}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Scrim: clear at top (face), opaque at bottom (chat) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#140A2B]/30 via-[#140A2B]/70 to-[#140A2B]" />

      <EmotionOverlay cue={chat.emotionCue} />

      <div className="relative flex h-full flex-col">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-2">
          <FrostedButton onClick={goBack} label="뒤로">
            <FaArrowLeft className="text-[19px]" />
          </FrostedButton>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold leading-tight">{character.name}</h1>
            <p className="truncate text-xs text-white/70">{status}</p>
          </div>
          <FrostedButton onClick={openCharacters} label="캐릭터 목록">
            <FaUserFriends className="text-[19px]" />
          </FrostedButton>
        </header>

        {/* Keep the upper area clear so the character is visible */}
        <div className="flex-1" />

        {/* Transcript (lower area) */}
        <div className="max-h-[44%] space-y-2.5 overflow-y-auto px-3.5 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chat.messages.map((m) => (
            <ChatBubble
              key={m.id}
              message={m}
              avatar={character.avatar}
              showMute={m.id === lastAssistantId && !m.streaming}
              muted={chat.muted}
              onToggleMute={chat.toggleMuted}
            />
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Live transcription while listening */}
        {chat.listening && chat.partialTranscript && (
          <p className="px-6 pb-1 text-center text-[15px] text-[#34E1C4]">
            {chat.partialTranscript}
          </p>
        )}

        {chat.error && (
          <p className="px-6 pb-1 text-center text-[13px] text-rose-300">{chat.error}</p>
        )}

        <InputBar
          onSend={chat.sendText}
          enabled={!chat.thinking}
          mic={
            <MicOrb
              enabled={!chat.thinking}
              listening={chat.listening}
              thinking={chat.thinking}
              speaking={chat.speaking}
              onClick={chat.toggleListening}
            />
          }
        />
      </div>
    </div>
  );
}

function FrostedButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[0.16] text-white transition hover:bg-white/25"
    >
      {children}
    </button>
  );
}

function InputBar({
  onSend,
  enabled,
  mic,
}: {
  onSend: (text: string) => void;
  enabled: boolean;
  mic: React.ReactNode;
}) {
  const [text, setText] = useState('');
  const canSend = enabled && text.trim().length > 0;

  const submit = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <div className="flex items-center gap-2.5 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-2">
      <div className="flex flex-1 items-center rounded-[26px] bg-white/[0.14] py-1.5 pl-[18px] pr-1.5">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          placeholder={enabled ? '메시지 입력…' : '잠시만요…'}
          disabled={!enabled}
          className="flex-1 bg-transparent text-[15px] text-white placeholder:text-white/50 focus:outline-none disabled:opacity-60"
        />
        {canSend && (
          <button
            type="button"
            onClick={submit}
            aria-label="보내기"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#E15BD0] text-white"
          >
            <FaPaperPlane className="text-[17px]" />
          </button>
        )}
      </div>
      {mic}
    </div>
  );
}

export default ChatPage;

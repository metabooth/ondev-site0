import { FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import type { ChatMessage } from '../../lib/chat/types';

interface ChatBubbleProps {
  message: ChatMessage;
  avatar: string;
  showMute?: boolean;
  muted?: boolean;
  onToggleMute?: () => void;
}

/** A single transcript bubble — user (right, gradient) or assistant (left, frosted + avatar). */
function ChatBubble({ message, avatar, showMute, muted, onToggleMute }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const isTyping = !isUser && message.streaming && !message.text.trim();

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <img
          src={avatar}
          alt=""
          aria-hidden="true"
          className="h-[30px] w-[30px] shrink-0 rounded-full object-cover"
        />
      )}

      <div
        className={`max-w-[280px] px-3.5 py-2.5 text-[15px] leading-[21px] ${
          isUser
            ? 'rounded-[20px] rounded-br-md bg-gradient-to-r from-[#7C4DFF] to-[#E15BD0] text-white'
            : 'rounded-[20px] rounded-bl-md bg-white/[0.14] text-white'
        }`}
      >
        {isTyping ? <TypingDots /> : <span className="whitespace-pre-wrap break-words">{message.text}</span>}
      </div>

      {showMute && (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? '소리 켜기' : '쉿! 소리 끄기'}
          className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full transition ${
            muted ? 'bg-[#7C4DFF]/90' : 'bg-white/[0.14] hover:bg-white/25'
          }`}
        >
          {muted ? (
            <FaVolumeMute className="text-[18px] text-white" />
          ) : (
            <FaVolumeUp className="text-[18px] text-white" />
          )}
        </button>
      )}
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5 py-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-[7px] w-[7px] rounded-full bg-white/70 animate-pulse"
          style={{ animationDelay: `${i * 160}ms` }}
        />
      ))}
    </span>
  );
}

export default ChatBubble;

import { FaMicrophone, FaStop } from 'react-icons/fa';

/** State-reactive colors, matching the native MicOrb. */
const COLOR = {
  listening: '#34E1C4',
  thinking: '#9B7BFF',
  speaking: '#4D8DFF',
  idle: '#7C4DFF',
};

interface MicOrbProps {
  enabled: boolean;
  listening: boolean;
  thinking: boolean;
  speaking: boolean;
  onClick: () => void;
  size?: number;
}

/** The animated microphone orb: a pulsing halo + solid core whose color tracks the chat state. */
function MicOrb({ enabled, listening, thinking, speaking, onClick, size = 60 }: MicOrbProps) {
  const active = listening || thinking || speaking;
  const color = listening
    ? COLOR.listening
    : thinking
      ? COLOR.thinking
      : speaking
        ? COLOR.speaking
        : COLOR.idle;
  const halo = Math.round(size * 1.27);
  const icon = Math.round(size * 0.44);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!enabled}
      aria-label={listening ? '듣기 중지' : '말하기'}
      className="relative grid shrink-0 place-items-center disabled:cursor-not-allowed"
      style={{ width: halo, height: halo }}
    >
      {/* Expanding ripple while active */}
      {active && (
        <span
          className="absolute rounded-full animate-ping"
          style={{ width: halo, height: halo, background: color, opacity: 0.25 }}
        />
      )}
      {/* Soft glow halo */}
      <span
        className={`absolute rounded-full ${active ? '' : 'animate-[orbBreath_2.4s_ease-in-out_infinite]'}`}
        style={{
          width: halo,
          height: halo,
          background: `radial-gradient(closest-side, ${color}, ${color}00 70%)`,
          opacity: enabled ? 0.6 : 0.2,
          filter: 'blur(2px)',
        }}
      />
      {/* Solid core */}
      <span
        className="relative grid place-items-center rounded-full"
        style={{
          width: size,
          height: size,
          background: enabled
            ? `radial-gradient(closest-side, ${color}, ${color}a6)`
            : 'rgba(255,255,255,0.18)',
        }}
      >
        {listening ? (
          <FaStop style={{ fontSize: icon }} className="text-white" />
        ) : (
          <FaMicrophone style={{ fontSize: icon }} className="text-white" />
        )}
      </span>
    </button>
  );
}

export default MicOrb;

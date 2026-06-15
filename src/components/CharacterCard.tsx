import { FaRegCommentDots } from 'react-icons/fa';
import type { Character } from '../types';
import { navigate } from '../hooks/useHashRoute';

interface CharacterCardProps {
  character: Character;
}

function CharacterCard({ character }: CharacterCardProps) {
  return (
    <article className="group overflow-hidden rounded-[2.5rem] border border-slate-800 bg-slate-900/85 shadow-xl shadow-slate-950/20 transition hover:-translate-y-1 hover:shadow-slate-950/40">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={character.image}
          alt={character.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="relative grid h-full gap-3 p-6">
          <span className="inline-flex w-fit rounded-full bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-cyan-300 backdrop-blur-sm">
            {character.label}
          </span>
          <div className="mt-auto space-y-3">
            <h3 className="text-xl font-semibold text-white">{character.title}</h3>
            <p className="text-sm text-slate-300">{character.description}</p>
          </div>
        </div>
      </div>
      <div className="space-y-4 p-6">
        <p className="text-sm text-slate-400">{character.meta}</p>
        <div className="flex items-center justify-between gap-3 text-sm text-slate-300">
          <span>{character.stats}</span>
          <button
            onClick={() => navigate('chat', { c: character.id })}
            className="inline-flex items-center gap-2 rounded-3xl bg-slate-800/90 px-4 py-2 text-xs uppercase tracking-[0.25em] text-slate-300 transition hover:bg-slate-700"
          >
            <FaRegCommentDots /> 채팅하기
          </button>
        </div>
      </div>
    </article>
  );
}

export default CharacterCard;

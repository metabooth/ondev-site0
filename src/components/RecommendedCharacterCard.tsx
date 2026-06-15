import { recommended } from '../data/content';
import { openCharacters } from '../lib/host';

function RecommendedCharacterCard() {
  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">추천 캐릭터</p>
          <h2 className="mt-2 text-lg font-semibold text-white">나를 추천 캐릭터다냥!</h2>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-400">
          {recommended.label}
        </span>
      </div>
      <div className="mt-6 grid gap-4">
        <div className="overflow-hidden rounded-3xl bg-[linear-gradient(180deg,#0f172a_0%,#020617_100%)] p-4 shadow-inner shadow-slate-950/20">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl">
            <img
              src={recommended.image}
              alt="추천 캐릭터"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>Hot</span>
            <span>{recommended.meta}</span>
          </div>
        </div>
        <button
          onClick={openCharacters}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          캐릭터 만들기
        </button>
      </div>
    </section>
  );
}

export default RecommendedCharacterCard;

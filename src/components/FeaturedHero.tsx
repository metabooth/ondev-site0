import { featured } from '../data/content';
import { navigate } from '../hooks/useHashRoute';
import { openChat } from '@on-dev/dash-chat';

function FeaturedHero() {
  return (
    <div className="relative overflow-hidden rounded-[3rem] border border-slate-800 bg-slate-900/90 shadow-[0_40px_120px_-70px_rgba(15,23,42,0.9)] backdrop-blur-sm">
      <img
        src={featured.image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/40" />

      <div className="relative flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">{featured.eyebrow}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{featured.title}</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">{featured.description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={openChat}
            className="inline-flex items-center justify-center rounded-3xl border border-cyan-500/30 bg-white/5 px-5 py-3 text-sm text-white transition hover:bg-cyan-500/10"
          >
            내 채팅 보기
          </button>
          <button
            onClick={() => navigate('chat')}
            className="inline-flex items-center justify-center rounded-3xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            지금 시작하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default FeaturedHero;

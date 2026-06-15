import { FaBell, FaPlus, FaSearch } from 'react-icons/fa';
import { categories } from '../data/content';
import { navigate } from '../hooks/useHashRoute';
import { openCharacters } from '../lib/host';

function Header() {
  return (
    <header className="flex items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/80 px-5 py-4 shadow-2xl shadow-slate-950/40 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => navigate('home')}
        aria-label="홈으로"
        className="flex items-center gap-4 rounded-2xl text-left transition hover:opacity-90"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-500 to-violet-500 text-3xl font-black text-slate-950">
          L
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">LUNATALK</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">루나톡</h1>
        </div>
      </button>

      <nav className="hidden items-center gap-6 md:flex">
        {categories.map((item) => (
          <button key={item} className="text-sm font-medium text-slate-300 transition hover:text-white">
            {item}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <button
          aria-label="검색"
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-200 transition hover:bg-slate-700"
        >
          <FaSearch />
        </button>
        <button
          aria-label="알림"
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-200 transition hover:bg-slate-700"
        >
          <FaBell />
        </button>
        <button
          aria-label="새 캐릭터 만들기"
          onClick={openCharacters}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.02]"
        >
          <FaPlus />
        </button>
      </div>
    </header>
  );
}

export default Header;

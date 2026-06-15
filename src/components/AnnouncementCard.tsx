import { FaChevronRight, FaMagic } from 'react-icons/fa';
import { navigate } from '../hooks/useHashRoute';

function AnnouncementCard() {
  return (
    <button
      type="button"
      onClick={() => navigate('announcement')}
      aria-label="생성형 AI 캐릭터 스튜디오 열기"
      className="group w-full rounded-3xl border border-slate-800 bg-slate-900/80 p-6 text-left shadow-xl shadow-slate-950/30 backdrop-blur-sm transition hover:border-cyan-500/40 hover:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">공지사항</p>
          <h2 className="mt-3 text-xl font-semibold text-white">새로워진 루나톡을 경험해보세요!</h2>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-cyan-200/90">
            생성형 AI 캐릭터 스튜디오 체험하기
            <FaChevronRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
          </p>
        </div>
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/30 transition group-hover:bg-cyan-500/20 group-hover:ring-cyan-400/50">
          <FaMagic className="h-6 w-6 transition group-hover:scale-110" />
        </div>
      </div>
    </button>
  );
}

export default AnnouncementCard;

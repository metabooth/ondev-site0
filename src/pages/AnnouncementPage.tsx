import { useEffect, useRef, useState } from 'react';
import { FaArrowLeft, FaMagic, FaRedo, FaRegCommentDots, FaStop } from 'react-icons/fa';
import type { LlmGeneration } from '@on-dev/dash-chat';
import { isLlmReady, streamPrompt } from '@on-dev/dash-chat';
import {
  THEMES,
  VIBES,
  buildPrompt,
  generateSampleProfile,
  streamSample,
} from '../lib/characterStudio';
import { goBack } from '../hooks/useHashRoute';
import { openChat } from '@on-dev/dash-chat';

type Status = 'idle' | 'generating' | 'done' | 'error';

interface Profile {
  name?: string;
  intro?: string;
  personality?: string;
  greeting?: string;
}

const FIELD_META: { key: keyof Profile; label: string }[] = [
  { key: 'name', label: '이름' },
  { key: 'intro', label: '한 줄 소개' },
  { key: 'personality', label: '성격' },
  { key: 'greeting', label: '첫 인사' },
];

/** Forgiving parser: pulls labelled lines out of the (possibly partial) generation. */
function parseProfile(text: string): Profile {
  const fields: Profile = {};
  let current: keyof Profile | null = null;
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(이름|한\s*줄\s*소개|성격|첫\s*인사)\s*[:：]\s*(.*)$/);
    if (m) {
      const label = m[1].replace(/\s+/g, '');
      current =
        label === '이름'
          ? 'name'
          : label === '한줄소개'
            ? 'intro'
            : label === '성격'
              ? 'personality'
              : 'greeting';
      fields[current] = m[2];
    } else if (current && line.trim()) {
      fields[current] = `${fields[current] ?? ''}\n${line}`.trim();
    }
  }
  return fields;
}

function AnnouncementPage() {
  const [vibes, setVibes] = useState<string[]>(['츤데레']);
  const [theme, setTheme] = useState<string>('판타지');
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [usedSampleMode, setUsedSampleMode] = useState(false);

  const genRef = useRef<LlmGeneration | null>(null);

  // Cancel any in-flight generation when leaving the page.
  useEffect(() => () => genRef.current?.cancel(), []);

  const toggleVibe = (vibe: string) => {
    setVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe],
    );
  };

  const handleGenerate = () => {
    genRef.current?.cancel();
    genRef.current = null;
    setOutput('');
    setError('');
    setStatus('generating');

    const real = isLlmReady();
    setUsedSampleMode(!real);

    const handlers = {
      onToken: (token: string) => setOutput((prev) => prev + token),
      onDone: (full: string) => {
        setOutput(full);
        setStatus('done');
        genRef.current = null;
      },
      onError: (message: string) => {
        // If the on-device model errors, gracefully fall back to sample mode so the demo never dies.
        setUsedSampleMode(true);
        setOutput('');
        genRef.current = streamSample(generateSampleProfile(vibes, theme), {
          onToken: (token) => setOutput((prev) => prev + token),
          onDone: (full) => {
            setOutput(full);
            setStatus('done');
            genRef.current = null;
          },
          onError: () => {
            setError(message);
            setStatus('error');
          },
        });
      },
    };

    if (real) {
      genRef.current = streamPrompt(buildPrompt(vibes, theme), handlers);
    }
    if (!genRef.current) {
      genRef.current = streamSample(generateSampleProfile(vibes, theme), handlers);
    }
  };

  const handleStop = () => {
    genRef.current?.cancel();
    genRef.current = null;
    setStatus(output ? 'done' : 'idle');
  };

  const profile = parseProfile(output);
  const hasParsed = Object.values(profile).some(Boolean);
  const isGenerating = status === 'generating';

  return (
    <div className="space-y-6">
      <StudioTopBar />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2.5rem] border border-slate-800 bg-gradient-to-br from-violet-600/20 via-slate-900 to-cyan-500/10 p-8 shadow-2xl shadow-slate-950/40">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -bottom-12 left-1/3 h-44 w-44 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-cyan-200">
            <FaMagic /> Generative
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            나만의 AI 캐릭터, 즉석에서 만들기
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
            분위기와 테마를 고르면 온디바이스 AI가 이름부터 첫 인사까지 캐릭터를 실시간으로
            생성해줍니다. 마음에 드는 캐릭터가 나오면 바로 채팅으로 이어가 보세요.
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Controls */}
        <section className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/30">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">분위기 · 복수 선택</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {VIBES.map((vibe) => {
                const active = vibes.includes(vibe);
                return (
                  <button
                    key={vibe}
                    onClick={() => toggleVibe(vibe)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      active
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {vibe}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">테마</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {THEMES.map((t) => {
                const active = theme === t;
                return (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      active
                        ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                        : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {isGenerating ? (
            <button
              onClick={handleStop}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-800 px-5 py-4 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              <FaStop /> 생성 중지
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-4 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01]"
            >
              {status === 'done' ? <FaRedo /> : <FaMagic />}
              {status === 'done' ? '다시 생성하기' : '캐릭터 생성하기'}
            </button>
          )}
        </section>

        {/* Result */}
        <section className="flex flex-col rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/30">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">생성 결과</p>
            {usedSampleMode && status !== 'idle' && (
              <span className="rounded-full bg-slate-800 px-3 py-1 text-[11px] text-slate-400">
                샘플 모드
              </span>
            )}
          </div>

          <div className="mt-4 flex-1">
            {status === 'idle' && <EmptyState />}

            {status === 'error' && (
              <div className="flex h-full flex-col items-center justify-center gap-4 py-10 text-center">
                <p className="text-sm text-rose-300">{error || '생성에 실패했어요.'}</p>
                <button
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-200 hover:bg-slate-700"
                >
                  <FaRedo /> 다시 시도
                </button>
              </div>
            )}

            {(isGenerating || status === 'done') &&
              (hasParsed ? (
                <ProfileCard profile={profile} generating={isGenerating} />
              ) : (
                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7 text-slate-200">
                  {output}
                  {isGenerating && <Cursor />}
                </pre>
              ))}
          </div>

          {status === 'done' && (
            <button
              onClick={openChat}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20"
            >
              <FaRegCommentDots /> 이 캐릭터로 채팅하기
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

function StudioTopBar() {
  const ready = isLlmReady();
  return (
    <header className="flex items-center justify-between gap-4">
      <button
        onClick={goBack}
        className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
      >
        <FaArrowLeft /> 뒤로
      </button>
      <span
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${
          ready
            ? 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/30'
            : 'bg-slate-800 text-slate-400'
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${ready ? 'bg-emerald-400' : 'bg-slate-500'}`}
        />
        {ready ? '온디바이스 AI 연결됨' : '샘플 모드'}
      </span>
    </header>
  );
}

function ProfileCard({ profile, generating }: { profile: Profile; generating: boolean }) {
  const initial = profile.name?.trim()?.[0] ?? '✨';
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 to-cyan-400 text-2xl font-black text-slate-950">
          {initial}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-semibold text-white">
            {profile.name || ' '}
          </h2>
          <p className="text-sm text-slate-300">{profile.intro}</p>
        </div>
      </div>

      {FIELD_META.slice(2).map(({ key, label }) =>
        profile[key] ? (
          <div key={key} className="rounded-2xl bg-slate-800/50 p-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-cyan-300/70">{label}</p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-7 text-slate-200">
              {profile[key]}
            </p>
          </div>
        ) : null,
      )}

      {generating && (
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <FaMagic className="animate-pulse" /> 생성 중<Cursor />
        </p>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-800/70 text-2xl text-cyan-300 ring-1 ring-cyan-500/20">
        <FaMagic />
      </div>
      <p className="text-sm text-slate-400">
        분위기와 테마를 고르고
        <br />
        <span className="text-slate-200">‘캐릭터 생성하기’</span>를 눌러보세요.
      </p>
    </div>
  );
}

function Cursor() {
  return <span className="ml-0.5 inline-block w-2 animate-pulse text-cyan-300">▌</span>;
}

export default AnnouncementPage;

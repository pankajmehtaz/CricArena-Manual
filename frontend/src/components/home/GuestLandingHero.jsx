import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  LogIn,
  Play,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';

const ECOSYSTEM_STEPS = [
  {
    id: 'score',
    step: '01',
    label: 'Live Scoring',
    title: 'Ball-by-ball console built for speed',
    description:
      'Record runs, wides, no-balls, byes, and 7 dismissal modes on any screen. Strike rotation, over completion, and second-innings chase targets update automatically.',
    icon: Play,
    accent: 'text-rose-600 bg-rose-50',
  },
  {
    id: 'squads',
    step: '02',
    label: 'Squads & Captains',
    title: 'From student application to locked XI',
    description:
      'Students apply for tournament captaincy, get reviewed by their College Admin, build club rosters, lock 15-player squads, and confirm exact 11-player Playing XIs.',
    icon: Users,
    accent: 'text-amber-600 bg-amber-50',
  },
  {
    id: 'scorecard',
    step: '03',
    label: 'Public Scorecards',
    title: 'Instant match links with zero login required',
    description:
      'Every fixture gets a shareable Match ID scorecard with batting tables, bowling figures, fall of wickets, Playing XI badges, and full ball-by-ball commentary.',
    icon: ClipboardList,
    accent: 'text-emerald-700 bg-emerald-50',
  },
  {
    id: 'campus',
    step: '04',
    label: 'Campus Governance',
    title: 'Multi-college isolation out of the box',
    description:
      'Platform Admins onboard colleges and issue invite links to College Admins. Each campus manages its own tournaments, teams, and fixtures cleanly under one roof.',
    icon: ShieldCheck,
    accent: 'text-blue-700 bg-blue-50',
  },
];

function ShowcasePreview({ activeId }) {
  if (activeId === 'score') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-0.5 text-[10px] font-extrabold text-white">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping motion-reduce:animate-none rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              LIVE INNINGS
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">IOTians vs CS Strikers • Over 10.0</p>
          </div>
          <div className="text-right tabular-nums">
            <p className="text-2xl font-black text-amber-400">134/1</p>
            <p className="text-[11px] text-emerald-100">CRR 13.40</p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mb-2">
            Current Over Timeline
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold tabular-nums">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white">1</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500 text-white">4</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white">0</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-slate-900">6</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">W</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white">2</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
          {['0', '1', '2', '4', '6', 'WIDE', 'NO BALL', 'WICKET'].map((btn) => (
            <div
              key={btn}
              className={`rounded-xl py-2 ${
                btn === 'WICKET'
                  ? 'bg-rose-600/90 text-white'
                  : btn === '6' || btn === '4'
                    ? 'bg-amber-400/20 border border-amber-400/40 text-amber-300'
                    : 'bg-white/10 text-white/90'
              }`}
            >
              {btn}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeId === 'squads') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-900">
              TEAM CAPTAIN PORTAL
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">YMCA Premiere League • Squad Lock</p>
          </div>
          <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-xs font-bold text-emerald-200 tabular-nums">
            15 / 15 Locked
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Tournament Squad Capacity</span>
              <span className="font-bold text-amber-300 tabular-nums">100% Ready</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { name: 'Aarav Sharma', role: 'CAPTAIN • BAT', badge: 'C' },
              { name: 'Karan Verma', role: 'WICKETKEEPER', badge: 'WK' },
              { name: 'Siddharth Rao', role: 'ALL-ROUNDER', badge: 'XI' },
              { name: 'Manish Kumar', role: 'FAST BOWLER', badge: 'XI' },
            ].map((player) => (
              <div
                key={player.name}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-white">{player.name}</p>
                  <p className="truncate text-[10px] text-emerald-200">{player.role}</p>
                </div>
                <span className="ml-2 shrink-0 rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                  {player.badge}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeId === 'scorecard') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-100">
              PUBLIC SCORECARD #126
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">CS Strikers Chase • Target 135</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-200">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            IOTians +43 runs
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 text-xs">
          <div className="grid grid-cols-5 border-b border-white/10 px-3 py-2 text-[10px] font-bold uppercase text-emerald-200">
            <span className="col-span-2">Batter</span>
            <span className="text-right">R (B)</span>
            <span className="text-right">4s/6s</span>
            <span className="text-right">SR</span>
          </div>
          {[
            { name: 'Tushar Bansal*', runs: '66 (39)', bounds: '1 / 0', sr: '169.2' },
            { name: 'Manish Sharma*', runs: '25 (21)', bounds: '0 / 0', sr: '119.0' },
          ].map((row) => (
            <div
              key={row.name}
              className="grid grid-cols-5 items-center px-3 py-2.5 text-white tabular-nums border-b border-white/5 last:border-b-0"
            >
              <span className="col-span-2 font-bold truncate">{row.name}</span>
              <span className="text-right font-extrabold text-amber-300">{row.runs}</span>
              <span className="text-right text-slate-300">{row.bounds}</span>
              <span className="text-right text-emerald-200">{row.sr}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="rounded-full bg-violet-500/25 border border-violet-300/30 px-2.5 py-0.5 text-[10px] font-extrabold text-violet-200">
            MULTI-TENANT ISOLATION
          </span>
          <p className="mt-1.5 text-sm font-bold text-white">Verified Institution Scopes</p>
        </div>
        <Building2 className="h-5 w-5 text-amber-400" />
      </div>

      <div className="space-y-2.5 text-xs">
        {[
          { code: 'IITD', name: 'IIT Delhi - Main Campus', role: 'Campus Scope #1' },
          { code: 'BITS-PILANI', name: 'BITS Pilani', role: 'Campus Scope #2' },
          { code: 'JCBUST', name: 'J C Bose University (YMCA)', role: 'Campus Scope #3' },
        ].map((inst) => (
          <div
            key={inst.code}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate font-bold text-white">{inst.name}</p>
              <p className="text-[11px] text-emerald-200">{inst.role}</p>
            </div>
            <span className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
              {inst.code}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Original Stadium Night guest hero and interactive matchday showcase.
 */
export default function GuestLandingHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ECOSYSTEM_STEPS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeStep = ECOSYSTEM_STEPS[activeIndex] || ECOSYSTEM_STEPS[0];

  return (
    <div className="space-y-6">
      {/* Full-Bleed Stadium Night Cinematic Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-stadium text-white shadow-lg">
        <img
          src="/images/cricarena-hero.jpg"
          alt="College cricket team huddling on emerald turf under floodlights"
          className="absolute inset-0 h-full w-full object-cover object-right sm:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-stadium/95 via-stadium/80 to-stadium/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-stadium/95 via-transparent to-stadium/25"
        />

        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-emerald-200 backdrop-blur-xs">
              <Activity className="h-3.5 w-3.5 text-amber-400" />
              CricArena Campus Cricket Platform
            </span>

            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
              Campus Cricket,{' '}
              <span className="text-amber-400">Scored Like the Pros.</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
              Run college tournaments, approve captains and 15-player squads, score every ball
              live, and broadcast instant public scorecards across campus.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-stadium"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In / Join College</span>
              </Link>
              <Link
                to="/matches"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-stadium"
              >
                <Activity className="h-4 w-4 text-emerald-300" />
                <span>Explore Matches</span>
              </Link>
              <Link
                to="/tournaments"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-emerald-100 backdrop-blur-xs hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-stadium"
              >
                <Trophy className="h-4 w-4 text-amber-300" />
                <span>Tournaments</span>
              </Link>
            </div>
          </div>

          {/* Capabilities Strip */}
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
            {[
              { value: 'Multi-Campus', label: 'College Isolation' },
              { value: '15-Max Squad', label: '11-Player XI Guard' },
              { value: 'Ball-by-Ball', label: '7 Dismissal Modes' },
              { value: 'Open Access', label: 'Match ID Scorecards' },
            ].map((item) => (
              <div key={item.value} className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-sm sm:text-base font-extrabold text-white">{item.value}</p>
                <p className="text-[11px] font-medium text-emerald-200">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Matchday Flow Showcase */}
      <section
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="rounded-3xl border border-slate-200/70 bg-surface p-5 sm:p-7 shadow-sm"
      >
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
              Matchday Ecosystem
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
              Built for every campus cricket role
            </h2>
          </div>
          <p className="text-xs text-ink-secondary">
            Click any stage below to preview how CricArena connects matchday workflows.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left Vertical Stepper */}
          <div className="lg:col-span-5 space-y-2" role="tablist" aria-label="CricArena workflow stages">
            {ECOSYSTEM_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                    isSelected
                      ? 'border-brand/40 border-l-4 border-l-brand bg-surface-mint/50 shadow-xs'
                      : 'border-slate-200/70 bg-canvas/70 hover:bg-surface-muted'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${step.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-ink">{step.label}</span>
                        <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                          {step.step}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed transition-all ${
                          isSelected ? 'text-ink-secondary' : 'text-ink-muted line-clamp-1'
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Animated Stadium Night Preview Card */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-pitch via-brand to-stadium p-5 sm:p-6 text-white shadow-lg">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-amber-400/20 blur-3xl"
              />
              <div
                key={activeStep.id}
                className="relative transition-opacity duration-300 motion-reduce:transition-none"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    {activeStep.step} · {activeStep.label}
                  </p>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                </div>
                <h3 className="mb-4 text-lg font-extrabold text-white">{activeStep.title}</h3>
                <ShowcasePreview activeId={activeStep.id} />
              </div>

              <div className="relative mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs">
                <span className="text-emerald-100">Ready to run your tournament?</span>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

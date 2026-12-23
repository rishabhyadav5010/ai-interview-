'use client';

import React from 'react';
import {
  InterviewHistoryEntry,
  InterviewMode,
  InterviewSchedule,
  RoleType,
} from '@/types/interview';
import { ROLE_INFO } from '@/lib/interviewData';
import {
  ArrowRight,
  CalendarDays,
  Code2,
  Flame,
  Globe,
  History,
  Mic,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  schedule: InterviewSchedule | null;
  history: InterviewHistoryEntry[];
  streak: number;
  onStartQuick: (preset?: { role?: RoleType; mode?: InterviewMode }) => void;
  onOpenSchedule: () => void;
  onOpenHistory: () => void;
  onOpenSetup: () => void;
  onLaunchNextScheduled: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  schedule,
  history,
  streak,
  onStartQuick,
  onOpenSchedule,
  onOpenHistory,
  onOpenSetup,
  onLaunchNextScheduled,
}) => {
  const completedScheduled = schedule
    ? schedule.sessions.filter((s) => s.completed).length
    : 0;
  const totalScheduled = schedule ? schedule.sessions.length : 0;
  const nextSession = schedule?.sessions.find((s) => !s.completed) || null;
  const avgScore =
    history.length > 0
      ? Math.round(
          history.reduce((sum, h) => sum + h.scorecard.overallScore, 0) /
            history.length
        )
      : null;

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-6">
      {/* ROW 1: Compact Hero + Study Snapshot (Horizontal split on desktop) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Card */}
        <div className="lg:col-span-7 glass-surface rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Study-Focused AI Interview Prep
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Practice Smarter.{' '}
              <span className="text-blue-600">Ace Every Interview.</span>
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Short daily voice drills, live coding rounds, STAR feedback, and{' '}
              <strong className="text-slate-800">12 optional languages</strong>—organized
              into clean Daily, 1-Week, and 1-Month study plans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenSetup}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Mock Interview</span>
            </button>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-semibold text-sm transition-all flex items-center gap-2"
            >
              <CalendarDays className="w-4 h-4" />
              <span>{schedule ? 'Open Schedule' : 'Study Schedule'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-sm transition-all flex items-center gap-1.5"
            >
              <History className="w-4 h-4 text-blue-600" />
              <span>Progress</span>
            </button>
          </div>
        </div>

        {/* Compact Study Snapshot Card */}
        <div className="lg:col-span-5 glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="font-bold text-sm text-slate-900">Your Study Snapshot</div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
              <Flame className="w-3.5 h-3.5" />
              {streak}d streak
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <div className="text-xl font-black text-blue-700">{history.length}</div>
              <div className="text-[10px] font-medium text-slate-500">Mocks Done</div>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <div className="text-xl font-black text-emerald-700">
                {avgScore !== null ? `${avgScore}%` : '--'}
              </div>
              <div className="text-[10px] font-medium text-slate-500">Avg Score</div>
            </div>
            <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100">
              <div className="text-xl font-black text-sky-700">
                {totalScheduled > 0 ? `${completedScheduled}/${totalScheduled}` : '0'}
              </div>
              <div className="text-[10px] font-medium text-slate-500">Plan Done</div>
            </div>
          </div>

          {nextSession ? (
            <div className="p-3 rounded-xl bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  Up Next · {nextSession.dateISO} {nextSession.time}
                </div>
                <div className="text-xs font-bold text-slate-900 truncate mt-0.5">
                  {nextSession.title}
                </div>
              </div>
              <button
                type="button"
                onClick={onLaunchNextScheduled}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 transition-all"
              >
                Start
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50 border border-dashed border-blue-200 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                No study plan yet — create a Daily, 1W, or 1M plan.
              </span>
              <button
                type="button"
                onClick={onOpenSchedule}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0"
              >
                Plan
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ROW 2: Short, Compact Feature Boxes (Balanced Horizontal Grid) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">Study Features</h2>
          <span className="text-xs text-slate-500">Pick a mode to start</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              title: 'Voice & STAR Coach',
              desc: 'Live S-T-A-R badges, WPM & filler counter.',
              icon: Mic,
              iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
              action: () => onStartQuick({ mode: 'behavioral', role: 'hr-behavioral' }),
            },
            {
              title: 'Live Code + Voice',
              desc: 'Code editor paired with spoken walkthrough.',
              icon: Code2,
              iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
              action: () => onStartQuick({ mode: 'coding', role: 'frontend' }),
            },
            {
              title: 'Practice Scheduler',
              desc: 'Daily, 1-Week & 1-Month plans + calendar export.',
              icon: CalendarDays,
              iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
              action: onOpenSchedule,
            },
            {
              title: 'Progress & History',
              desc: 'Trend chart, radar scorecards & past verdicts.',
              icon: TrendingUp,
              iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
              action: onOpenHistory,
            },
            {
              title: '12 Optional Languages',
              desc: 'English, Hindi, Spanish, French, German & more.',
              icon: Globe,
              iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
              action: onOpenSetup,
            },
            {
              title: 'Instant Scorecards',
              desc: 'Detailed critique, benchmark answers & PDF print.',
              icon: Trophy,
              iconBg: 'bg-blue-50 text-blue-700 border-blue-100',
              action: onOpenHistory,
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.title}
                type="button"
                onClick={feat.action}
                className="group glass-surface hover:border-blue-400 rounded-xl px-4 py-3 text-left transition-all flex items-center gap-3 hover:-translate-y-0.5"
              >
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${feat.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {feat.title}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {feat.desc}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* ROW 3: Quick-Start Roles (Horizontal Pills) + 3-Step Guide (Horizontal) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Roles */}
        <div className="lg:col-span-7 glass-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Quick-Start by Role</h2>
            <span className="text-[11px] text-blue-600 font-semibold">7 Study Tracks</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(ROLE_INFO) as RoleType[]).map((rKey) => (
              <button
                key={rKey}
                type="button"
                onClick={() => onStartQuick({ role: rKey })}
                className="px-3 py-1.5 rounded-lg bg-blue-50/70 hover:bg-blue-600 border border-blue-200 hover:border-blue-600 text-xs font-semibold text-blue-800 hover:text-white transition-all flex items-center gap-1.5"
              >
                <Target className="w-3 h-3" />
                <span>{ROLE_INFO[rKey].title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* How it works compact */}
        <div className="lg:col-span-5 glass-surface rounded-2xl p-5 space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900">How It Works</h2>
          <div className="space-y-2">
            {[
              { step: '1', label: 'Pick a Daily, 1-Week, or 1-Month plan', icon: CalendarDays },
              { step: '2', label: 'Practice by voice or code with Alex', icon: Users },
              { step: '3', label: 'Track score growth in Progress', icon: Trophy },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-blue-50/50 border border-blue-100 text-xs text-slate-700"
                >
                  <span className="w-5 h-5 rounded-md bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {item.step}
                  </span>
                  <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="font-medium truncate">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

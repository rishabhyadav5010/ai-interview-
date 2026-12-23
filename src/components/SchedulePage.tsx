'use client';

import React, { useMemo, useState } from 'react';
import {
  ExperienceLevel,
  InterviewSchedule,
  RoleType,
  ScheduledSession,
  SchedulePlanType,
} from '@/types/interview';
import { ROLE_INFO } from '@/lib/interviewData';
import {
  DEFAULT_LANGUAGE_CODE,
  INTERVIEW_LANGUAGES,
  getLanguageByCode,
} from '@/lib/languages';
import { generatePracticeSchedule } from '@/lib/scheduleGenerator';
import { exportScheduleToICS } from '@/lib/storage';
import {
  ArrowLeft,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Download,
  Flame,
  Globe,
  Mic,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';

interface SchedulePageProps {
  schedule: InterviewSchedule | null;
  streak: number;
  onSaveSchedule: (schedule: InterviewSchedule | null) => void;
  onStartScheduledSession: (session: ScheduledSession, schedule: InterviewSchedule) => void;
  onBack: () => void;
}

const PLAN_OPTIONS: {
  id: SchedulePlanType;
  label: string;
  sub: string;
  badge: string;
}[] = [
  { id: 'daily', label: 'Daily Practice', sub: '3 focused sprints today', badge: 'Daily' },
  { id: 'weekly', label: '1-Week Sprint', sub: '7-day structured roadmap', badge: '7 Days' },
  { id: 'monthly', label: '1-Month Mastery', sub: '4-week progressive plan', badge: '28 Days' },
];

export const SchedulePage: React.FC<SchedulePageProps> = ({
  schedule,
  streak,
  onSaveSchedule,
  onStartScheduledSession,
  onBack,
}) => {
  const [planType, setPlanType] = useState<SchedulePlanType>(schedule?.planType || 'weekly');
  const [role, setRole] = useState<RoleType>(schedule?.role || 'frontend');
  const [experience, setExperience] = useState<ExperienceLevel>(schedule?.experience || 'mid');
  const [targetCompany, setTargetCompany] = useState<string>(schedule?.targetCompany || 'Google');
  const [language, setLanguage] = useState<string>(schedule?.language || DEFAULT_LANGUAGE_CODE);
  const [dailyTime, setDailyTime] = useState<string>(schedule?.dailyTime || '19:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(schedule?.durationMinutes || 30);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [showBuilder, setShowBuilder] = useState<boolean>(!schedule);

  const handleGenerate = () => {
    const generated = generatePracticeSchedule({
      planType,
      role,
      experience,
      targetCompany: targetCompany.trim() || 'Top Tech Firm',
      language,
      dailyTime,
      durationMinutes,
    });
    onSaveSchedule(generated);
    setSelectedWeek(1);
    setShowBuilder(false);
  };

  const handleToggleComplete = (sessionId: string) => {
    if (!schedule) return;
    const updatedSessions = schedule.sessions.map((s) => {
      if (s.id !== sessionId) return s;
      const nowComplete = !s.completed;
      return {
        ...s,
        completed: nowComplete,
        completedAt: nowComplete ? new Date().toISOString() : undefined,
      };
    });
    onSaveSchedule({ ...schedule, sessions: updatedSessions });
  };

  const handleClearSchedule = () => {
    onSaveSchedule(null);
    setShowBuilder(true);
  };

  const stats = useMemo(() => {
    if (!schedule) return { done: 0, total: 0, pct: 0, weeks: 1 };
    const total = schedule.sessions.length;
    const done = schedule.sessions.filter((s) => s.completed).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const weeks = Math.max(...schedule.sessions.map((s) => s.weekNumber), 1);
    return { done, total, pct, weeks };
  }, [schedule]);

  const visibleSessions = useMemo(() => {
    if (!schedule) return [];
    if (schedule.planType !== 'monthly') return schedule.sessions;
    return schedule.sessions.filter((s) => s.weekNumber === selectedWeek);
  }, [schedule, selectedWeek]);

  const getModeIcon = (mode: ScheduledSession['mode']) => {
    if (mode === 'coding') return Code2;
    if (mode === 'behavioral') return Users;
    return Mic;
  };

  const getDifficultyStyle = (diff: ScheduledSession['difficulty']) => {
    switch (diff) {
      case 'Warm-up':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Core':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Deep Dive':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Mock Exam':
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const formatShortDate = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const activeLang = schedule ? getLanguageByCode(schedule.language) : getLanguageByCode(language);

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Practice <span className="text-blue-600">Schedule</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Daily, 1-week, or 1-month study plans with downloadable calendar reminders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
            <Flame className="w-3.5 h-3.5" />
            {streak} Day Streak
          </span>
          {schedule && (
            <>
              <button
                type="button"
                onClick={() => exportScheduleToICS(schedule)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .ics</span>
              </button>
              <button
                type="button"
                onClick={() => setShowBuilder((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{showBuilder ? 'Hide Planner' : 'Edit Plan'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* PLAN BUILDER */}
      {showBuilder && (
        <section className="glass-surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Build Your Study Schedule</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PLAN_OPTIONS.map((opt) => {
              const isSelected = planType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPlanType(opt.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-slate-900 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{opt.label}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {opt.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{opt.sub}</p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as RoleType)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
              >
                {(Object.keys(ROLE_INFO) as RoleType[]).map((rKey) => (
                  <option key={rKey} value={rKey}>{ROLE_INFO[rKey].title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Experience Level</label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
              >
                <option value="fresher">Fresher (0–2 Years)</option>
                <option value="mid">Mid-Level (2–5 Years)</option>
                <option value="senior">Senior+ (5+ Years)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Company</label>
              <input
                type="text"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g. Google, Amazon"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Preferred Time
              </label>
              <input
                type="time"
                value={dailyTime}
                onChange={(e) => setDailyTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Duration</label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
              >
                <option value={15}>15 mins (Light)</option>
                <option value={30}>30 mins (Recommended)</option>
                <option value={45}>45 mins (Intensive)</option>
                <option value={60}>60 mins (Full Round)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                Language (Optional)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
              >
                {INTERVIEW_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} — {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            {schedule && (
              <button
                type="button"
                onClick={handleClearSchedule}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Generate {PLAN_OPTIONS.find((p) => p.id === planType)?.label}</span>
            </button>
          </div>
        </section>
      )}

      {/* ACTIVE SCHEDULE */}
      {schedule && (
        <section className="space-y-4">
          <div className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-blue-50 border border-blue-200 text-blue-700">
                  {PLAN_OPTIONS.find((p) => p.id === schedule.planType)?.label}
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {ROLE_INFO[schedule.role].title} · {schedule.experience}
                </span>
                <span className="text-xs text-slate-500">
                  {schedule.targetCompany} · {activeLang.name}
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                Daily reminder target: <strong className="text-slate-800">{schedule.dailyTime}</strong> ({schedule.durationMinutes} min)
              </p>
            </div>

            <div className="w-full md:w-64 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  Completed: <strong className="text-slate-900">{stats.done}/{stats.total}</strong>
                </span>
                <span className="font-extrabold text-blue-700">{stats.pct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${stats.pct}%` }}
                />
              </div>
            </div>
          </div>

          {schedule.planType === 'monthly' && (
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: stats.weeks }).map((_, idx) => {
                const wNum = idx + 1;
                const weekSessions = schedule.sessions.filter((s) => s.weekNumber === wNum);
                const weekDone = weekSessions.filter((s) => s.completed).length;
                const active = selectedWeek === wNum;
                return (
                  <button
                    key={wNum}
                    type="button"
                    onClick={() => setSelectedWeek(wNum)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                        : 'bg-white border-blue-200 text-slate-700 hover:bg-blue-50'
                    }`}
                  >
                    Week {wNum} ({weekDone}/{weekSessions.length})
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact 2-column horizontal+vertical session cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleSessions.map((session) => {
              const ModeIcon = getModeIcon(session.mode);
              return (
                <div
                  key={session.id}
                  className={`rounded-xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                    session.completed
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'glass-surface hover:border-blue-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(session.id)}
                      className="flex items-start gap-2.5 text-left group min-w-0"
                    >
                      {session.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-bold leading-snug truncate ${
                            session.completed ? 'text-emerald-800 line-through' : 'text-slate-900'
                          }`}
                        >
                          {session.title}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {formatShortDate(session.dateISO)} · {session.time} · {session.durationMinutes}m
                        </div>
                      </div>
                    </button>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${getDifficultyStyle(session.difficulty)}`}>
                      {session.difficulty}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 pl-6 line-clamp-1">{session.focusTopic}</p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-blue-100 pl-6">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <ModeIcon className="w-3.5 h-3.5 text-blue-600" />
                      <span className="capitalize">{session.mode}</span> · {session.questionCount} Qs
                    </span>

                    <button
                      type="button"
                      onClick={() => onStartScheduledSession(session, schedule)}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        session.completed
                          ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{session.completed ? 'Retry' : 'Start'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

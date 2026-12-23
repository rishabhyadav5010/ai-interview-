'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { LandingPage } from '@/components/LandingPage';
import { SchedulePage } from '@/components/SchedulePage';
import { HistoryPage } from '@/components/HistoryPage';
import { InterviewSetup } from '@/components/InterviewSetup';
import { InterviewRoom } from '@/components/InterviewRoom';
import { Scorecard } from '@/components/Scorecard';
import {
  AppView,
  CandidateAnswer,
  InterviewConfig,
  InterviewHistoryEntry,
  InterviewMode,
  InterviewQuestion,
  InterviewSchedule,
  InterviewScorecard,
  RoleType,
  ScheduledSession,
} from '@/types/interview';
import { getInterviewQuestions } from '@/lib/interviewData';
import { DEFAULT_LANGUAGE_CODE, getLanguageByCode } from '@/lib/languages';
import {
  calculateStreak,
  loadHistory,
  loadSchedule,
  saveHistory,
  saveSchedule,
} from '@/lib/storage';
import { ArrowLeft, Brain, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

export default function Home() {
  const [view, setView] = useState<AppView>('home');
  const [config, setConfig] = useState<InterviewConfig | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [scorecard, setScorecard] = useState<InterviewScorecard | null>(null);

  // Persistent Schedule & Progress History
  const [schedule, setSchedule] = useState<InterviewSchedule | null>(null);
  const [history, setHistory] = useState<InterviewHistoryEntry[]>([]);
  const [activeScheduledSessionId, setActiveScheduledSessionId] = useState<string | null>(null);

  useEffect(() => {
    setSchedule(loadSchedule());
    setHistory(loadHistory());
  }, []);

  const streak = useMemo(() => calculateStreak(schedule, history), [schedule, history]);

  const handleSaveSchedule = (nextSchedule: InterviewSchedule | null) => {
    setSchedule(nextSchedule);
    saveSchedule(nextSchedule);
  };

  const handleNavigate = (target: AppView) => {
    if (target !== 'interview') {
      setView(target);
    }
  };

  const handleStartQuick = (preset?: { role?: RoleType; mode?: InterviewMode }) => {
    setActiveScheduledSessionId(null);
    setConfig((prev) => ({
      role: preset?.role || prev?.role || 'frontend',
      experience: prev?.experience || 'mid',
      targetCompany: prev?.targetCompany || 'Google',
      candidateName: prev?.candidateName || '',
      resumeText: prev?.resumeText || '',
      mode: preset?.mode || prev?.mode || 'voice',
      questionCount: prev?.questionCount || 3,
      language: prev?.language || DEFAULT_LANGUAGE_CODE,
    }));
    setView('setup');
  };

  const handleStartScheduledSession = (
    session: ScheduledSession,
    parentSchedule: InterviewSchedule
  ) => {
    const sessionConfig: InterviewConfig = {
      role: parentSchedule.role,
      experience: parentSchedule.experience,
      targetCompany: parentSchedule.targetCompany,
      candidateName: config?.candidateName || 'Candidate',
      resumeText: config?.resumeText || '',
      mode: session.mode,
      questionCount: session.questionCount,
      language: parentSchedule.language || DEFAULT_LANGUAGE_CODE,
    };
    setActiveScheduledSessionId(session.id);
    setConfig(sessionConfig);
    setQuestions(getInterviewQuestions(sessionConfig));
    setView('interview');
  };

  const handleLaunchNextScheduled = () => {
    if (!schedule) {
      setView('schedule');
      return;
    }
    const next = schedule.sessions.find((s) => !s.completed);
    if (next) {
      handleStartScheduledSession(next, schedule);
    } else {
      setView('schedule');
    }
  };

  const handleStartInterview = (newConfig: InterviewConfig) => {
    setConfig(newConfig);
    setQuestions(getInterviewQuestions(newConfig));
    setView('interview');
  };

  const handleLanguageChange = (newLangCode: string) => {
    setConfig((prev) => (prev ? { ...prev, language: newLangCode } : prev));
  };

  const handleFinishInterview = async (answers: CandidateAnswer[]) => {
    setView('evaluating');

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          answers,
        }),
      });

      if (!res.ok) {
        throw new Error('Evaluation request failed');
      }

      const data: InterviewScorecard = await res.json();
      setScorecard(data);

      if (config) {
        const entry: InterviewHistoryEntry = {
          id: `mock-${Date.now()}`,
          completedAt: new Date().toISOString(),
          config,
          scorecard: data,
        };
        const updatedHistory = [entry, ...history];
        setHistory(updatedHistory);
        saveHistory(updatedHistory);
      }

      if (activeScheduledSessionId && schedule) {
        const updatedSessions = schedule.sessions.map((s) =>
          s.id === activeScheduledSessionId
            ? { ...s, completed: true, completedAt: new Date().toISOString() }
            : s
        );
        handleSaveSchedule({ ...schedule, sessions: updatedSessions });
        setActiveScheduledSessionId(null);
      }

      setView('scorecard');
    } catch (err) {
      console.error('Evaluation failed:', err);
      alert('Could not complete automated scoring. Returning to setup.');
      setView('setup');
    }
  };

  const handleViewHistoryEntry = (entry: InterviewHistoryEntry) => {
    setConfig(entry.config);
    setScorecard(entry.scorecard);
    setView('scorecard');
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const handleBackToSetup = () => {
    setScorecard(null);
    setView('setup');
  };

  const handleBackToHome = () => {
    setScorecard(null);
    setView('home');
  };

  const activeLang = config?.language ? getLanguageByCode(config.language) : null;

  const getBackHandler = () => {
    if (view === 'setup' || view === 'schedule' || view === 'history') return handleBackToHome;
    if (view === 'scorecard' || view === 'evaluating') return handleBackToSetup;
    return undefined;
  };

  const getBackLabel = () => {
    if (view === 'setup' || view === 'schedule' || view === 'history') return 'Home';
    if (view === 'scorecard' || view === 'evaluating') return 'Back to Setup';
    return 'Back';
  };

  return (
    <div className="relative min-h-screen bg-[#f4f8ff] text-slate-900 flex flex-col font-sans selection:bg-blue-200 selection:text-blue-950 overflow-x-hidden">
      {/* Soft Sky/Blue Study App Background */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-60" />
      <div className="pointer-events-none fixed -top-36 left-1/2 -translate-x-1/2 w-[900px] h-[380px] rounded-full bg-gradient-to-r from-blue-200/45 via-sky-200/40 to-indigo-200/40 blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[440px] h-[340px] rounded-full bg-sky-200/35 blur-3xl" />

      {/* Navbar */}
      {view !== 'interview' && (
        <Navbar
          activeView={view}
          onNavigate={handleNavigate}
          onBack={getBackHandler()}
          backLabel={getBackLabel()}
          statusText={view === 'evaluating' ? 'Scoring Your Interview...' : undefined}
          activeLanguageLabel={
            (view === 'scorecard' || view === 'evaluating') && activeLang
              ? `${activeLang.name} (${activeLang.shortLabel})`
              : undefined
          }
        />
      )}

      {/* Main Dynamic View */}
      <main className="relative z-10 flex-1">
        {view === 'home' && (
          <LandingPage
            schedule={schedule}
            history={history}
            streak={streak}
            onStartQuick={handleStartQuick}
            onOpenSchedule={() => setView('schedule')}
            onOpenHistory={() => setView('history')}
            onOpenSetup={() => setView('setup')}
            onLaunchNextScheduled={handleLaunchNextScheduled}
          />
        )}

        {view === 'schedule' && (
          <SchedulePage
            schedule={schedule}
            streak={streak}
            onSaveSchedule={handleSaveSchedule}
            onStartScheduledSession={handleStartScheduledSession}
            onBack={handleBackToHome}
          />
        )}

        {view === 'history' && (
          <HistoryPage
            history={history}
            streak={streak}
            onViewEntry={handleViewHistoryEntry}
            onClearHistory={handleClearHistory}
            onStartNew={() => setView('setup')}
            onBack={handleBackToHome}
          />
        )}

        {view === 'setup' && (
          <InterviewSetup
            key={`${config?.role || 'default'}-${config?.mode || 'voice'}-${config?.language || 'en-US'}`}
            initialConfig={config}
            onStart={handleStartInterview}
          />
        )}

        {view === 'interview' && config && (
          <InterviewRoom
            config={config}
            questions={questions}
            onLanguageChange={handleLanguageChange}
            onFinish={handleFinishInterview}
            onExit={handleBackToSetup}
          />
        )}

        {view === 'evaluating' && (
          <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-500 flex items-center justify-center shadow-xl shadow-blue-500/25 animate-float-slow">
                <Brain className="w-10 h-10 text-white animate-pulse" />
              </div>
              <div className="absolute -inset-2 rounded-2xl border-2 border-blue-400/35 animate-ping pointer-events-none" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preparing Your Study Report</span>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 mb-2 flex items-center gap-2 justify-center">
              <span>Analyzing Your Interview</span>
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            </h2>
            <p className="text-sm text-slate-600 max-w-md mb-6">
              Evaluating technical depth, communication clarity, and saving your scorecard to Progress History...
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 mb-6 w-full max-w-sm">
              {['Transcript Parsed', 'Depth Checked', 'STAR Metrics', 'Scorecard Ready'].map((step, i) => (
                <div
                  key={step}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-blue-100 shadow-sm"
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${i < 2 ? 'text-emerald-600' : 'text-blue-600 animate-pulse'}`}
                  />
                  <span>{step}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleBackToSetup}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Setup</span>
            </button>
          </div>
        )}

        {view === 'scorecard' && scorecard && config && (
          <Scorecard
            scorecard={scorecard}
            config={config}
            onRetake={handleBackToSetup}
            onBack={handleBackToSetup}
            onOpenSchedule={() => setView('schedule')}
            onOpenHistory={() => setView('history')}
          />
        )}
      </main>

      {/* Subtle Clean Footer */}
      {view !== 'interview' && (
        <footer className="no-print relative z-10 border-t border-blue-100 bg-white/80 py-4 text-center text-xs text-slate-500">
          <p>
            © 2026 <span className="text-blue-700 font-semibold">PrepAI Study Studio</span> · Daily, 1-Week & 1-Month Interview Plans · 12 Languages
          </p>
        </footer>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { InterviewSetup } from '@/components/InterviewSetup';
import { InterviewRoom } from '@/components/InterviewRoom';
import { Scorecard } from '@/components/Scorecard';
import {
  InterviewConfig,
  InterviewQuestion,
  CandidateAnswer,
  InterviewScorecard,
} from '@/types/interview';
import { getInterviewQuestions } from '@/lib/interviewData';
import { getLanguageByCode } from '@/lib/languages';
import { ArrowLeft, Brain, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

export default function Home() {
  const [view, setView] = useState<'setup' | 'interview' | 'evaluating' | 'scorecard'>('setup');
  const [config, setConfig] = useState<InterviewConfig | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [scorecard, setScorecard] = useState<InterviewScorecard | null>(null);

  // Start interview from setup screen
  const handleStartInterview = (newConfig: InterviewConfig) => {
    setConfig(newConfig);
    const generatedQuestions = getInterviewQuestions(newConfig);
    setQuestions(generatedQuestions);
    setView('interview');
  };

  // Allow switching interviewer language live inside the room
  const handleLanguageChange = (newLangCode: string) => {
    setConfig((prev) => (prev ? { ...prev, language: newLangCode } : prev));
  };

  // When interview finishes, evaluate answers via API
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
      setView('scorecard');
    } catch (err) {
      console.error('Evaluation failed:', err);
      alert('Could not complete automated scoring. Returning to setup.');
      setView('setup');
    }
  };

  // Back / Reset to setup (keeps user on setup cleanly)
  const handleBackToSetup = () => {
    setView('setup');
    setScorecard(null);
  };

  const activeLang = config?.language ? getLanguageByCode(config.language) : null;

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      {/* Ambient background glow + subtle grid */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-40" />
      <div className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-gradient-to-r from-cyan-500/15 via-blue-600/10 to-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[520px] h-[420px] rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="pointer-events-none fixed top-1/2 -left-32 w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-3xl" />

      {/* Navbar (Persistent on Setup, Evaluating, and Scorecard) */}
      {view !== 'interview' && (
        <Navbar
          onBack={view !== 'setup' ? handleBackToSetup : undefined}
          backLabel="Back to Setup"
          onReset={view !== 'setup' ? handleBackToSetup : undefined}
          statusText={view === 'evaluating' ? 'Scoring Your Interview...' : undefined}
          activeLanguageLabel={
            view !== 'setup' && activeLang ? `${activeLang.name} (${activeLang.shortLabel})` : undefined
          }
        />
      )}

      {/* Main Dynamic View */}
      <main className="relative z-10 flex-1">
        {view === 'setup' && (
          <InterviewSetup initialConfig={config} onStart={handleStartInterview} />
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
          <div className="min-h-[72vh] flex flex-col items-center justify-center text-center px-4">
            <div className="relative mb-7">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-cyan-500/20 to-indigo-600/20 border border-cyan-500/30 flex items-center justify-center shadow-2xl shadow-cyan-500/20 animate-float-slow">
                <Brain className="w-11 h-11 text-cyan-300 animate-pulse" />
              </div>
              <div className="absolute -inset-2 rounded-3xl border border-cyan-400/25 animate-ping pointer-events-none" />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generating Comprehensive Report</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 flex items-center gap-2.5 justify-center">
              <span>Analyzing Your Interview</span>
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
            </h2>
            <p className="text-sm text-slate-400 max-w-md mb-6">
              Scoring technical depth, communication clarity, problem-solving structure, and preparing benchmark answers...
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300 mb-8">
              {['Transcript Parsed', 'Depth Checked', 'STAR Metrics', 'Scorecard Ready'].map((step, i) => (
                <span
                  key={step}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800"
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${i < 2 ? 'text-emerald-400' : 'text-cyan-400 animate-pulse'}`}
                  />
                  <span>{step}</span>
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={handleBackToSetup}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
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
          />
        )}
      </main>

      {/* Subtle Footer on Setup & Scorecard */}
      {view !== 'interview' && (
        <footer className="no-print relative z-10 border-t border-slate-800/60 bg-slate-950/40 backdrop-blur-sm py-5 text-center text-xs text-slate-500">
          <p>
            © 2026 <span className="text-slate-300 font-semibold">PrepAI Studio</span> · Collaborative AI Mock Interview Platform · 12 Interviewer Languages
          </p>
        </footer>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import {
  RoleType,
  ExperienceLevel,
  InterviewMode,
  InterviewConfig,
} from '@/types/interview';
import { ROLE_INFO } from '@/lib/interviewData';
import {
  INTERVIEW_LANGUAGES,
  DEFAULT_LANGUAGE_CODE,
  getLanguageByCode,
} from '@/lib/languages';
import {
  Sparkles,
  Mic,
  Code2,
  Users,
  Building2,
  FileText,
  ArrowRight,
  CheckCircle2,
  Volume2,
  Globe,
  User,
  Layout,
  Server,
  Layers,
  Brain,
  Terminal,
  Target,
  ShieldCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { SpeechEngine } from '@/lib/speech';

interface InterviewSetupProps {
  initialConfig?: InterviewConfig | null;
  onStart: (config: InterviewConfig) => void;
}

const ROLE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Layout,
  Server,
  Layers,
  Brain,
  Terminal,
  Target,
  Users,
};

export const InterviewSetup: React.FC<InterviewSetupProps> = ({
  initialConfig,
  onStart,
}) => {
  const [role, setRole] = useState<RoleType>(initialConfig?.role || 'frontend');
  const [experience, setExperience] = useState<ExperienceLevel>(
    initialConfig?.experience || 'mid'
  );
  const [targetCompany, setTargetCompany] = useState<string>(
    initialConfig?.targetCompany || 'Google'
  );
  const [candidateName, setCandidateName] = useState<string>(
    initialConfig?.candidateName || ''
  );
  const [resumeText, setResumeText] = useState<string>(
    initialConfig?.resumeText || ''
  );
  const [mode, setMode] = useState<InterviewMode>(initialConfig?.mode || 'voice');
  const [questionCount, setQuestionCount] = useState<number>(
    initialConfig?.questionCount || 3
  );
  const [language, setLanguage] = useState<string>(
    initialConfig?.language || DEFAULT_LANGUAGE_CODE
  );
  const [showLanguagePicker, setShowLanguagePicker] = useState<boolean>(
    Boolean(initialConfig?.language && initialConfig.language !== DEFAULT_LANGUAGE_CODE)
  );

  // Microphone & Speaker test state
  const [micTesting, setMicTesting] = useState(false);
  const [micStatus, setMicStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [speakerTesting, setSpeakerTesting] = useState(false);

  const selectedLang = getLanguageByCode(language);
  const estimatedMinutes = questionCount * (mode === 'coding' ? 6 : 3);

  const testMicrophone = () => {
    if (!SpeechEngine.isSpeechRecognitionSupported()) {
      setMicStatus('failed');
      alert(
        'Speech Recognition is not supported on this browser. We recommend Google Chrome or Microsoft Edge.'
      );
      return;
    }

    setMicTesting(true);
    setMicStatus('testing');

    let resolved = false;
    const recog = SpeechEngine.startListening(
      (transcript) => {
        if (!resolved && transcript.trim().length > 0) {
          resolved = true;
          setMicStatus('success');
          SpeechEngine.stopListening(recog);
          setMicTesting(false);
        }
      },
      (err) => {
        console.error('Mic test error:', err);
        resolved = true;
        setMicStatus('failed');
        setMicTesting(false);
      },
      () => {
        setMicTesting(false);
      },
      language
    );

    setTimeout(() => {
      if (!resolved) {
        SpeechEngine.stopListening(recog);
        setMicTesting(false);
        setMicStatus((prev) => (prev === 'testing' ? 'idle' : prev));
      }
    }, 6000);
  };

  const testSpeaker = () => {
    setSpeakerTesting(true);
    const sampleGreeting =
      language === 'hi-IN'
        ? 'Namaste! Main Alex hoon, aapka AI interviewer.'
        : `Hello! I am Alex, your AI interviewer speaking in ${selectedLang.name}.`;
    SpeechEngine.speak(
      sampleGreeting,
      () => setSpeakerTesting(true),
      () => setSpeakerTesting(false),
      language
    );
  };

  const handleLaunch = () => {
    SpeechEngine.stopSpeaking();
    const config: InterviewConfig = {
      role,
      experience,
      targetCompany: targetCompany.trim() || 'Top Tech Firm',
      candidateName: candidateName.trim() || 'Candidate',
      resumeText: resumeText.trim(),
      mode,
      questionCount,
      language,
    };
    onStart(config);
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-wide mb-4 shadow-lg shadow-cyan-500/10">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Interview Studio · Voice, Code & Instant Feedback</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          <span className="text-white">Master Your Next </span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
            Dream Interview
          </span>
        </h1>

        <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Practice realistic voice, behavioral, and live coding rounds with an adaptive AI interviewer. Optionally choose from{' '}
          <span className="text-cyan-300 font-semibold">12 common languages</span> and get an instant, detailed scorecard.
        </p>

        {/* Feature Highlight Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          {[
            { label: '7 Tech & HR Roles', sub: 'Curated question banks', icon: Layers, color: 'text-cyan-400' },
            { label: '12 Languages', sub: 'Optional AI voice', icon: Globe, color: 'text-indigo-400' },
            { label: 'Live Code + Voice', sub: 'STAR & WPM tracker', icon: Mic, color: 'text-emerald-400' },
            { label: 'Smart Scorecard', sub: 'Radar chart + PDF', icon: ShieldCheck, color: 'text-purple-400' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800/90 backdrop-blur-sm text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-100 truncate">{stat.label}</div>
                  <div className="text-[10px] text-slate-500 truncate">{stat.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Setup Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Configuration Steps (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Select Role */}
          <section className="glass-surface rounded-2xl p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 text-white text-xs font-extrabold flex items-center justify-center shadow-md shadow-cyan-500/20">
                  1
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">Choose Your Target Role</h2>
                  <p className="text-xs text-slate-400">Questions adapt to the role and core stack</p>
                </div>
              </div>
              <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                {ROLE_INFO[role].title}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {(Object.keys(ROLE_INFO) as RoleType[]).map((rKey) => {
                const info = ROLE_INFO[rKey];
                const isSelected = role === rKey;
                const Icon = ROLE_ICON_MAP[info.icon] || Layers;
                return (
                  <button
                    key={rKey}
                    type="button"
                    onClick={() => setRole(rKey)}
                    className={`group relative p-4 rounded-xl border text-left transition-all duration-200 ${
                      isSelected
                        ? 'border-cyan-400/80 bg-gradient-to-br from-cyan-500/15 via-slate-900/90 to-indigo-500/10 shadow-lg shadow-cyan-500/15 text-white'
                        : 'border-slate-800/90 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 group-hover:text-cyan-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                    </div>

                    <div className="font-bold text-sm leading-snug">{info.title}</div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {info.description}
                    </p>

                    {/* Skill chips */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {info.defaultTech.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className={`text-[10px] px-1.5 py-0.5 rounded-md border ${
                            isSelected
                              ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Candidate Details & Format */}
          <section className="glass-surface rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 text-white text-xs font-extrabold flex items-center justify-center shadow-md shadow-indigo-500/20">
                2
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white">Customize Your Session</h2>
                <p className="text-xs text-slate-400">Personalize difficulty, company focus, and format</p>
              </div>
            </div>

            {/* Name & Target Company */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Your Name (Optional)</span>
                </label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Rachana"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Target Company (Optional)</span>
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Google, Amazon, Microsoft, Startup"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-all"
                />
              </div>
            </div>

            {/* Experience & Question Count */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Experience Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'fresher', label: 'Fresher', sub: '0–2 Yrs' },
                    { id: 'mid', label: 'Mid-Level', sub: '2–5 Yrs' },
                    { id: 'senior', label: 'Senior+', sub: '5+ Yrs' },
                  ].map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => setExperience(exp.id as ExperienceLevel)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        experience === exp.id
                          ? 'border-indigo-400/80 bg-indigo-500/15 text-white shadow-md shadow-indigo-500/15'
                          : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-semibold text-xs">{exp.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{exp.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Question Count
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { count: 2, label: 'Quick', sub: '2 Qs' },
                    { count: 3, label: 'Standard', sub: '3 Qs' },
                    { count: 5, label: 'Full Mock', sub: '5 Qs' },
                  ].map((q) => (
                    <button
                      key={q.count}
                      type="button"
                      onClick={() => setQuestionCount(q.count)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        questionCount === q.count
                          ? 'border-cyan-400/80 bg-cyan-500/15 text-white shadow-md shadow-cyan-500/15'
                          : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-semibold text-xs">{q.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{q.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interview Format */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Interview Format
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'voice',
                    label: 'Voice Only',
                    sub: 'Spoken Q&A with live transcript',
                    icon: Mic,
                  },
                  {
                    id: 'coding',
                    label: 'Code + Voice',
                    sub: 'Built-in editor + verbal walkthrough',
                    icon: Code2,
                  },
                  {
                    id: 'behavioral',
                    label: 'HR / STAR',
                    sub: 'Behavioral stories & live STAR pills',
                    icon: Users,
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  const isSelected = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id as InterviewMode)}
                      className={`p-3.5 rounded-xl border flex items-center gap-3 text-left transition-all ${
                        isSelected
                          ? 'border-cyan-400/80 bg-cyan-500/15 text-white shadow-md shadow-cyan-500/10'
                          : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{m.label}</div>
                        <div className="text-[10px] text-slate-500 truncate">{m.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Step 3: Optional Interviewer Language (12 Common Languages) */}
          <section className="glass-surface rounded-2xl p-5 sm:p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-600 text-white text-xs font-extrabold flex items-center justify-center shadow-md shadow-emerald-500/20">
                  3
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-bold text-white">
                      Interviewer Language
                    </h2>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      Optional
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Choose from 12 common languages for AI voice & speech recognition
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {language !== DEFAULT_LANGUAGE_CODE && (
                  <button
                    type="button"
                    onClick={() => setLanguage(DEFAULT_LANGUAGE_CODE)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-700 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowLanguagePicker((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/30 text-xs font-semibold text-cyan-300 transition-all"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>
                    {selectedLang.name} ({selectedLang.shortLabel})
                  </span>
                  {showLanguagePicker ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {showLanguagePicker && (
              <div className="mt-4 pt-4 border-t border-slate-800/80">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {INTERVIEW_LANGUAGES.map((lang) => {
                    const isSelected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setLanguage(lang.code)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                          isSelected
                            ? 'border-cyan-400/80 bg-cyan-500/15 text-white shadow-md shadow-cyan-500/15'
                            : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-900/60'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-extrabold shrink-0 border ${
                            isSelected
                              ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                              : 'bg-slate-900 text-cyan-300 border-slate-800'
                          }`}
                        >
                          {lang.shortLabel}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate flex items-center gap-1">
                            <span>{lang.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {lang.nativeName}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] text-slate-500">
                  Tip: You can also change the interviewer language anytime inside the Live Interview Room. Browser voice availability depends on your OS/browser (Chrome & Edge offer the best voices).
                </p>
              </div>
            )}
          </section>

          {/* Step 4: Resume Summary (Optional) */}
          <section className="glass-surface rounded-2xl p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Resume Summary or Key Projects</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  Optional
                </span>
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                {resumeText.length} chars
              </span>
            </div>
            <textarea
              rows={3}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your key skills, tech stack, or recent project overview (e.g., 'Built an e-commerce platform using Next.js, PostgreSQL, Redis, and AWS serving 10k MAU')..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-all resize-none leading-relaxed"
            />
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Session Summary & Launch (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="glass-surface rounded-2xl p-5 sm:p-6 shadow-2xl border border-slate-700/60 overflow-hidden relative">
            <div className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full bg-cyan-500/15 blur-2xl" />

            {/* Interviewer Mini Preview */}
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800/80 relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 shrink-0">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">
                  Alex · Principal Interviewer
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Ready to start session</span>
                </div>
              </div>
            </div>

            {/* Summary Specs */}
            <div className="py-4 space-y-3 text-xs border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Candidate</span>
                <span className="font-semibold text-white">
                  {candidateName.trim() || 'Candidate'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Target Role</span>
                <span className="font-semibold text-cyan-300">
                  {ROLE_INFO[role].title}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Level & Company</span>
                <span className="font-semibold text-slate-200 capitalize truncate max-w-[180px]">
                  {experience} · {targetCompany.trim() || 'Top Tech'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Format</span>
                <span className="font-semibold text-slate-200 capitalize">
                  {mode === 'coding' ? 'Code + Voice' : mode === 'behavioral' ? 'HR / STAR' : 'Voice Only'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Interviewer Language</span>
                <span className="font-semibold text-indigo-300 flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  {selectedLang.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Est. Duration
                </span>
                <span className="font-semibold text-slate-200">
                  ~{estimatedMinutes} mins ({questionCount} Qs)
                </span>
              </div>
            </div>

            {/* Hardware Quick Checks */}
            <div className="py-4 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Audio Pre-Flight Check
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-200">Microphone</div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {micStatus === 'idle' && 'Verify speech recognition'}
                    {micStatus === 'testing' && 'Listening... say hello'}
                    {micStatus === 'success' && 'Voice detected & ready'}
                    {micStatus === 'failed' && 'Unavailable (typing works)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={testMicrophone}
                  disabled={micTesting}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all shrink-0 ${
                    micStatus === 'success'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                  }`}
                >
                  {micTesting ? 'Listening...' : micStatus === 'success' ? '✓ Ready' : 'Test Mic'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-200">AI Voice Preview</div>
                  <div className="text-[10px] text-slate-400 truncate">
                    Hear Alex in {selectedLang.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={testSpeaker}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-all shrink-0"
                >
                  <Volume2 className={`w-3 h-3 text-cyan-400 ${speakerTesting ? 'animate-pulse' : ''}`} />
                  <span>{speakerTesting ? 'Playing' : 'Preview'}</span>
                </button>
              </div>
            </div>

            {/* Launch Button */}
            <button
              type="button"
              onClick={handleLaunch}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all flex items-center justify-center gap-2 group active:scale-[0.99]"
            >
              <span>Launch Mock Interview</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

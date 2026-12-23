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
  const [experience, setExperience] = useState<ExperienceLevel>(initialConfig?.experience || 'mid');
  const [targetCompany, setTargetCompany] = useState<string>(initialConfig?.targetCompany || 'Google');
  const [candidateName, setCandidateName] = useState<string>(initialConfig?.candidateName || '');
  const [resumeText, setResumeText] = useState<string>(initialConfig?.resumeText || '');
  const [mode, setMode] = useState<InterviewMode>(initialConfig?.mode || 'voice');
  const [questionCount, setQuestionCount] = useState<number>(initialConfig?.questionCount || 3);
  const [language, setLanguage] = useState<string>(initialConfig?.language || DEFAULT_LANGUAGE_CODE);
  const [showLanguagePicker, setShowLanguagePicker] = useState<boolean>(
    Boolean(initialConfig?.language && initialConfig.language !== DEFAULT_LANGUAGE_CODE)
  );

  const [micTesting, setMicTesting] = useState(false);
  const [micStatus, setMicStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [speakerTesting, setSpeakerTesting] = useState(false);

  const selectedLang = getLanguageByCode(language);
  const estimatedMinutes = questionCount * (mode === 'coding' ? 6 : 3);

  const testMicrophone = () => {
    if (!SpeechEngine.isSpeechRecognitionSupported()) {
      setMicStatus('failed');
      alert('Speech Recognition is not supported on this browser. We recommend Google Chrome or Microsoft Edge.');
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
      () => {
        resolved = true;
        setMicStatus('failed');
        setMicTesting(false);
      },
      () => setMicTesting(false),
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
    onStart({
      role,
      experience,
      targetCompany: targetCompany.trim() || 'Top Tech Firm',
      candidateName: candidateName.trim() || 'Candidate',
      resumeText: resumeText.trim(),
      mode,
      questionCount,
      language,
    });
  };

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Interview <span className="text-blue-600">Setup</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Configure your role, format, and optional interviewer language (12 languages).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Compact Setup Sections */}
        <div className="lg:col-span-8 space-y-4">
          {/* 1. Target Role (Compact horizontal grid) */}
          <section className="glass-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="text-sm font-bold text-slate-900">Choose Target Role</h2>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {ROLE_INFO[role].title}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {(Object.keys(ROLE_INFO) as RoleType[]).map((rKey) => {
                const info = ROLE_INFO[rKey];
                const isSelected = role === rKey;
                const Icon = ROLE_ICON_MAP[info.icon] || Layers;
                return (
                  <button
                    key={rKey}
                    type="button"
                    onClick={() => setRole(rKey)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-slate-900 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate flex items-center justify-between">
                        <span className="truncate">{info.title}</span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 ml-1" />}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {info.defaultTech.slice(0, 2).join(', ')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Session Details */}
          <section className="glass-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="text-sm font-bold text-slate-900">Customize Session</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Rachana"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                  Target Company (Optional)
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Google, Amazon, Microsoft"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Experience Level</label>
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
                      className={`p-2 rounded-lg border text-center transition-all ${
                        experience === exp.id
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="font-bold text-xs">{exp.label}</div>
                      <div className={`text-[10px] ${experience === exp.id ? 'text-blue-100' : 'text-slate-500'}`}>
                        {exp.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Question Count</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { count: 2, label: 'Quick', sub: '2 Qs' },
                    { count: 3, label: 'Standard', sub: '3 Qs' },
                    { count: 5, label: 'Full', sub: '5 Qs' },
                  ].map((q) => (
                    <button
                      key={q.count}
                      type="button"
                      onClick={() => setQuestionCount(q.count)}
                      className={`p-2 rounded-lg border text-center transition-all ${
                        questionCount === q.count
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="font-bold text-xs">{q.label}</div>
                      <div className={`text-[10px] ${questionCount === q.count ? 'text-blue-100' : 'text-slate-500'}`}>
                        {q.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Interview Format</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'voice', label: 'Voice Only', icon: Mic },
                  { id: 'coding', label: 'Code + Voice', icon: Code2 },
                  { id: 'behavioral', label: 'HR / STAR', icon: Users },
                ].map((m) => {
                  const Icon = m.icon;
                  const isSelected = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id as InterviewMode)}
                      className={`p-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-bold transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Optional 12-Language Interviewer Selector */}
          <section className="glass-surface rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-sm font-bold text-slate-900">Interviewer Language</h2>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      Optional
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">12 common languages supported</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {language !== DEFAULT_LANGUAGE_CODE && (
                  <button
                    type="button"
                    onClick={() => setLanguage(DEFAULT_LANGUAGE_CODE)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowLanguagePicker((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-bold text-blue-700"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{selectedLang.name} ({selectedLang.shortLabel})</span>
                  {showLanguagePicker ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {showLanguagePicker && (
              <div className="mt-4 pt-3 border-t border-blue-100 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {INTERVIEW_LANGUAGES.map((lang) => {
                  const isSelected = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code)}
                      className={`p-2 rounded-lg border text-left transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-extrabold shrink-0 ${
                          isSelected ? 'bg-white text-blue-700' : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {lang.shortLabel}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{lang.name}</div>
                        <div className={`text-[10px] truncate ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                          {lang.nativeName}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Optional Resume Summary */}
          <section className="glass-surface rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" />
                Resume Summary (Optional)
              </label>
              <span className="text-[11px] text-slate-400 font-mono">{resumeText.length} chars</span>
            </div>
            <textarea
              rows={2}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste key skills or recent projects to personalize questions..."
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 resize-none"
            />
          </section>
        </div>

        {/* RIGHT: Sticky Session Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="glass-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-blue-100">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-700 to-sky-500 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Alex · AI Interviewer</div>
                <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Ready to begin
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs pb-3 border-b border-blue-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Candidate</span>
                <span className="font-semibold text-slate-900">{candidateName.trim() || 'Candidate'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Role</span>
                <span className="font-semibold text-blue-700">{ROLE_INFO[role].title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Level & Company</span>
                <span className="font-semibold text-slate-800 capitalize truncate max-w-[160px]">
                  {experience} · {targetCompany.trim() || 'Top Tech'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Language</span>
                <span className="font-semibold text-blue-700">{selectedLang.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Duration
                </span>
                <span className="font-semibold text-slate-800">
                  ~{estimatedMinutes} mins ({questionCount} Qs)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-blue-50/60 border border-blue-100">
                <div className="text-xs">
                  <div className="font-semibold text-slate-800">Mic Check</div>
                  <div className="text-[10px] text-slate-500">
                    {micStatus === 'idle' && 'Test speech input'}
                    {micStatus === 'testing' && 'Listening...'}
                    {micStatus === 'success' && 'Ready!'}
                    {micStatus === 'failed' && 'Typing works'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={testMicrophone}
                  disabled={micTesting}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-blue-100 border border-blue-200 text-blue-700"
                >
                  {micTesting ? '...' : micStatus === 'success' ? '✓ OK' : 'Test'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-blue-50/60 border border-blue-100">
                <div className="text-xs">
                  <div className="font-semibold text-slate-800">Voice Preview</div>
                  <div className="text-[10px] text-slate-500">Hear {selectedLang.name}</div>
                </div>
                <button
                  type="button"
                  onClick={testSpeaker}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-blue-100 border border-blue-200 text-blue-700"
                >
                  <Volume2 className={`w-3 h-3 ${speakerTesting ? 'animate-pulse' : ''}`} />
                  {speakerTesting ? 'Playing' : 'Play'}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunch}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <span>Launch Mock Interview</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  InterviewConfig,
  InterviewQuestion,
  CandidateAnswer,
} from '@/types/interview';
import { SpeechEngine } from '@/lib/speech';
import {
  INTERVIEW_LANGUAGES,
  DEFAULT_LANGUAGE_CODE,
  getLanguageByCode,
} from '@/lib/languages';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  Code2,
  Send,
  Clock,
  FileCode,
  Bot,
  ArrowLeft,
  Globe,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  LogOut,
  Trash2,
} from 'lucide-react';

interface InterviewRoomProps {
  config: InterviewConfig;
  questions: InterviewQuestion[];
  onLanguageChange?: (langCode: string) => void;
  onFinish: (answers: CandidateAnswer[]) => void;
  onExit: () => void;
}

const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|you know|basically|actually|literally|sort of|kind of)\b/gi;

export const InterviewRoom: React.FC<InterviewRoomProps> = ({
  config,
  questions,
  onLanguageChange,
  onFinish,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersByIndex, setAnswersByIndex] = useState<Record<number, CandidateAnswer>>({});
  const [selectedLangCode, setSelectedLangCode] = useState<string>(
    config.language || DEFAULT_LANGUAGE_CODE
  );
  const [voiceMuted, setVoiceMuted] = useState(false);

  // Current question states
  const currentQ = questions[currentIndex] || questions[0];
  const [spokenText, setSpokenText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [codeContent, setCodeContent] = useState(currentQ?.starterCode || '');
  const [activeTab, setActiveTab] = useState<'answer' | 'code'>(
    config.mode === 'coding' ? 'code' : 'answer'
  );

  // Audio / Speech states
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Timer states
  const [timeSpent, setTimeSpent] = useState(0);
  const [questionElapsed, setQuestionElapsed] = useState(0);

  // Refs
  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const selectedLang = getLanguageByCode(selectedLangCode);

  useEffect(() => {
    setSpeechSupported(SpeechEngine.isSpeechRecognitionSupported());
  }, []);

  // Load saved answer (or starter code) whenever switching questions
  useEffect(() => {
    const saved = answersByIndex[currentIndex];
    if (saved) {
      setSpokenText(saved.spokenAnswer || '');
      setCodeContent(saved.submittedCode ?? currentQ?.starterCode ?? '');
      setQuestionElapsed(saved.timeSpentSeconds || 0);
    } else {
      setSpokenText('');
      setCodeContent(currentQ?.starterCode || '');
      setQuestionElapsed(0);
    }
    setInterimText('');

    if (!voiceMuted && currentQ?.question) {
      handleSpeakQuestion(currentQ.question, selectedLangCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentQ?.id]);

  // Overall + per-question timers
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
      setQuestionElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Attach camera stream if toggled on
  useEffect(() => {
    if (isCameraOn && videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [isCameraOn]);

  // Clean up media on unmount
  useEffect(() => {
    return () => {
      SpeechEngine.stopSpeaking();
      if (recognitionRef.current) {
        SpeechEngine.stopListening(recognitionRef.current);
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Webcam Handler
  const toggleCamera = async () => {
    if (isCameraOn) {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      setIsCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraOn(true);
      } catch (err) {
        console.warn('Camera permission denied or unavailable:', err);
        alert('Could not access webcam. You can continue the interview with voice only.');
      }
    }
  };

  // Text to Speech for question
  const handleSpeakQuestion = (text: string, langCode: string = selectedLangCode) => {
    if (!text) return;
    setIsAiSpeaking(true);
    SpeechEngine.speak(
      text,
      () => setIsAiSpeaking(true),
      () => setIsAiSpeaking(false),
      langCode
    );
  };

  const toggleMuteVoice = () => {
    const nextMuted = !voiceMuted;
    setVoiceMuted(nextMuted);
    if (nextMuted) {
      SpeechEngine.stopSpeaking();
      setIsAiSpeaking(false);
    }
  };

  const handleLanguageSelect = (newCode: string) => {
    setSelectedLangCode(newCode);
    onLanguageChange?.(newCode);

    // Restart recognition in new language if currently listening
    if (isListening && recognitionRef.current) {
      SpeechEngine.stopListening(recognitionRef.current);
      recognitionRef.current = null;
      setIsListening(false);
      setInterimText('');
    }
    SpeechEngine.stopSpeaking();
    setIsAiSpeaking(false);
  };

  // Speech to Text candidate input (fixed to prevent duplicate interim text!)
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        SpeechEngine.stopListening(recognitionRef.current);
        recognitionRef.current = null;
      }
      setIsListening(false);
      setInterimText('');
    } else {
      SpeechEngine.stopSpeaking();
      setIsAiSpeaking(false);

      const recog = SpeechEngine.startListening(
        (transcript, isFinal) => {
          if (isFinal) {
            setSpokenText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
            setInterimText('');
          } else {
            setInterimText(transcript);
          }
        },
        (err) => {
          console.warn('Speech error:', err);
          setIsListening(false);
          setInterimText('');
        },
        () => {
          setIsListening(false);
          setInterimText('');
        },
        selectedLangCode
      );

      if (recog) {
        recognitionRef.current = recog;
        setIsListening(true);
      }
    }
  };

  const stopActiveMediaForNavigation = () => {
    if (recognitionRef.current) {
      SpeechEngine.stopListening(recognitionRef.current);
      recognitionRef.current = null;
      setIsListening(false);
    }
    setInterimText('');
    SpeechEngine.stopSpeaking();
    setIsAiSpeaking(false);
  };

  const buildCurrentAnswerSnapshot = (): CandidateAnswer => ({
    questionId: currentQ.id,
    questionText: currentQ.question,
    spokenAnswer: (spokenText + (interimText ? ' ' + interimText : '')).trim(),
    submittedCode: config.mode === 'coding' ? codeContent : undefined,
    timeSpentSeconds: questionElapsed,
  });

  // Back to Previous Question
  const handlePreviousQuestion = () => {
    if (currentIndex === 0) return;
    stopActiveMediaForNavigation();
    const snapshot = buildCurrentAnswerSnapshot();
    setAnswersByIndex((prev) => ({ ...prev, [currentIndex]: snapshot }));
    setCurrentIndex((prev) => prev - 1);
  };

  // Next Question or Complete Interview
  const handleNext = () => {
    stopActiveMediaForNavigation();
    const snapshot = buildCurrentAnswerSnapshot();
    const updatedMap = { ...answersByIndex, [currentIndex]: snapshot };
    setAnswersByIndex(updatedMap);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const orderedAnswers = questions.map((q, idx) => {
        return (
          updatedMap[idx] || {
            questionId: q.id,
            questionText: q.question,
            spokenAnswer: '',
            submittedCode: config.mode === 'coding' ? '' : undefined,
            timeSpentSeconds: 0,
          }
        );
      });
      onFinish(orderedAnswers);
    }
  };

  // Back to Setup Screen
  const handleBackToSetup = () => {
    stopActiveMediaForNavigation();
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    onExit();
  };

  // Live Delivery & STAR Metrics
  const liveMetrics = useMemo(() => {
    const combined = `${spokenText} ${interimText}`.trim();
    const words = combined ? combined.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const fillerMatches = combined.match(FILLER_REGEX) || [];
    const wpm = questionElapsed >= 5 && wordCount > 0 ? Math.round((wordCount / questionElapsed) * 60) : 0;

    const lower = combined.toLowerCase();
    const star = {
      S: /(when i|at my|during|we were|previous|situation|context|project|team)/i.test(lower),
      T: /(goal|task|responsible|assigned|challenge|needed to|had to|objective)/i.test(lower),
      A: /(i built|i created|i designed|i led|i fixed|i wrote|i implemented|i refactored|i decided|i solved|what i did)/i.test(lower),
      R: /(as a result|outcome|achieved|improved|reduced|increased|saved|\d+%|launched|delivered|success)/i.test(lower),
    };

    return { wordCount, fillerCount: fillerMatches.length, wpm, star };
  }, [spokenText, interimText, questionElapsed]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isLastQuestion = currentIndex === questions.length - 1;
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="min-h-screen flex flex-col text-slate-100">
      {/* Top Navigation & Status Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back button + Question Context */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToSetup}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/40 text-xs font-semibold text-slate-200 hover:text-white transition-all active:scale-95"
              title="Back to Setup"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
              <span>Back</span>
            </button>

            <div className="h-7 w-px bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center font-extrabold text-white text-xs shadow-lg shadow-cyan-500/20">
                Q{currentIndex + 1}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    Question {currentIndex + 1}{' '}
                    <span className="text-slate-500 font-normal">of {questions.length}</span>
                  </span>
                  <span className="hidden md:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 text-cyan-300 border border-slate-700/80">
                    {currentQ.category}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 capitalize">
                  {config.role} · {config.experience} · {config.targetCompany}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Language Switcher (Optional 12), Timer & End */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Optional 12-Language Switcher */}
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-cyan-400 absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Interviewer language (optional)"
                value={selectedLangCode}
                onChange={(e) => handleLanguageSelect(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 focus:border-cyan-500 text-xs font-medium text-slate-200 focus:outline-none transition-colors cursor-pointer"
                title="Switch Interviewer Language (Optional)"
              >
                {INTERVIEW_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-950 text-slate-100">
                    {lang.name} ({lang.shortLabel})
                  </option>
                ))}
              </select>
            </div>

            {/* Session Timer */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono text-cyan-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(timeSpent)}</span>
            </div>

            {/* Exit Button */}
            <button
              type="button"
              onClick={handleBackToSetup}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>End</span>
            </button>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="h-1 w-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Interviewer Persona & Question Card */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* AI Avatar Tile */}
          <div className="glass-surface relative overflow-hidden rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-2xl">
            <div className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full bg-cyan-500/10 blur-3xl" />

            {/* Top control icons inside avatar card */}
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMuteVoice}
                title={voiceMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
                className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/70 text-slate-300 transition-colors"
              >
                {voiceMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </button>
            </div>

            <div className="absolute top-3.5 left-3.5">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-[10px] font-semibold text-indigo-300">
                <Globe className="w-3 h-3" />
                {selectedLang.shortLabel} · {selectedLang.name}
              </span>
            </div>

            {/* AI Avatar Visualizer */}
            <div className="relative mt-6 mb-4">
              <div
                className={`w-28 h-28 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-2xl transition-all duration-300 ${
                  isAiSpeaking
                    ? 'scale-105 shadow-cyan-500/50 ring-4 ring-cyan-400/40'
                    : isListening
                    ? 'ring-4 ring-emerald-400/35 shadow-emerald-500/25'
                    : 'shadow-indigo-500/20'
                }`}
              >
                <Bot className="w-14 h-14 text-white" />
              </div>

              {isAiSpeaking && (
                <div className="absolute -inset-2 rounded-full border-2 border-cyan-400/60 animate-ping pointer-events-none" />
              )}
            </div>

            {/* Animated Equalizer Bars */}
            <div className="h-7 flex items-center justify-center gap-1 mb-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-300 ${
                    isAiSpeaking
                      ? 'h-6 bg-gradient-to-t from-cyan-500 to-indigo-400 eq-bar'
                      : isListening
                      ? 'h-6 bg-gradient-to-t from-emerald-500 to-teal-300 eq-bar'
                      : 'h-1.5 bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <h3 className="font-bold text-base text-white">Alex · Principal Interviewer</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Interviewing for{' '}
              <span className="text-cyan-400 font-semibold">{config.targetCompany}</span>
            </p>

            {/* Status & Repeat Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {isAiSpeaking ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
                  <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                  Speaking question...
                </span>
              ) : isListening ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Listening ({selectedLang.shortLabel})...
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-medium">
                  Waiting for your answer
                </span>
              )}

              <button
                type="button"
                onClick={() => handleSpeakQuestion(currentQ.question, selectedLangCode)}
                title="Repeat question aloud"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
              >
                <Volume2 className="w-3 h-3 text-cyan-400" />
                <span>Repeat</span>
              </button>
            </div>
          </div>

          {/* Current Question Text Card */}
          <div className="glass-surface rounded-2xl p-5 flex-1 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Question Prompt
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    currentQ.difficulty === 'Easy'
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : currentQ.difficulty === 'Medium'
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                  }`}
                >
                  {currentQ.difficulty}
                </span>
              </div>
              <p className="text-base sm:text-[17px] text-white font-medium leading-relaxed">
                &ldquo;{currentQ.question}&rdquo;
              </p>
            </div>

            {/* Expected evaluation criteria */}
            <div className="mt-5 pt-4 border-t border-slate-800/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Key Evaluation Criteria
              </span>
              <ul className="space-y-1.5">
                {currentQ.expectedKeyPoints.slice(0, 3).map((kp, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0" />
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Candidate Live Workspace */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Top Tabs & Webcam Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('answer')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'answer'
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 text-cyan-300'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Verbal Answer</span>
              </button>

              {config.mode === 'coding' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    activeTab === 'code'
                      ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Code Workspace</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleCamera}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isCameraOn
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:text-white hover:border-slate-700'
              }`}
            >
              {isCameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
              <span>{isCameraOn ? 'Camera ON' : 'Camera OFF'}</span>
            </button>
          </div>

          {/* Video Preview Picture-in-Picture (If enabled) */}
          {isCameraOn && (
            <div className="relative h-48 rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-xl">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-sm text-[10px] font-semibold text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Candidate Feed
              </div>
              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur-sm text-[10px] text-slate-300 border border-slate-800">
                Eye Contact Tip: Look near the webcam lens when delivering your key takeaway
              </div>
            </div>
          )}

          {/* Active Workspace: Verbal Answer vs Code Editor */}
          {activeTab === 'answer' ? (
            <div className="glass-surface flex-1 min-h-[340px] rounded-2xl p-5 flex flex-col justify-between shadow-xl gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-200">Live Voice Transcript</span>
                  {isListening && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Listening in {selectedLang.name}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSpokenText('');
                    setInterimText('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-300 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              </div>

              {/* Editable Transcript Textarea */}
              <textarea
                value={spokenText}
                onChange={(e) => setSpokenText(e.target.value)}
                placeholder={
                  isListening
                    ? `Listening in ${selectedLang.name}... Speak clearly and your words will appear here.`
                    : `Click "Speak Answer" below to talk in ${selectedLang.name}, or type your answer directly here...`
                }
                className="flex-1 w-full min-h-[200px] p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500/30 transition-all resize-none leading-relaxed"
              />

              {/* Interim Live Speech Preview */}
              {interimText && (
                <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 italic">
                  <span className="font-semibold not-italic text-emerald-400 mr-1.5">Hearing:</span>
                  {interimText}
                </div>
              )}

              {/* Live STAR Tracker & Delivery Stats Strip */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-500 font-semibold mr-1">STAR:</span>
                  {[
                    { key: 'S', label: 'Situation', active: liveMetrics.star.S },
                    { key: 'T', label: 'Task', active: liveMetrics.star.T },
                    { key: 'A', label: 'Action', active: liveMetrics.star.A },
                    { key: 'R', label: 'Result', active: liveMetrics.star.R },
                  ].map((pill) => (
                    <span
                      key={pill.key}
                      title={pill.label}
                      className={`px-2 py-0.5 rounded-md font-bold border transition-all ${
                        pill.active
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      {pill.key} · {pill.label}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-slate-400 font-medium">
                  <span>
                    <strong className="text-slate-200">{liveMetrics.wordCount}</strong> words
                  </span>
                  <span>
                    <strong className="text-cyan-300">
                      {liveMetrics.wpm > 0 ? `${liveMetrics.wpm}` : '--'}
                    </strong>{' '}
                    WPM
                  </span>
                  <span>
                    <strong
                      className={
                        liveMetrics.fillerCount > 3 ? 'text-amber-400' : 'text-slate-200'
                      }
                    >
                      {liveMetrics.fillerCount}
                    </strong>{' '}
                    fillers
                  </span>
                </div>
              </div>

              {!speechSupported && (
                <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 p-2.5 rounded-xl">
                  Speech recognition is not supported in this browser. Please type your answer above or use Google Chrome / Edge.
                </div>
              )}
            </div>
          ) : (
            <div className="glass-surface flex-1 min-h-[340px] rounded-2xl p-4 flex flex-col justify-between shadow-xl gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                  Code Solution (TypeScript / JavaScript)
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/25 text-indigo-300">
                  Live Editor
                </span>
              </div>
              <textarea
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                placeholder="// Write your code solution here..."
                className="flex-1 w-full min-h-[260px] p-4 rounded-xl bg-slate-950 font-mono text-xs text-emerald-300 placeholder-slate-600 border border-slate-800 focus:outline-none focus:border-indigo-500 transition-colors resize-none leading-relaxed"
                spellCheck={false}
              />
            </div>
          )}

          {/* Bottom Action Controls Bar */}
          <div className="glass-surface rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Previous Question Button */}
              <button
                type="button"
                onClick={handlePreviousQuestion}
                disabled={currentIndex === 0}
                className={`flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  currentIndex === 0
                    ? 'border-slate-800/60 bg-slate-950/40 text-slate-600 cursor-not-allowed'
                    : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white active:scale-95'
                }`}
                title="Previous Question"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {/* Microphone Toggle Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  isListening
                    ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/30 animate-pulse'
                    : 'bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Stop Mic</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-cyan-400" />
                    <span>Speak Answer</span>
                  </>
                )}
              </button>
            </div>

            {/* Next / Submit Button */}
            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>
                {isLastQuestion
                  ? 'Finish & View Scorecard'
                  : 'Submit & Next Question'}
              </span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

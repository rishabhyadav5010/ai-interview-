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

  const currentQ = questions[currentIndex] || questions[0];
  const [spokenText, setSpokenText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [codeContent, setCodeContent] = useState(currentQ?.starterCode || '');
  const [activeTab, setActiveTab] = useState<'answer' | 'code'>(
    config.mode === 'coding' ? 'code' : 'answer'
  );

  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const [timeSpent, setTimeSpent] = useState(0);
  const [questionElapsed, setQuestionElapsed] = useState(0);

  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const selectedLang = getLanguageByCode(selectedLangCode);

  useEffect(() => {
    setSpeechSupported(SpeechEngine.isSpeechRecognitionSupported());
  }, []);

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

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
      setQuestionElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isCameraOn && videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [isCameraOn]);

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
        if (videoRef.current) videoRef.current.srcObject = stream;
        setIsCameraOn(true);
      } catch {
        alert('Could not access webcam. You can continue the interview with voice only.');
      }
    }
  };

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
    if (isListening && recognitionRef.current) {
      SpeechEngine.stopListening(recognitionRef.current);
      recognitionRef.current = null;
      setIsListening(false);
      setInterimText('');
    }
    SpeechEngine.stopSpeaking();
    setIsAiSpeaking(false);
  };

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
        () => {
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

  const handlePreviousQuestion = () => {
    if (currentIndex === 0) return;
    stopActiveMediaForNavigation();
    const snapshot = buildCurrentAnswerSnapshot();
    setAnswersByIndex((prev) => ({ ...prev, [currentIndex]: snapshot }));
    setCurrentIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    stopActiveMediaForNavigation();
    const snapshot = buildCurrentAnswerSnapshot();
    const updatedMap = { ...answersByIndex, [currentIndex]: snapshot };
    setAnswersByIndex(updatedMap);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const orderedAnswers = questions.map((q, idx) =>
        updatedMap[idx] || {
          questionId: q.id,
          questionText: q.question,
          spokenAnswer: '',
          submittedCode: config.mode === 'coding' ? '' : undefined,
          timeSpentSeconds: 0,
        }
      );
      onFinish(orderedAnswers);
    }
  };

  const handleBackToSetup = () => {
    stopActiveMediaForNavigation();
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    onExit();
  };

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
    <div className="min-h-screen flex flex-col bg-[#f4f8ff] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToSetup}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-xs">
                Q{currentIndex + 1}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>Question {currentIndex + 1} of {questions.length}</span>
                  <span className="hidden md:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {currentQ.category}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 capitalize">
                  {config.role} · {config.experience} · {config.targetCompany}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-blue-600 absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Interviewer language (optional)"
                value={selectedLangCode}
                onChange={(e) => handleLanguageSelect(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-white border border-blue-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
              >
                {INTERVIEW_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.shortLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-mono text-blue-700 font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(timeSpent)}</span>
            </div>

            <button
              type="button"
              onClick={handleBackToSetup}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>End</span>
            </button>
          </div>
        </div>

        <div className="h-1 w-full bg-blue-100">
          <div
            className="h-full bg-blue-600 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interviewer & Question */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="glass-surface relative rounded-2xl p-5 flex flex-col items-center text-center">
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700">
              <Globe className="w-3 h-3" /> {selectedLang.shortLabel}
            </span>

            <button
              type="button"
              onClick={toggleMuteVoice}
              title={voiceMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-600"
            >
              {voiceMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-blue-600" />}
            </button>

            <div className="relative mt-4 mb-3">
              <div
                className={`w-22 h-22 rounded-full bg-gradient-to-tr from-blue-700 to-sky-500 flex items-center justify-center shadow-lg transition-all ${
                  isAiSpeaking ? 'scale-105 ring-4 ring-blue-300' : isListening ? 'ring-4 ring-emerald-300' : ''
                }`}
              >
                <Bot className="w-11 h-11 text-white" />
              </div>
            </div>

            <div className="h-6 flex items-center justify-center gap-1 mb-1">
              {Array.from({ length: 7 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-all ${
                    isAiSpeaking
                      ? 'h-5 bg-blue-600 eq-bar'
                      : isListening
                      ? 'h-5 bg-emerald-500 eq-bar'
                      : 'h-1.5 bg-slate-300'
                  }`}
                />
              ))}
            </div>

            <h3 className="font-bold text-sm text-slate-900">Alex · Principal Interviewer</h3>
            <p className="text-xs text-slate-500">{config.targetCompany}</p>

            <div className="mt-3 flex items-center gap-2">
              {isAiSpeaking ? (
                <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold">
                  Speaking...
                </span>
              ) : isListening ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                  Listening ({selectedLang.shortLabel})...
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                  Waiting for your answer
                </span>
              )}

              <button
                type="button"
                onClick={() => handleSpeakQuestion(currentQ.question, selectedLangCode)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold"
              >
                <Volume2 className="w-3 h-3" /> Repeat
              </button>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-5 flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Question
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  currentQ.difficulty === 'Easy'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : currentQ.difficulty === 'Medium'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {currentQ.difficulty}
              </span>
            </div>

            <p className="text-base font-semibold text-slate-900 leading-relaxed">
              &ldquo;{currentQ.question}&rdquo;
            </p>

            <div className="pt-3 border-t border-blue-100 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Key Points to Cover
              </span>
              {currentQ.expectedKeyPoints.slice(0, 3).map((kp, idx) => (
                <div key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
                  <span>{kp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Answer & Code */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-blue-100">
              <button
                type="button"
                onClick={() => setActiveTab('answer')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  activeTab === 'answer' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-blue-50'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Verbal Answer
              </button>

              {config.mode === 'coding' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    activeTab === 'code' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-blue-50'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  Code Editor
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleCamera}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 ${
                isCameraOn
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
              }`}
            >
              {isCameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
              <span>{isCameraOn ? 'Camera ON' : 'Camera OFF'}</span>
            </button>
          </div>

          {isCameraOn && (
            <div className="relative h-44 rounded-2xl overflow-hidden border border-blue-200 bg-slate-900">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-emerald-700">
                Live Camera
              </div>
            </div>
          )}

          {activeTab === 'answer' ? (
            <div className="glass-surface flex-1 min-h-[310px] rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Live Transcript {isListening && <span className="text-emerald-600 ml-1">• Listening</span>}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSpokenText('');
                    setInterimText('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              </div>

              <textarea
                value={spokenText}
                onChange={(e) => setSpokenText(e.target.value)}
                placeholder={`Click "Speak Answer" to answer in ${selectedLang.name}, or type here...`}
                className="flex-1 w-full min-h-[180px] p-3.5 rounded-xl bg-slate-50 border border-blue-100 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white resize-none leading-relaxed"
              />

              {interimText && (
                <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 italic">
                  <strong className="not-italic mr-1">Hearing:</strong>{interimText}
                </div>
              )}

              <div className="pt-2.5 border-t border-blue-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="font-bold text-slate-500 mr-1">STAR:</span>
                  {[
                    { k: 'S', label: 'Situation', on: liveMetrics.star.S },
                    { k: 'T', label: 'Task', on: liveMetrics.star.T },
                    { k: 'A', label: 'Action', on: liveMetrics.star.A },
                    { k: 'R', label: 'Result', on: liveMetrics.star.R },
                  ].map((p) => (
                    <span
                      key={p.k}
                      className={`px-2 py-0.5 rounded font-bold border ${
                        p.on
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                    >
                      {p.k} · {p.label}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-slate-500 font-medium">
                  <span><strong className="text-slate-800">{liveMetrics.wordCount}</strong> words</span>
                  <span><strong className="text-blue-700">{liveMetrics.wpm > 0 ? liveMetrics.wpm : '--'}</strong> WPM</span>
                  <span><strong className={liveMetrics.fillerCount > 3 ? 'text-amber-600' : 'text-slate-800'}>{liveMetrics.fillerCount}</strong> fillers</span>
                </div>
              </div>

              {!speechSupported && (
                <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-lg">
                  Speech recognition is not supported in this browser. Please type above or use Chrome / Edge.
                </div>
              )}
            </div>
          ) : (
            <div className="glass-surface flex-1 min-h-[310px] rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-blue-600" />
                  Code Solution (TypeScript / JS)
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  Live Editor
                </span>
              </div>
              <textarea
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                placeholder="// Write your code solution here..."
                className="flex-1 w-full min-h-[240px] p-4 rounded-xl bg-slate-900 font-mono text-xs text-sky-200 border border-slate-700 focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
                spellCheck={false}
              />
            </div>
          )}

          <div className="glass-surface rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handlePreviousQuestion}
                disabled={currentIndex === 0}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border ${
                  currentIndex === 0
                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'border-blue-200 bg-white hover:bg-blue-50 text-blue-700'
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                type="button"
                onClick={toggleListening}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg font-bold text-xs transition-all ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : 'bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" /> Stop Mic
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" /> Speak Answer
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>{isLastQuestion ? 'Finish & View Scorecard' : 'Submit & Next'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

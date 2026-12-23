'use client';

import React, { useEffect, useState } from 'react';
import { InterviewConfig, InterviewScorecard } from '@/types/interview';
import { getLanguageByCode } from '@/lib/languages';
import confetti from 'canvas-confetti';
import {
  Trophy,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Printer,
  Sparkles,
  ChevronDown,
  ChevronUp,
  BookOpen,
  MessageSquare,
  Code2,
  ArrowLeft,
  CalendarDays,
  Globe,
  Building2,
  History,
} from 'lucide-react';

interface ScorecardProps {
  scorecard: InterviewScorecard;
  config: InterviewConfig;
  onRetake: () => void;
  onBack?: () => void;
  onOpenSchedule?: () => void;
  onOpenHistory?: () => void;
}

const RadarChartSVG: React.FC<{ metrics: { label: string; value: number }[] }> = ({ metrics }) => {
  const size = 250;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 80;
  const levels = 4;
  const count = metrics.length;

  const getPoint = (index: number, valuePct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, valuePct)) / 100) * maxRadius;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const polygonPoints = (pct: number) =>
    metrics.map((_, i) => {
      const p = getPoint(i, pct);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const dataPoints = metrics.map((m, i) => getPoint(i, m.value));
  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[260px] h-auto mx-auto">
      {Array.from({ length: levels }).map((_, lvl) => (
        <polygon
          key={lvl}
          points={polygonPoints(((lvl + 1) / levels) * 100)}
          fill="none"
          stroke="#dbeafe"
          strokeWidth="1"
        />
      ))}
      {metrics.map((_, i) => {
        const end = getPoint(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#dbeafe" strokeWidth="1" />;
      })}
      <polygon points={dataPolygon} fill="rgba(37, 99, 235, 0.2)" stroke="#2563eb" strokeWidth="2" />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
      ))}
      {metrics.map((m, i) => {
        const labelPos = getPoint(i, 130);
        return (
          <g key={m.label}>
            <text x={labelPos.x} y={labelPos.y - 3} textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
              {m.label}
            </text>
            <text x={labelPos.x} y={labelPos.y + 9} textAnchor="middle" fill="#2563eb" fontSize="9.5" fontWeight="700">
              {m.value}%
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const Scorecard: React.FC<ScorecardProps> = ({
  scorecard,
  config,
  onRetake,
  onBack,
  onOpenSchedule,
  onOpenHistory,
}) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const selectedLang = getLanguageByCode(config.language);

  useEffect(() => {
    try {
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.55 } });
    } catch {
      // ignore
    }
  }, []);

  const getVerdictColor = (verdict: InterviewScorecard['verdict']) => {
    switch (verdict) {
      case 'STRONG HIRE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'HIRE':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'LEANING HIRE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (scorecard.overallScore / 100) * circumference;

  const radarMetrics = [
    { label: 'Technical', value: scorecard.technicalScore },
    { label: 'Clarity', value: scorecard.communicationScore },
    { label: 'Problem', value: scorecard.problemSolvingScore },
    { label: 'Confidence', value: scorecard.confidenceScore },
    { label: 'Overall', value: scorecard.overallScore },
  ];

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-5">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
          <Trophy className="w-3.5 h-3.5" />
          Evaluation Complete
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Interview Performance Scorecard
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-blue-100 font-semibold text-slate-800">
            {config.candidateName}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-blue-100 capitalize">
            {config.role} ({config.experience})
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-blue-100">
            <Building2 className="w-3 h-3 text-blue-600" /> {config.targetCompany}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-medium">
            <Globe className="w-3 h-3" /> {selectedLang.name}
          </span>
        </div>
      </div>

      <div className="glass-surface rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-5 border-b border-blue-100">
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={radius} fill="none" stroke="#dbeafe" strokeWidth="10" />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-slate-900 leading-none">{scorecard.overallScore}</span>
                <span className="text-[10px] font-bold text-blue-600 mt-0.5">/ 100</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className={`inline-block px-3 py-0.5 rounded-full border text-xs font-bold uppercase ${getVerdictColor(scorecard.verdict)}`}>
                {scorecard.verdict}
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {scorecard.overallScore >= 75 ? 'Great Job — Keep Going!' : 'Solid Effort — Keep Practicing!'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{scorecard.summary}</p>

              <div className="no-print pt-2 flex flex-wrap justify-center sm:justify-start gap-2">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                )}
                {onOpenHistory && (
                  <button
                    type="button"
                    onClick={onOpenHistory}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    <History className="w-3.5 h-3.5 text-blue-600" /> Progress
                  </button>
                )}
                {onOpenSchedule && (
                  <button
                    type="button"
                    onClick={onOpenSchedule}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    <CalendarDays className="w-3.5 h-3.5 text-blue-600" /> Schedule
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  type="button"
                  onClick={onRetake}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-blue-50/50 border border-blue-100 rounded-xl p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center">
              Competency Radar
            </div>
            <RadarChartSVG metrics={radarMetrics} />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Technical', score: scorecard.technicalScore, color: 'bg-blue-600' },
            { label: 'Clarity', score: scorecard.communicationScore, color: 'bg-sky-500' },
            { label: 'Problem-Solving', score: scorecard.problemSolvingScore, color: 'bg-emerald-500' },
            { label: 'Confidence', score: scorecard.confidenceScore, color: 'bg-indigo-600' },
          ].map((m) => (
            <div key={m.label} className="p-3 rounded-xl bg-blue-50/50 border border-blue-100">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 font-medium">{m.label}</span>
                <span className="font-bold text-slate-900">{m.score}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-sm mb-2">
            <CheckCircle2 className="w-4 h-4" /> Strengths
          </div>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {scorecard.strengths.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-center gap-1.5 text-amber-700 font-bold text-sm mb-2">
            <AlertTriangle className="w-4 h-4" /> Areas to Improve
          </div>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {scorecard.areasToImprove.map((imp, i) => (
              <li key={i}>• {imp}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="glass-surface rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-blue-600" />
          Question-by-Question Feedback
        </h3>

        <div className="space-y-2.5">
          {scorecard.questionsEvaluation.map((qEval, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div key={idx} className="rounded-xl border border-blue-100 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="w-full p-3.5 flex items-center justify-between text-left hover:bg-blue-50/50"
                >
                  <div className="flex items-center gap-2.5 pr-2 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1">
                      {qEval.questionText}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {qEval.score}/100
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 border-t border-blue-100 space-y-3 text-xs bg-slate-50/60">
                    <div>
                      <span className="font-semibold text-slate-600 flex items-center gap-1 mb-1">
                        <MessageSquare className="w-3.5 h-3.5" /> Your Answer:
                      </span>
                      <p className="p-3 rounded-lg bg-white border border-slate-200 text-slate-700 italic">
                        &ldquo;{qEval.candidateAnswer}&rdquo;
                      </p>
                    </div>
                    {qEval.submittedCode && (
                      <div>
                        <span className="font-semibold text-slate-600 flex items-center gap-1 mb-1">
                          <Code2 className="w-3.5 h-3.5 text-blue-600" /> Code Submitted:
                        </span>
                        <pre className="p-3 rounded-lg bg-slate-900 text-sky-200 font-mono text-[11px] overflow-x-auto">
                          {qEval.submittedCode}
                        </pre>
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-slate-600 block mb-1">AI Critique:</span>
                      <p className="text-slate-700">{qEval.critique}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                      <span className="text-blue-700 font-bold flex items-center gap-1 mb-1">
                        <Sparkles className="w-3.5 h-3.5" /> Ideal Benchmark Answer:
                      </span>
                      <p className="text-slate-800">{qEval.idealAnswer}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

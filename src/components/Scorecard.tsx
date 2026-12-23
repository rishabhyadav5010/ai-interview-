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
  Globe,
  Building2,
} from 'lucide-react';

interface ScorecardProps {
  scorecard: InterviewScorecard;
  config: InterviewConfig;
  onRetake: () => void;
  onBack?: () => void;
}

const RadarChartSVG: React.FC<{
  metrics: { label: string; value: number }[];
}> = ({ metrics }) => {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 86;
  const levels = 4;
  const count = metrics.length;

  const getPoint = (index: number, valuePct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, valuePct)) / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = (pct: number) =>
    metrics.map((_, i) => {
      const p = getPoint(i, pct);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const dataPoints = metrics.map((m, i) => getPoint(i, m.value));
  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[280px] h-auto mx-auto">
      <defs>
        <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(6, 182, 212, 0.35)" />
          <stop offset="100%" stopColor="rgba(99, 102, 241, 0.35)" />
        </linearGradient>
      </defs>

      {/* Concentric web polygons */}
      {Array.from({ length: levels }).map((_, lvl) => {
        const pct = ((lvl + 1) / levels) * 100;
        return (
          <polygon
            key={lvl}
            points={polygonPoints(pct)}
            fill="none"
            stroke="rgba(148, 163, 184, 0.18)"
            strokeWidth="1"
          />
        );
      })}

      {/* Axis spokes */}
      {metrics.map((_, i) => {
        const end = getPoint(i, 100);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            stroke="rgba(148, 163, 184, 0.18)"
            strokeWidth="1"
          />
        );
      })}

      {/* Data polygon */}
      <polygon
        points={dataPolygon}
        fill="url(#radarFill)"
        stroke="#22d3ee"
        strokeWidth="2"
      />

      {/* Data nodes */}
      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="4"
          fill="#22d3ee"
          stroke="#020617"
          strokeWidth="1.5"
        />
      ))}

      {/* Axis labels */}
      {metrics.map((m, i) => {
        const labelPos = getPoint(i, 128);
        return (
          <g key={m.label}>
            <text
              x={labelPos.x}
              y={labelPos.y - 4}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="10"
              fontWeight="600"
            >
              {m.label}
            </text>
            <text
              x={labelPos.x}
              y={labelPos.y + 9}
              textAnchor="middle"
              fill="#22d3ee"
              fontSize="9.5"
              fontWeight="700"
            >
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
}) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const selectedLang = getLanguageByCode(config.language);

  useEffect(() => {
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.55 },
      });
    } catch {
      // Ignore if confetti fails
    }
  }, []);

  const getVerdictColor = (verdict: InterviewScorecard['verdict']) => {
    switch (verdict) {
      case 'STRONG HIRE':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
      case 'HIRE':
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
      case 'LEANING HIRE':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
      default:
        return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
    }
  };

  // SVG Ring math
  const radius = 50;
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
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
          <Trophy className="w-3.5 h-3.5" />
          <span>Evaluation Complete</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Interview Performance Scorecard
        </h1>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
          <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-200 font-semibold">
            {config.candidateName}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 capitalize">
            {config.role} ({config.experience})
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800">
            <Building2 className="w-3 h-3 text-cyan-400" />
            {config.targetCompany}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
            <Globe className="w-3 h-3" />
            {selectedLang.name}
          </span>
        </div>
      </div>

      {/* Main Score Ring + Radar Chart Card */}
      <div className="glass-surface rounded-3xl p-6 sm:p-8 shadow-2xl mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-6 border-b border-slate-800/80">
          {/* Score Ring & Verdict (7 cols) */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="scoreRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="rgba(30, 41, 59, 0.9)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="url(#scoreRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white leading-none">
                  {scorecard.overallScore}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 mt-1">
                  / 100
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span
                className={`inline-block px-3 py-1 rounded-full border text-xs font-extrabold tracking-wide uppercase ${getVerdictColor(
                  scorecard.verdict
                )}`}
              >
                {scorecard.verdict}
              </span>
              <h2 className="text-xl font-bold text-white">
                {scorecard.overallScore >= 75
                  ? 'Outstanding Performance!'
                  : 'Solid Foundation — Keep Leveling Up!'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-lg">
                {scorecard.summary}
              </p>

              {/* Action Buttons */}
              <div className="no-print pt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition-all active:scale-95"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Back to Setup</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-400" />
                  <span>Print / PDF</span>
                </button>

                <button
                  type="button"
                  onClick={onRetake}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 transition-all active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Interview</span>
                </button>
              </div>
            </div>
          </div>

          {/* 5-Axis Radar Chart (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950/60 border border-slate-800/90 rounded-2xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-1">
              Competency Radar
            </div>
            <RadarChartSVG metrics={radarMetrics} />
          </div>
        </div>

        {/* 4 Dimension Metrics Progress Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          {[
            { label: 'Technical Depth', score: scorecard.technicalScore, color: 'from-cyan-400 to-blue-500' },
            { label: 'Communication Clarity', score: scorecard.communicationScore, color: 'from-indigo-400 to-violet-500' },
            { label: 'Problem-Solving', score: scorecard.problemSolvingScore, color: 'from-emerald-400 to-teal-500' },
            { label: 'Confidence & Delivery', score: scorecard.confidenceScore, color: 'from-purple-400 to-pink-500' },
          ].map((metric, i) => (
            <div key={i} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400 font-medium">{metric.label}</span>
                <span className="font-extrabold text-white">{metric.score}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${metric.color} transition-all duration-1000`}
                  style={{ width: `${metric.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Weaknesses Split Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-3">
            <CheckCircle2 className="w-4 h-4" />
            <span>Key Strengths Observed</span>
          </div>
          <ul className="space-y-2.5">
            {scorecard.strengths.map((str, i) => (
              <li key={i} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2.5">
                <span className="text-emerald-400 font-bold mt-0.5">•</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-3">
            <AlertTriangle className="w-4 h-4" />
            <span>Target Areas for Improvement</span>
          </div>
          <ul className="space-y-2.5">
            {scorecard.areasToImprove.map((imp, i) => (
              <li key={i} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2.5">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Question-by-Question Deep Dive */}
      <div className="glass-surface rounded-2xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <span>Question-by-Question Detailed Feedback</span>
        </h3>

        <div className="space-y-3">
          {scorecard.questionsEvaluation.map((qEval, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/60 transition-colors"
                >
                  <div className="flex items-center gap-3 pr-2">
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-1">
                      {qEval.questionText}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                      {qEval.score}/100
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 sm:p-5 border-t border-slate-800/80 space-y-4 text-xs bg-slate-900/25">
                    <div>
                      <span className="text-slate-400 font-semibold block mb-1.5 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                        Your Spoken Answer:
                      </span>
                      <p className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 italic leading-relaxed">
                        &ldquo;{qEval.candidateAnswer}&rdquo;
                      </p>
                    </div>

                    {qEval.submittedCode && (
                      <div>
                        <span className="text-slate-400 font-semibold block mb-1.5 flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                          Your Code Submission:
                        </span>
                        <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-emerald-300 overflow-x-auto text-[11px]">
                          {qEval.submittedCode}
                        </pre>
                      </div>
                    )}

                    <div>
                      <span className="text-slate-400 font-semibold block mb-1">
                        AI Interviewer Critique:
                      </span>
                      <p className="text-slate-300 leading-relaxed">{qEval.critique}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-cyan-950/25 border border-cyan-500/25">
                      <span className="text-cyan-300 font-bold block mb-1.5 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Ideal Model Answer (Benchmark):
                      </span>
                      <p className="text-slate-200 leading-relaxed">{qEval.idealAnswer}</p>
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

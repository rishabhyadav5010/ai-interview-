'use client';

import React, { useMemo } from 'react';
import { InterviewHistoryEntry } from '@/types/interview';
import { ROLE_INFO } from '@/lib/interviewData';
import { getLanguageByCode } from '@/lib/languages';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Flame,
  Globe,
  History,
  Play,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';

interface HistoryPageProps {
  history: InterviewHistoryEntry[];
  streak: number;
  onViewEntry: (entry: InterviewHistoryEntry) => void;
  onClearHistory: () => void;
  onStartNew: () => void;
  onBack: () => void;
}

const ScoreTrendSVG: React.FC<{ scores: number[] }> = ({ scores }) => {
  const width = 620;
  const height = 165;
  const padX = 36;
  const padY = 22;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const points = scores.map((score, i) => {
    const x = scores.length === 1 ? width / 2 : padX + (i / (scores.length - 1)) * chartW;
    const y = padY + (1 - Math.max(0, Math.min(100, score)) / 100) * chartH;
    return { x, y, score, idx: i + 1 };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : '';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      <defs>
        <linearGradient id="studyTrendArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(37, 99, 235, 0.24)" />
          <stop offset="100%" stopColor="rgba(37, 99, 235, 0.0)" />
        </linearGradient>
      </defs>

      {[0, 25, 50, 75, 100].map((val) => {
        const y = padY + (1 - val / 100) * chartH;
        return (
          <g key={val}>
            <line
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#dbeafe"
              strokeDasharray="4 4"
            />
            <text x={padX - 8} y={y + 3} textAnchor="end" fill="#64748b" fontSize="10">
              {val}
            </text>
          </g>
        );
      })}

      {areaPath && <path d={areaPath} fill="url(#studyTrendArea)" />}
      {points.length > 1 && (
        <path
          d={linePath}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {points.map((p) => (
        <g key={p.idx}>
          <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
          <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#1e3a8a" fontSize="10" fontWeight="700">
            {p.score}%
          </text>
          <text x={p.x} y={height - 6} textAnchor="middle" fill="#64748b" fontSize="9.5">
            #{p.idx}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const HistoryPage: React.FC<HistoryPageProps> = ({
  history,
  streak,
  onViewEntry,
  onClearHistory,
  onStartNew,
  onBack,
}) => {
  const stats = useMemo(() => {
    if (history.length === 0) return { avg: 0, best: 0, latest: 0, scores: [] as number[] };
    const chronological = [...history].reverse();
    const scores = chronological.map((h) => h.scorecard.overallScore);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const best = Math.max(...scores);
    const latest = history[0].scorecard.overallScore;
    return { avg, best, latest, scores };
  }, [history]);

  const verdictBadge = (verdict: string) => {
    if (verdict === 'STRONG HIRE') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (verdict === 'HIRE') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (verdict === 'LEANING HIRE') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-5">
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
            Progress & <span className="text-blue-600">History</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Track your mock interview scores and reopen past scorecards anytime.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>New Mock</span>
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto">
            <History className="w-7 h-7 text-blue-600" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">No Completed Interviews Yet</h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Finish your first mock interview and your scorecard and trend chart will appear here automatically.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start First Mock</span>
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total Sessions', value: `${history.length}`, icon: History, style: 'bg-blue-50 text-blue-600' },
              { label: 'Average Score', value: `${stats.avg}%`, icon: TrendingUp, style: 'bg-sky-50 text-sky-600' },
              { label: 'Best Score', value: `${stats.best}%`, icon: Trophy, style: 'bg-emerald-50 text-emerald-600' },
              { label: 'Current Streak', value: `${streak}d`, icon: Flame, style: 'bg-amber-50 text-amber-600' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="glass-surface rounded-xl p-3.5 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.style}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xl font-black text-slate-900 leading-none">{item.value}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="glass-surface rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-blue-600" />
                Score Improvement Trend
              </span>
              <span className="text-xs text-slate-500">
                Latest: <strong className="text-blue-700">{stats.latest}%</strong>
              </span>
            </div>
            <ScoreTrendSVG scores={stats.scores} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {history.map((entry) => {
              const lang = getLanguageByCode(entry.config.language);
              const dateLabel = new Date(entry.completedAt).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onViewEntry(entry)}
                  className="glass-surface hover:border-blue-400 rounded-xl p-4 text-left transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex flex-col items-center justify-center shrink-0">
                      <span className="text-base font-black text-blue-700 leading-none">
                        {entry.scorecard.overallScore}
                      </span>
                      <span className="text-[9px] font-bold text-slate-500">/100</span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {ROLE_INFO[entry.config.role]?.title || entry.config.role}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${verdictBadge(entry.scorecard.verdict)}`}>
                          {entry.scorecard.verdict}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                        <span>{dateLabel}</span>
                        <span>·</span>
                        <span className="capitalize">{entry.config.experience}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-blue-600 font-medium">
                          <Globe className="w-3 h-3" />
                          {lang.shortLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

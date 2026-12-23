'use client';

import React from 'react';
import { AppView } from '@/types/interview';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Globe,
  History,
  Home,
  SlidersHorizontal,
} from 'lucide-react';

interface NavbarProps {
  activeView: AppView;
  onNavigate?: (view: AppView) => void;
  onBack?: () => void;
  backLabel?: string;
  statusText?: string;
  activeLanguageLabel?: string;
}

const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'schedule', label: 'Schedule', icon: CalendarDays },
  { id: 'history', label: 'Progress', icon: History },
  { id: 'setup', label: 'Setup', icon: SlidersHorizontal },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onBack,
  backLabel = 'Back',
  statusText,
  activeLanguageLabel,
}) => {
  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-blue-100 bg-white/90 backdrop-blur-lg shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
        {/* Left: Back button + Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-all active:scale-95 shrink-0"
              title={backLabel}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{backLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate?.('home')}
            className="flex items-center gap-2 group active:scale-95 min-w-0 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-sky-500 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900">
                  PrepAI
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  Study
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-none truncate">
                AI Interview Practice
              </p>
            </div>
          </button>
        </div>

        {/* Center: Compact Horizontal Nav Pills */}
        {onNavigate && (
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-blue-50/80 border border-blue-100">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeView === item.id ||
                (activeView === 'scorecard' && item.id === 'history');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-blue-700 hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Right: Status / Language / GitHub */}
        <div className="flex items-center gap-2 shrink-0">
          {statusText && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs text-blue-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span>{statusText}</span>
            </div>
          )}

          {activeLanguageLabel && (
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-semibold text-sky-700">
              <Globe className="w-3 h-3" />
              <span>{activeLanguageLabel}</span>
            </div>
          )}

          <a
            href="https://github.com/rishabhyadav5010/ai-interview-"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-700 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-all"
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </div>

      {/* Mobile Navigation Tabs */}
      {onNavigate && (
        <div className="md:hidden border-t border-blue-100 px-3 py-1.5 flex items-center justify-around gap-1 bg-white overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};

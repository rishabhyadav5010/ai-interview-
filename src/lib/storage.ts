import {
  InterviewHistoryEntry,
  InterviewSchedule,
} from '@/types/interview';

const SCHEDULE_KEY = 'prepai_practice_schedule_v1';
const HISTORY_KEY = 'prepai_interview_history_v1';

export function loadSchedule(): InterviewSchedule | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SCHEDULE_KEY);
    return raw ? (JSON.parse(raw) as InterviewSchedule) : null;
  } catch {
    return null;
  }
}

export function saveSchedule(schedule: InterviewSchedule | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!schedule) {
      window.localStorage.removeItem(SCHEDULE_KEY);
    } else {
      window.localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedule));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): InterviewHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as InterviewHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: InterviewHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export function calculateStreak(
  schedule: InterviewSchedule | null,
  history: InterviewHistoryEntry[]
): number {
  const activeDates = new Set<string>();

  if (schedule) {
    schedule.sessions.forEach((s) => {
      if (s.completed) {
        activeDates.add((s.completedAt || s.dateISO).slice(0, 10));
      }
    });
  }

  history.forEach((h) => {
    activeDates.add(h.completedAt.slice(0, 10));
  });

  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    if (activeDates.has(key)) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function formatICSDate(dateISO: string, timeHHMM: string): string {
  const [y, m, d] = dateISO.split('-');
  const [hh, mm] = (timeHHMM || '09:00').split(':');
  return `${y}${m}${d}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
}

function addMinutesToICS(dateISO: string, timeHHMM: string, mins: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const [hh, mm] = (timeHHMM || '09:00').split(':').map(Number);
  const dt = new Date(y, m - 1, d, hh, mm, 0);
  dt.setMinutes(dt.getMinutes() + mins);
  const yr = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, '0');
  const dy = String(dt.getDate()).padStart(2, '0');
  const hr = String(dt.getHours()).padStart(2, '0');
  const mn = String(dt.getMinutes()).padStart(2, '0');
  return `${yr}${mo}${dy}T${hr}${mn}00`;
}

export function exportScheduleToICS(schedule: InterviewSchedule): void {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PrepAI Studio//Interview Practice Scheduler//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  schedule.sessions.forEach((session) => {
    const start = formatICSDate(session.dateISO, session.time);
    const end = addMinutesToICS(session.dateISO, session.time, session.durationMinutes);
    const safeTitle = `PrepAI: ${session.title}`.replace(/[,;]/g, ' ');
    const safeDesc = `${session.focusTopic} | Role: ${schedule.role} | Questions: ${session.questionCount}`.replace(/[,;]/g, ' ');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${session.id}@prepai.local`);
    lines.push(`DTSTART:${start}`);
    lines.push(`DTEND:${end}`);
    lines.push(`SUMMARY:${safeTitle}`);
    lines.push(`DESCRIPTION:${safeDesc}`);
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `prepai-${schedule.planType}-schedule.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

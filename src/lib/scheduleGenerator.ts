import {
  ExperienceLevel,
  InterviewMode,
  InterviewSchedule,
  RoleType,
  ScheduledSession,
  SchedulePlanType,
} from '@/types/interview';
import { ROLE_INFO } from '@/lib/interviewData';

interface GenerateScheduleInput {
  planType: SchedulePlanType;
  role: RoleType;
  experience: ExperienceLevel;
  targetCompany: string;
  language: string;
  dailyTime: string;
  durationMinutes: number;
}

function addDaysISO(baseDate: Date, offset: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generatePracticeSchedule(input: GenerateScheduleInput): InterviewSchedule {
  const roleTitle = ROLE_INFO[input.role].title;
  const techList = ROLE_INFO[input.role].defaultTech;
  const today = new Date();
  const sessions: ScheduledSession[] = [];

  if (input.planType === 'daily') {
    // 3 focused mini-sessions option for a daily routine (or recurring daily sprint)
    const dailyTemplates: {
      title: string;
      focusTopic: string;
      mode: InterviewMode;
      questionCount: number;
      difficulty: ScheduledSession['difficulty'];
      dayOffset: number;
    }[] = [
      {
        title: `Today's ${roleTitle} Warm-up`,
        focusTopic: `Quick verbal fluency & core ${techList[0] || 'concepts'} check`,
        mode: 'voice',
        questionCount: 2,
        difficulty: 'Warm-up',
        dayOffset: 0,
      },
      {
        title: 'Daily STAR Story Drill',
        focusTopic: 'Structure 1 real project story with Situation, Task, Action & Result',
        mode: 'behavioral',
        questionCount: 2,
        difficulty: 'Core',
        dayOffset: 0,
      },
      {
        title: 'Daily Coding / Deep-Dive Sprint',
        focusTopic: `Hands-on problem solving focusing on ${techList[1] || techList[0] || 'architecture'}`,
        mode: input.role === 'hr-behavioral' || input.role === 'product-manager' ? 'voice' : 'coding',
        questionCount: 2,
        difficulty: 'Deep Dive',
        dayOffset: 0,
      },
    ];

    dailyTemplates.forEach((tpl, idx) => {
      sessions.push({
        id: `daily-${Date.now()}-${idx}`,
        dayNumber: 1,
        weekNumber: 1,
        dateISO: addDaysISO(today, tpl.dayOffset),
        time: input.dailyTime,
        durationMinutes: input.durationMinutes,
        title: tpl.title,
        focusTopic: tpl.focusTopic,
        mode: tpl.mode,
        questionCount: tpl.questionCount,
        difficulty: tpl.difficulty,
        completed: false,
      });
    });
  } else if (input.planType === 'weekly') {
    const isNonCoding = input.role === 'hr-behavioral' || input.role === 'product-manager';
    const weekBlueprint: {
      title: string;
      focusTopic: string;
      mode: InterviewMode;
      questionCount: number;
      difficulty: ScheduledSession['difficulty'];
    }[] = [
      {
        title: 'Core Fundamentals Check',
        focusTopic: `Key concepts in ${techList.slice(0, 2).join(' & ')}`,
        mode: 'voice',
        questionCount: 3,
        difficulty: 'Warm-up',
      },
      {
        title: 'Behavioral & STAR Foundations',
        focusTopic: 'Tell me about yourself, teamwork, and ownership stories',
        mode: 'behavioral',
        questionCount: 3,
        difficulty: 'Core',
      },
      {
        title: isNonCoding ? 'Product / Case Deep Dive' : 'Live Coding & Optimization',
        focusTopic: isNonCoding
          ? 'Metric trade-offs, prioritization & stakeholder alignment'
          : `Timed coding challenge & complexity analysis (${techList[0]})`,
        mode: isNonCoding ? 'voice' : 'coding',
        questionCount: 3,
        difficulty: 'Core',
      },
      {
        title: 'Architecture & Trade-Offs',
        focusTopic: `Scalability, edge cases & ${techList[2] || techList[0]} best practices`,
        mode: 'voice',
        questionCount: 3,
        difficulty: 'Deep Dive',
      },
      {
        title: 'Conflict & Leadership Round',
        focusTopic: 'Disagreements, tight deadlines & high-impact outcomes',
        mode: 'behavioral',
        questionCount: 3,
        difficulty: 'Core',
      },
      {
        title: isNonCoding ? 'Scenario Walkthrough' : 'Hard Problem Simulation',
        focusTopic: `Pressure test for ${input.targetCompany || 'top tech'} bar`,
        mode: isNonCoding ? 'voice' : 'coding',
        questionCount: 3,
        difficulty: 'Deep Dive',
      },
      {
        title: 'Full Final Mock Interview',
        focusTopic: `Complete ${input.targetCompany || 'company-style'} simulation + scorecard review`,
        mode: 'voice',
        questionCount: 5,
        difficulty: 'Mock Exam',
      },
    ];

    weekBlueprint.forEach((tpl, idx) => {
      sessions.push({
        id: `weekly-${Date.now()}-${idx}`,
        dayNumber: idx + 1,
        weekNumber: 1,
        dateISO: addDaysISO(today, idx),
        time: input.dailyTime,
        durationMinutes: input.durationMinutes,
        title: tpl.title,
        focusTopic: tpl.focusTopic,
        mode: tpl.mode,
        questionCount: tpl.questionCount,
        difficulty: tpl.difficulty,
        completed: false,
      });
    });
  } else {
    // 1-Month (28-day / 4-week) progressive mastery plan
    const isNonCoding = input.role === 'hr-behavioral' || input.role === 'product-manager';
    const weekThemes = [
      {
        label: 'Fundamentals & Fluency',
        focus: `Build crisp definitions & confident pace around ${techList[0] || 'core skills'}`,
        defaultDiff: 'Warm-up' as const,
      },
      {
        label: 'Core Depth & STAR Stories',
        focus: `Sharpen structured storytelling and ${techList[1] || 'core workflows'}`,
        defaultDiff: 'Core' as const,
      },
      {
        label: 'Deep Dives & Edge Cases',
        focus: `Handle scale, failure modes & trade-offs with ${techList[2] || techList[0]}`,
        defaultDiff: 'Deep Dive' as const,
      },
      {
        label: 'Company-Style Final Mocks',
        focus: `Full ${input.targetCompany || 'Target Company'} simulations & scorecard polish`,
        defaultDiff: 'Mock Exam' as const,
      },
    ];

    const dayCycle: {
      suffix: string;
      mode: InterviewMode;
      qCount: number;
    }[] = [
      { suffix: 'Core Concept Voice Drill', mode: 'voice', qCount: 2 },
      { suffix: 'Behavioral STAR Storytelling', mode: 'behavioral', qCount: 2 },
      {
        suffix: isNonCoding ? 'Scenario & Strategy Lab' : 'Coding & Complexity Practice',
        mode: isNonCoding ? 'voice' : 'coding',
        qCount: 3,
      },
      { suffix: 'Architecture & Trade-Offs', mode: 'voice', qCount: 3 },
      { suffix: 'Leadership & Conflict Round', mode: 'behavioral', qCount: 3 },
      {
        suffix: isNonCoding ? 'Deep Case Simulation' : 'Timed Problem Sprint',
        mode: isNonCoding ? 'voice' : 'coding',
        qCount: 3,
      },
      { suffix: 'Weekly Checkpoint Mock', mode: 'voice', qCount: 5 },
    ];

    for (let day = 0; day < 28; day++) {
      const weekIdx = Math.floor(day / 7);
      const dayInWeek = day % 7;
      const theme = weekThemes[weekIdx];
      const cycle = dayCycle[dayInWeek];
      const isCheckpoint = dayInWeek === 6;

      sessions.push({
        id: `monthly-${Date.now()}-${day}`,
        dayNumber: day + 1,
        weekNumber: weekIdx + 1,
        dateISO: addDaysISO(today, day),
        time: input.dailyTime,
        durationMinutes: isCheckpoint ? Math.max(input.durationMinutes, 45) : input.durationMinutes,
        title: isCheckpoint
          ? `Week ${weekIdx + 1} Checkpoint Mock`
          : `Day ${day + 1}: ${cycle.suffix}`,
        focusTopic: `${theme.label} — ${theme.focus}`,
        mode: cycle.mode,
        questionCount: cycle.qCount,
        difficulty: isCheckpoint ? 'Mock Exam' : theme.defaultDiff,
        completed: false,
      });
    }
  }

  return {
    planType: input.planType,
    role: input.role,
    experience: input.experience,
    targetCompany: input.targetCompany,
    language: input.language,
    dailyTime: input.dailyTime,
    durationMinutes: input.durationMinutes,
    createdAt: new Date().toISOString(),
    sessions,
  };
}

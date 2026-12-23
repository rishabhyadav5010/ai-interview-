export type RoleType =
  | 'frontend'
  | 'backend'
  | 'fullstack'
  | 'data-science'
  | 'devops'
  | 'product-manager'
  | 'hr-behavioral';

export type ExperienceLevel = 'fresher' | 'mid' | 'senior';

export type InterviewMode = 'voice' | 'coding' | 'behavioral';

export type AppView =
  | 'home'
  | 'schedule'
  | 'history'
  | 'setup'
  | 'interview'
  | 'evaluating'
  | 'scorecard';

export interface InterviewConfig {
  role: RoleType;
  experience: ExperienceLevel;
  targetCompany: string;
  candidateName: string;
  resumeText: string;
  mode: InterviewMode;
  questionCount: number;
  language?: string; // Optional BCP-47 language code for the interviewer
}

export interface InterviewQuestion {
  id: number;
  question: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  starterCode?: string;
  expectedKeyPoints: string[];
  idealAnswer: string;
}

export interface CandidateAnswer {
  questionId: number;
  questionText: string;
  spokenAnswer: string;
  submittedCode?: string;
  timeSpentSeconds: number;
}

export interface QuestionEvaluation {
  questionId: number;
  questionText: string;
  candidateAnswer: string;
  submittedCode?: string;
  score: number; // 0 - 100
  critique: string;
  idealAnswer: string;
  strengths: string[];
  improvements: string[];
}

export interface InterviewScorecard {
  overallScore: number; // 0 - 100
  verdict: 'STRONG HIRE' | 'HIRE' | 'LEANING HIRE' | 'NEEDS IMPROVEMENT';
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  confidenceScore: number;
  strengths: string[];
  areasToImprove: string[];
  questionsEvaluation: QuestionEvaluation[];
  summary: string;
}

export type SchedulePlanType = 'daily' | 'weekly' | 'monthly';

export interface ScheduledSession {
  id: string;
  dayNumber: number;
  weekNumber: number;
  dateISO: string; // YYYY-MM-DD
  time: string; // HH:MM (24h)
  durationMinutes: number;
  title: string;
  focusTopic: string;
  mode: InterviewMode;
  questionCount: number;
  difficulty: 'Warm-up' | 'Core' | 'Deep Dive' | 'Mock Exam';
  completed: boolean;
  completedAt?: string;
}

export interface InterviewSchedule {
  planType: SchedulePlanType;
  role: RoleType;
  experience: ExperienceLevel;
  targetCompany: string;
  language: string;
  dailyTime: string; // HH:MM
  durationMinutes: number;
  createdAt: string;
  sessions: ScheduledSession[];
}

export interface InterviewHistoryEntry {
  id: string;
  completedAt: string;
  config: InterviewConfig;
  scorecard: InterviewScorecard;
}

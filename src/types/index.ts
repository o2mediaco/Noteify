// User types
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  subscription: 'free' | 'premium';
  currentStreak: number;
  totalPoints: number;
  level: number;
  gems: number;
}

// Note types
export interface Note {
  id: string;
  userId: string;
  title: string;
  imageUrl: string;
  extractedText: string;
  subject: string;
  folderId?: string;
  createdAt: Date;
  updatedAt: Date;
  analyzedLevel: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  processingStatus?: 'uploading' | 'processing' | 'ready' | 'failed';
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: Date;
  noteCount: number;
}

// Quiz types
export type QuestionType = 'multiple_choice' | 'true_false' | 'fill_blank' | 'short_answer';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
  points: number;
}

export interface Quiz {
  id: string;
  userId?: string;
  noteId?: string;
  title: string;
  description: string;
  subject: string;
  questions: QuizQuestion[];
  difficulty: 'easy' | 'medium' | 'hard';
  isPrebuilt: boolean;
  estimatedTime: number; // in minutes
  createdAt: Date;
  timesCompleted: number;
}

export interface QuizResult {
  id: string;
  userId: string;
  quizId: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  weakAreas: string[];
  answers: QuizAnswer[];
  completedAt: Date;
  timeSpent: number; // in seconds
  pointsEarned: number;
}

export interface QuizAnswer {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
}

// Study Plan types
export interface StudyPlan {
  id: string;
  userId: string;
  subject: string;
  nextReviewDate: Date;
  intervals: number[]; // days until next review
  currentInterval: number;
  noteIds: string[];
  quizIds: string[];
  masteryLevel: number; // 0-100
  createdAt: Date;
  lastStudied?: Date;
}

export interface StudySession {
  id: string;
  userId: string;
  studyPlanId: string;
  startTime: Date;
  endTime?: Date;
  notesReviewed: string[];
  quizzesCompleted: string[];
  pointsEarned: number;
}

// Progress types
export interface UserProgress {
  userId: string;
  totalNotesScanned: number;
  totalQuizzesTaken: number;
  totalCorrectAnswers: number;
  totalStudyTime: number; // in minutes
  subjectProgress: SubjectProgress[];
  weeklyActivity: DailyActivity[];
  achievements: Achievement[];
}

export interface SubjectProgress {
  subject: string;
  notesCount: number;
  quizzesTaken: number;
  averageScore: number;
  masteryLevel: number;
  lastStudied: Date;
}

export interface DailyActivity {
  date: string;
  minutesStudied: number;
  quizzesTaken: number;
  notesScanned: number;
  pointsEarned: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  progress: number;
  target: number;
}

// Gamification types
export interface Streak {
  current: number;
  longest: number;
  lastActivityDate: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'special';
  target: number;
  progress: number;
  reward: number; // gems
  expiresAt: Date;
  completed: boolean;
}

export interface Leaderboard {
  id: string;
  type: 'weekly' | 'monthly' | 'all_time';
  subject?: string;
  entries: LeaderboardEntry[];
  updatedAt: Date;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  photoURL?: string;
  score: number;
  rank: number;
}

// Calendar/Notification types
export interface UpcomingTest {
  id: string;
  userId: string;
  title: string;
  subject: string;
  date: Date;
  notes: string[]; // note IDs to study
  reminderSet: boolean;
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Onboarding: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Notes: undefined;
  Quiz: undefined;
  Study: undefined;
  Profile: undefined;
};

export type NotesStackParamList = {
  NotesList: undefined;
  NoteDetail: { noteId: string };
  ScanNote: undefined;
  FolderDetail: { folderId: string };
};

export type QuizStackParamList = {
  QuizList: undefined;
  QuizDetail: { quizId: string };
  TakeQuiz: { quizId: string };
  QuizResults: { resultId: string };
  PlacementQuiz: { subject: string };
};

export type StudyStackParamList = {
  StudyDashboard: undefined;
  StudySession: { planId: string };
  Calendar: undefined;
};

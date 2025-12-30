
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  targetRole?: string;
  dailyHours?: number;
  duration?: string; // New field for weeks/months
  onboardingCompleted: boolean;
}

export interface SubTask {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  notes?: string;
  deepDive?: string;
  engagementScore?: number;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface MentorMessage {
  role: 'user' | 'model';
  text: string;
}

export interface DailyTask {
  id: string;
  dayNumber: number;
  topic: string;
  subTasks: SubTask[];
  estimatedTime: number;
  status: 'pending' | 'completed' | 'postponed';
  actualDate?: string;
  lastReviewed?: string;
}

export interface Roadmap {
  userId: string;
  targetRole: string;
  duration: string; // New field
  dailyTasks: DailyTask[];
  createdAt: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface QuizResult {
  id: string;
  userId: string;
  dayNumber: number;
  topic: string;
  score: number;
  total: number;
  date: string;
}

export interface CalendarLog {
  userId: string;
  date: string;
  status: 'active' | 'inactive';
  completedTaskIds: string[];
  quizScore?: number;
}

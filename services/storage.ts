
import { User, Roadmap, DailyTask, QuizResult, CalendarLog } from '../types';

const STORAGE_KEYS = {
  USERS: 'mt_users',
  ROADMAPS: 'mt_roadmaps',
  QUIZ_RESULTS: 'mt_quiz_results',
  CALENDAR_LOGS: 'mt_calendar_logs',
  SESSION: 'mt_current_user'
};

export const storageService = {
  // Auth
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  saveUser: (user: User) => {
    const users = storageService.getUsers();
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([...users, user]));
  },
  updateUser: (updatedUser: User) => {
    const users = storageService.getUsers().map(u => u.id === updatedUser.id ? updatedUser : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    const session = storageService.getSession();
    if (session?.id === updatedUser.id) storageService.setSession(updatedUser);
  },
  getSession: (): User | null => JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || 'null'),
  setSession: (user: User | null) => localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user)),

  // Roadmap
  getRoadmap: (userId: string): Roadmap | null => {
    const roadmaps: Roadmap[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ROADMAPS) || '[]');
    return roadmaps.find(r => r.userId === userId) || null;
  },
  saveRoadmap: (roadmap: Roadmap) => {
    const roadmaps: Roadmap[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ROADMAPS) || '[]');
    const filtered = roadmaps.filter(r => r.userId !== roadmap.userId);
    localStorage.setItem(STORAGE_KEYS.ROADMAPS, JSON.stringify([...filtered, roadmap]));
  },

  updateDailyTasks: (userId: string, tasks: DailyTask[]) => {
    const roadmap = storageService.getRoadmap(userId);
    if (roadmap) {
      roadmap.dailyTasks = tasks;
      storageService.saveRoadmap(roadmap);
    }
  },

  // Quiz
  saveQuizResult: (result: QuizResult) => {
    // Fix: Corrected property name from QUI_RESULTS to QUIZ_RESULTS
    const results: QuizResult[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZ_RESULTS) || '[]');
    localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify([...results, result]));
  },
  getQuizResults: (userId: string): QuizResult[] => {
    const results: QuizResult[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZ_RESULTS) || '[]');
    return results.filter(r => r.userId === userId);
  },

  // Calendar
  getCalendarLogs: (userId: string): CalendarLog[] => {
    const logs: CalendarLog[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.CALENDAR_LOGS) || '[]');
    return logs.filter(l => l.userId === userId);
  },
  saveCalendarLog: (log: CalendarLog) => {
    const logs: CalendarLog[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.CALENDAR_LOGS) || '[]');
    const existingIndex = logs.findIndex(l => l.userId === log.userId && l.date === log.date);
    if (existingIndex > -1) {
      logs[existingIndex] = log;
    } else {
      logs.push(log);
    }
    localStorage.setItem(STORAGE_KEYS.CALENDAR_LOGS, JSON.stringify(logs));
  },

  // SRS Logic
  getDueForReview: (userId: string): DailyTask[] => {
    const roadmap = storageService.getRoadmap(userId);
    if (!roadmap) return [];
    
    const results = storageService.getQuizResults(userId);
    const completedTasks = roadmap.dailyTasks.filter(t => t.status === 'completed');
    
    return completedTasks.filter(task => {
      // Logic: Score was low (< 8) OR last reviewed > 3 days ago
      const bestResult = results
        .filter(r => r.dayNumber === task.dayNumber)
        .sort((a, b) => b.score - a.score)[0];
      
      const scoreIsLow = bestResult ? bestResult.score < 8 : true;
      const lastReview = task.lastReviewed ? new Date(task.lastReviewed) : new Date(0);
      const diffDays = (new Date().getTime() - lastReview.getTime()) / (1000 * 3600 * 24);
      
      return scoreIsLow || diffDays > 3;
    });
  }
};

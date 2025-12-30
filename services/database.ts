
import { storageService } from './storage';
import { DailyTask, QuizResult, CalendarLog } from '../types';

export interface HistoryItem {
  id: string;
  type: 'TASK_COMPLETED' | 'QUIZ_TAKEN' | 'ROADMAP_CREATED';
  date: string;
  title: string;
  detail: string;
  meta?: any;
}

/**
 * Neural Database Service
 * Acts as a conceptual backend to manage learning history and audit logs.
 */
export const databaseService = {
  /**
   * Generates a complete chronological history of the user's learning journey
   */
  getLearningHistory: (userId: string): HistoryItem[] => {
    const roadmap = storageService.getRoadmap(userId);
    const quizResults = storageService.getQuizResults(userId);
    const calendarLogs = storageService.getCalendarLogs(userId);
    
    const history: HistoryItem[] = [];

    // 1. Roadmap Creation
    if (roadmap) {
      history.push({
        id: `rm-${roadmap.createdAt}`,
        type: 'ROADMAP_CREATED',
        date: roadmap.createdAt,
        title: 'Mission Initialized',
        detail: `Roadmap for "${roadmap.targetRole}" synthesized for ${roadmap.duration}.`
      });

      // 2. Completed Tasks
      roadmap.dailyTasks.filter(t => t.status === 'completed').forEach(task => {
        // Find the matching calendar log to get the actual completion date
        const completionLog = calendarLogs.find(l => l.completedTaskIds.includes(task.subTasks[0]?.id));
        history.push({
          id: `task-${task.id}`,
          type: 'TASK_COMPLETED',
          date: completionLog?.date || new Date().toISOString(),
          title: `Node Mastered: ${task.topic}`,
          detail: `Day ${task.dayNumber} curriculum completed and verified.`
        });
      });
    }

    // 3. Quiz History
    quizResults.forEach(quiz => {
      history.push({
        id: `quiz-${quiz.id}`,
        type: 'QUIZ_TAKEN',
        date: quiz.date,
        title: `Assessment: ${quiz.topic}`,
        detail: `Scored ${quiz.score}/${quiz.total} in verification quiz.`,
        meta: { score: quiz.score }
      });
    });

    // Sort by date descending (Newest first)
    return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
};

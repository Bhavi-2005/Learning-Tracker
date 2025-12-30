
import React, { useMemo } from 'react';
import { storageService } from '../services/storage';
import { Roadmap, DailyTask, QuizResult } from '../types';

const Dashboard: React.FC = () => {
  const user = storageService.getSession();
  const roadmap = useMemo(() => user ? storageService.getRoadmap(user.id) : null, [user]);
  const quizResults = useMemo(() => user ? storageService.getQuizResults(user.id) : [], [user]);

  const stats = useMemo(() => {
    if (!roadmap) return null;
    const completedTasks = roadmap.dailyTasks.filter(t => t.status === 'completed').length;
    const totalTasks = roadmap.dailyTasks.length;
    const avgQuizScore = quizResults.length > 0 
      ? Math.round(quizResults.reduce((acc, r) => acc + r.score, 0) / quizResults.length) 
      : 0;

    // Streak calculation based on quiz activity
    let streak = quizResults.length;

    return {
      completionRate: Math.round((completedTasks / totalTasks) * 100),
      quizzesAttempted: quizResults.length,
      avgQuizScore,
      streak,
      totalLessons: totalTasks
    };
  }, [roadmap, quizResults]);

  if (!roadmap) return <div>Loading...</div>;

  return (
    <div className="space-y-8 animate-fadeIn">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.name}! 👋</h1>
        <p className="text-slate-500 mt-1">Here's your progress on mastering <span className="font-semibold text-indigo-600 uppercase tracking-tight">{roadmap.targetRole}</span>.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Completion Rate', value: `${stats?.completionRate}%`, icon: '📈', color: 'bg-blue-50 text-blue-600' },
          { label: 'Current Streak', value: `${stats?.streak} Days`, icon: '🔥', color: 'bg-orange-50 text-orange-600' },
          { label: 'Avg Quiz Score', value: `${stats?.avgQuizScore}/10`, icon: '🏆', color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total Lessons', value: stats?.totalLessons, icon: '📖', color: 'bg-indigo-50 text-indigo-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center text-2xl`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Focus Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">Today's Focus</h2>
              <button className="text-indigo-600 font-bold hover:underline">Full Roadmap</button>
            </div>
            
            {roadmap.dailyTasks.find(t => t.status === 'pending') ? (
              <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
                <p className="text-indigo-600 font-bold text-sm uppercase tracking-widest mb-2">Current Goal</p>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">
                  {roadmap.dailyTasks.find(t => t.status === 'pending')?.topic}
                </h3>
                <div className="flex items-center space-x-4">
                  <span className="flex items-center text-slate-600 text-sm">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    {roadmap.dailyTasks.find(t => t.status === 'pending')?.estimatedTime} mins
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="text-5xl mb-4">🎉</div>
                <p className="text-slate-600 font-medium">Roadmap complete! Ready for your next challenge?</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Assessment History</h2>
            <div className="space-y-4">
              {quizResults.slice(-3).reverse().map((res, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="flex-1 mr-4">
                    <p className="font-bold text-slate-900 truncate">{res.topic || `Day ${res.dayNumber} Quiz`}</p>
                    <p className="text-xs text-slate-500">{new Date(res.date).toLocaleDateString()}</p>
                  </div>
                  <div className={`shrink-0 px-4 py-2 rounded-xl font-bold ${res.score >= 7 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {res.score} / {res.total}
                  </div>
                </div>
              ))}
              {quizResults.length === 0 && (
                <p className="text-slate-400 text-center py-4">Finish your first session to unlock quizzes.</p>
              )}
            </div>
          </div>
        </div>

        {/* Side Progress */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm h-fit">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Mastery Progress</h2>
          <div className="space-y-6">
            <div className="relative pt-1">
              <div className="overflow-hidden h-3 mb-4 text-xs flex rounded bg-slate-100">
                <div style={{ width: `${stats?.completionRate}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-500"></div>
              </div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span>Start</span>
                <span>{stats?.completionRate}% Complete</span>
                <span>Finish</span>
              </div>
            </div>

            <div className="space-y-3">
              {roadmap.dailyTasks.slice(0, 5).map((task, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${task.status === 'completed' ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
                  <span className={`text-sm ${task.status === 'completed' ? 'text-slate-900 font-semibold' : 'text-slate-500'}`}>
                    Day {task.dayNumber}: {task.topic}
                  </span>
                </div>
              ))}
              <div className="text-slate-300 text-xs italic text-center">... out of {roadmap.dailyTasks.length} total days</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

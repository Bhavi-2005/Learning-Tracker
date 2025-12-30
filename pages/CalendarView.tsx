
import React, { useMemo, useState } from 'react';
import { storageService } from '../services/storage';
import { CalendarLog } from '../types';

// Helper for consistent local YYYY-MM-DD strings
const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const CalendarView: React.FC = () => {
  const user = storageService.getSession();
  const [currentDate, setCurrentDate] = useState(new Date());
  const logs = useMemo(() => user ? storageService.getCalendarLogs(user.id) : [], [user]);

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    
    // Pad for start of month
    const startPadding = date.getDay();
    for (let i = 0; i < startPadding; i++) days.push(null);

    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [currentDate]);

  const getLogForDate = (date: Date) => {
    const dStr = formatLocalDate(date);
    return logs.find(l => l.date === dStr);
  };

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const todayStr = formatLocalDate(new Date());

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Consistency Engine</h1>
          <p className="text-slate-500 font-medium">Neural activity logs for {user?.name}</p>
        </div>
        <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
          <button onClick={() => changeMonth(-1)} className="p-3 hover:bg-slate-50 rounded-xl transition-all">
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <span className="px-6 font-black text-slate-900 text-lg uppercase tracking-widest text-center min-w-[180px]">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => changeMonth(1)} className="p-3 hover:bg-slate-50 rounded-xl transition-all">
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-8 md:p-12 overflow-hidden">
        <div className="grid grid-cols-7 gap-4 mb-8">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{day}</div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-4">
          {daysInMonth.map((day, i) => {
            if (!day) return <div key={i} className="aspect-square bg-slate-50/30 rounded-3xl"></div>;
            
            const log = getLogForDate(day);
            const isToday = formatLocalDate(day) === todayStr;

            return (
              <div 
                key={i} 
                className={`group relative aspect-square rounded-[2rem] flex flex-col items-center justify-center border-2 transition-all cursor-default
                  ${isToday ? 'border-indigo-500 bg-indigo-50' : 'border-transparent bg-slate-50 hover:bg-slate-100'}
                  ${log?.status === 'active' ? 'bg-emerald-500 !border-emerald-500 !text-white shadow-lg shadow-emerald-100' : ''}
                  ${log?.status === 'inactive' ? 'bg-rose-50 border-rose-100 !text-rose-600' : ''}
                `}
              >
                <span className={`text-xl font-black ${log?.status === 'active' ? 'text-white' : isToday ? 'text-indigo-600' : 'text-slate-800'}`}>
                  {day.getDate()}
                </span>
                
                {log && log.status !== 'active' && (
                  <div className="absolute bottom-4 flex space-x-1">
                    {log.quizScore !== undefined && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>}
                  </div>
                )}

                {/* Tooltip on hover */}
                <div className="absolute bottom-full mb-3 hidden group-hover:block z-20 w-40 p-3 bg-slate-900 text-white rounded-2xl shadow-2xl text-center pointer-events-none">
                  <p className="text-[10px] font-black uppercase tracking-widest mb-1">
                    {log ? (log.status === 'active' ? 'Mission Success' : 'Inactive Day') : 'No Log Found'}
                  </p>
                  {log && log.quizScore !== undefined && <p className="text-xs font-bold text-indigo-300">Final Score: {log.quizScore}/10</p>}
                  {!log && <p className="text-[10px] text-slate-400">Zero Neural Activity</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-6 px-4">
        <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
          </div>
          <div>
            <p className="text-xs font-black text-emerald-800 uppercase tracking-widest">Active Node</p>
            <p className="text-sm font-bold text-emerald-600/70 leading-tight">All daily subtasks completed.</p>
          </div>
        </div>
        <div className="bg-rose-50 p-6 rounded-[2rem] border border-rose-100 flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center text-white shadow-lg shadow-rose-100">
             <span className="text-xl">⚠️</span>
          </div>
          <div>
            <p className="text-xs font-black text-rose-800 uppercase tracking-widest">Inactive Node</p>
            <p className="text-sm font-bold text-rose-600/70 leading-tight">One or more tasks pending.</p>
          </div>
        </div>
        <div className="bg-indigo-50 p-6 rounded-[2rem] border border-indigo-100 flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
             <span className="text-lg">📍</span>
          </div>
          <div>
            <p className="text-xs font-black text-indigo-800 uppercase tracking-widest">Today</p>
            <p className="text-sm font-bold text-indigo-600/70 leading-tight">Your current mission point.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;

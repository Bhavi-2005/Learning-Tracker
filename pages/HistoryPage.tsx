
import React, { useMemo } from 'react';
import { storageService } from '../services/storage';
import { databaseService, HistoryItem } from '../services/database';

const HistoryPage: React.FC = () => {
  const user = storageService.getSession();
  const history = useMemo(() => user ? databaseService.getLearningHistory(user.id) : [], [user]);

  const getTypeStyles = (type: HistoryItem['type']) => {
    switch (type) {
      case 'ROADMAP_CREATED': return 'bg-indigo-100 text-indigo-600 border-indigo-200';
      case 'TASK_COMPLETED': return 'bg-emerald-100 text-emerald-600 border-emerald-200';
      case 'QUIZ_TAKEN': return 'bg-amber-100 text-amber-600 border-amber-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getIcon = (type: HistoryItem['type']) => {
    switch (type) {
      case 'ROADMAP_CREATED': return '🗺️';
      case 'TASK_COMPLETED': return '✅';
      case 'QUIZ_TAKEN': return '🧠';
      default: return '📄';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-20">
      <header>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Mission Archives</h1>
        <p className="text-slate-500 font-medium">Immutable audit logs of your learning progression.</p>
      </header>

      {history.length > 0 ? (
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-8 top-0 bottom-0 w-1 bg-slate-100 rounded-full"></div>

          <div className="space-y-12">
            {history.map((item) => (
              <div key={item.id} className="relative pl-20 group">
                {/* Timeline Dot */}
                <div className={`absolute left-[26px] top-1 w-4 h-4 rounded-full border-4 border-white ring-4 ring-slate-50 z-10 transition-all group-hover:scale-125
                  ${item.type === 'TASK_COMPLETED' ? 'bg-emerald-500' : item.type === 'QUIZ_TAKEN' ? 'bg-amber-500' : 'bg-indigo-500'}
                `}></div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group-hover:shadow-md transition-all group-hover:border-slate-200">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getIcon(item.type)}</span>
                      <h3 className="text-xl font-black text-slate-900">{item.title}</h3>
                    </div>
                    <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${getTypeStyles(item.type)}`}>
                      {item.type.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <p className="text-slate-600 font-medium leading-relaxed mb-6">{item.detail}</p>
                  
                  <div className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    {new Date(item.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-[3rem] border border-slate-100">
          <div className="text-7xl mb-6">🏜️</div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">The Archives are Empty</h2>
          <p className="text-slate-500 font-medium">Complete your first mission node to begin logging history.</p>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storage';
import { geminiService } from '../services/gemini';
import { DailyTask } from '../types';

type OnboardingStep = 'choice' | 'form' | 'upload' | 'loading' | 'review';

const Onboarding: React.FC = () => {
  const [step, setStep] = useState<OnboardingStep>('choice');
  const [role, setRole] = useState('');
  const [hours, setHours] = useState(2);
  const [durationValue, setDurationValue] = useState(2);
  const [durationUnit, setDurationUnit] = useState<'weeks' | 'months'>('weeks');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [pendingRoadmap, setPendingRoadmap] = useState<DailyTask[]>([]);
  const navigate = useNavigate();
  const user = storageService.getSession();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setStep('loading');
    try {
      setStatus('Analyzing learning goals...');
      const duration = `${durationValue} ${durationUnit}`;
      const tasks = await geminiService.generateRoadmap(role, hours, duration);
      setPendingRoadmap(tasks);
      setStep('review');
    } catch (error) {
      console.error(error);
      alert('Failed to generate roadmap. Please check your API key.');
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          const valid = json.every(t => t.topic && Array.isArray(t.subTasks));
          if (valid) {
            setPendingRoadmap(json as DailyTask[]);
            setStep('review');
          } else {
            alert('Invalid roadmap format.');
          }
        }
      } catch (err) {
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const confirmRoadmap = () => {
    if (!user || pendingRoadmap.length === 0) return;

    storageService.saveRoadmap({
      userId: user.id,
      targetRole: role || 'Custom Roadmap',
      duration: `${durationValue} ${durationUnit}`,
      dailyTasks: pendingRoadmap,
      createdAt: new Date().toISOString()
    });

    storageService.updateUser({
      ...user,
      targetRole: role || 'Custom Learner',
      dailyHours: hours,
      duration: `${durationValue} ${durationUnit}`,
      onboardingCompleted: true
    });

    navigate('/dashboard');
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <div className="bg-white rounded-[2.5rem] shadow-xl p-8 md:p-12 border border-slate-100 min-h-[500px] flex flex-col justify-center">
        
        {step === 'choice' && (
          <div className="animate-fadeIn">
            <h1 className="text-4xl font-black text-slate-900 mb-4 text-center">Your Learning Path</h1>
            <p className="text-slate-500 text-lg mb-10 text-center">How would you like to set up your mission?</p>
            
            <div className="grid sm:grid-cols-2 gap-6">
              <button onClick={() => setStep('form')} className="group p-8 rounded-[2rem] border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 transition-all text-left">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">✨</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">AI Blueprint</h3>
                <p className="text-sm text-slate-500">Synthesize a custom path based on your role and timeline.</p>
              </button>
              <button onClick={() => setStep('upload')} className="group p-8 rounded-[2rem] border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 transition-all text-left">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📂</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Upload Plan</h3>
                <p className="text-sm text-slate-500">Already have a roadmap? Upload it as a JSON file.</p>
              </button>
            </div>
          </div>
        )}

        {step === 'form' && (
          <div className="animate-fadeIn">
            <button onClick={() => setStep('choice')} className="mb-6 text-indigo-600 font-bold flex items-center hover:underline">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              Go Back
            </button>
            <h1 className="text-4xl font-black text-slate-900 mb-6">Mastery Settings</h1>

            <form onSubmit={handleGenerate} className="space-y-8">
              <div>
                <label className="block text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">Desired Role</label>
                <input type="text" required placeholder="e.g. Frontend Engineer, Product Designer" className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 focus:border-indigo-500 outline-none transition-all text-lg font-bold" value={role} onChange={(e) => setRole(e.target.value)} />
              </div>

              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">Intensity (Hours/Day)</label>
                  <div className="flex items-center space-x-4">
                    <input type="range" min="1" max="8" className="flex-1 accent-indigo-600" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
                    <span className="text-xl font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl">{hours}h</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">Target Duration</label>
                  <div className="flex space-x-2">
                    <input type="number" min="1" max="52" className="w-20 px-3 py-2 rounded-xl border-2 border-slate-100 font-bold text-center" value={durationValue} onChange={(e) => setDurationValue(Number(e.target.value))} />
                    <select className="flex-1 px-3 py-2 rounded-xl border-2 border-slate-100 font-bold" value={durationUnit} onChange={(e) => setDurationUnit(e.target.value as 'weeks' | 'months')}>
                      <option value="weeks">Weeks</option>
                      <option value="months">Months</option>
                    </select>
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-indigo-700 shadow-xl transition-all">Synthesize Roadmap ✨</button>
            </form>
          </div>
        )}

        {step === 'upload' && (
          <div className="animate-fadeIn text-center">
            <button onClick={() => setStep('choice')} className="mb-6 text-indigo-600 font-bold flex items-center hover:underline mx-auto">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              Go Back
            </button>
            <h1 className="text-4xl font-black text-slate-900 mb-6">Import Mission</h1>
            <label className="block w-full border-2 border-dashed border-slate-200 rounded-[2rem] p-12 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all">
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
              <div className="text-5xl mb-4">📤</div>
              <p className="text-slate-600 font-bold">Upload JSON Roadmap</p>
            </label>
          </div>
        )}

        {step === 'loading' && (
          <div className="text-center py-20 animate-pulse">
            <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-8"></div>
            <h3 className="text-2xl font-black text-indigo-600 mb-2">{status}</h3>
            <p className="text-slate-400 font-medium">Framing your beginner-friendly path...</p>
          </div>
        )}

        {step === 'review' && (
          <div className="animate-fadeIn h-full flex flex-col">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Review Blueprint</h1>
            <p className="text-slate-500 mb-8 font-medium">The neural engines have mapped your {durationValue} {durationUnit} journey.</p>
            <div className="flex-1 overflow-y-auto max-h-[350px] mb-8 pr-2 space-y-4 custom-scrollbar">
              {pendingRoadmap.map((task, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded mr-2">Day {task.dayNumber}</span>
                    <h4 className="font-bold text-slate-800 inline">{task.topic}</h4>
                  </div>
                  <span className="text-xs font-bold text-slate-400">{task.estimatedTime}m</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setStep('choice')} className="py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold">Restart</button>
              <button onClick={confirmRoadmap} className="py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl">Confirm & Begin 🚀</button>
            </div>
          </div>
        )}
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Onboarding;

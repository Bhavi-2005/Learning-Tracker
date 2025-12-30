
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { storageService } from '../services/storage';
import { Roadmap, DailyTask, QuizQuestion, QuizResult, SubTask, Flashcard, MentorMessage, CalendarLog } from '../types';
import { geminiService } from '../services/gemini';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

// Helper to get local YYYY-MM-DD string without UTC shift
const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const ReadableContent: React.FC<{ content: string; variant?: 'normal' | 'deep' }> = ({ content, variant = 'normal' }) => {
  const lines = content.split('\n');
  const parseInline = (text: string) => {
    return text.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) 
        return <strong key={i} className="font-black text-slate-900">{part.slice(2, -2)}</strong>;
      if (part.startsWith('`') && part.endsWith('`')) 
        return <code key={i} className="bg-slate-100 text-indigo-600 px-1.5 py-0.5 rounded font-mono text-sm">{part.slice(1, -1)}</code>;
      return part;
    });
  };

  return (
    <div className={`space-y-5 ${variant === 'deep' ? 'border-l-4 border-violet-400 pl-6' : ''}`}>
      {lines.map((line, index) => {
        const t = line.trim();
        if (!t) return <div key={index} className="h-2" />;
        
        // Headers (Handling ## and ###)
        if (t.startsWith('## ')) return (
          <h3 key={index} className={`text-xl font-black mt-8 mb-4 ${variant === 'deep' ? 'text-violet-900' : 'text-slate-900'}`}>
            {t.replace('## ', '')}
          </h3>
        );
        if (t.startsWith('### ')) return (
          <h4 key={index} className={`text-lg font-black mt-6 mb-3 ${variant === 'deep' ? 'text-violet-800' : 'text-slate-800'}`}>
            {t.replace('### ', '')}
          </h4>
        );

        // List items (Handling - and *)
        if (t.startsWith('- ') || t.startsWith('* ')) return (
          <div key={index} className="flex space-x-3 items-start group">
            <span className={`mt-2.5 w-1.5 h-1.5 rounded-full shrink-0 ${variant === 'deep' ? 'bg-violet-400' : 'bg-indigo-400'}`}></span>
            <p className="text-slate-700 leading-relaxed font-medium">{parseInline(t.replace(/^[-*]\s+/, ''))}</p>
          </div>
        );

        // Regular paragraphs
        return <p key={index} className="text-slate-700 leading-relaxed font-medium">{parseInline(t)}</p>;
      })}
    </div>
  );
};

const Tracker: React.FC = () => {
  const user = storageService.getSession();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [activeTask, setActiveTask] = useState<DailyTask | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [dailySummaryText, setDailySummaryText] = useState('');

  // UI States
  const [loadingNotes, setLoadingNotes] = useState<Record<string, boolean>>({});
  const [loadingDeepDive, setLoadingDeepDive] = useState<Record<string, boolean>>({});
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [expandedDeepDive, setExpandedDeepDive] = useState<Record<string, boolean>>({});

  // Chat & Voice States
  const [chatOpen, setChatOpen] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [mentorMessages, setMentorMessages] = useState<MentorMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Flashcards & Quiz
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentFlashcard, setCurrentFlashcard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  useEffect(() => {
    if (user) {
      const rm = storageService.getRoadmap(user.id);
      setRoadmap(rm);
      if (rm) {
        const next = rm.dailyTasks.find(t => t.status === 'pending');
        setActiveTask(next || null);
      }
    }
  }, []);

  useEffect(() => {
    if (activeTask && !flashcards.length) fetchFlashcards();
  }, [activeTask]);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [mentorMessages]);

  const existingQuizResult = useMemo(() => {
    if (!user || !activeTask) return null;
    return storageService.getQuizResults(user.id).find(r => r.dayNumber === activeTask.dayNumber) || null;
  }, [user, activeTask, quizFinished]);

  const isAllSubtasksDone = useMemo(() => activeTask?.subTasks.every(st => st.isCompleted) ?? false, [activeTask]);
  const canCompleteMission = useMemo(() => isAllSubtasksDone && (existingQuizResult?.score ?? 0) > 5, [isAllSubtasksDone, existingQuizResult]);

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    if (!roadmap || !user) return;
    const newTasks = roadmap.dailyTasks.map(t => {
      if (t.id === taskId) {
        const updatedSubtasks = t.subTasks.map(st => st.id === subtaskId ? { ...st, isCompleted: !st.isCompleted } : st);
        const allCompleted = updatedSubtasks.every(st => st.isCompleted);
        
        const todayStr = formatLocalDate(new Date());
        storageService.saveCalendarLog({
          userId: user.id,
          date: todayStr,
          status: allCompleted ? 'active' : 'inactive',
          completedTaskIds: updatedSubtasks.filter(s => s.isCompleted).map(s => s.id)
        });

        if (allCompleted && !t.subTasks.every(s => s.isCompleted)) {
          setShowCelebration(true);
          setTimeout(() => setShowCelebration(false), 5000);
        }
        return { ...t, subTasks: updatedSubtasks };
      }
      return t;
    });
    const updated = { ...roadmap, dailyTasks: newTasks };
    setRoadmap(updated);
    storageService.saveRoadmap(updated);
    setActiveTask(newTasks.find(t => t.id === taskId) || null);
  };

  const handleFetchNotes = async (e: React.MouseEvent, subtask: SubTask) => {
    e.stopPropagation();
    if (subtask.notes) { setExpandedNotes(p => ({ ...p, [subtask.id]: !p[subtask.id] })); return; }
    if (!activeTask || !roadmap) return;
    setLoadingNotes(p => ({ ...p, [subtask.id]: true }));
    try {
      const notes = await geminiService.generateSubtaskNotes(activeTask.topic, subtask.title, subtask.description || "");
      const newTasks = roadmap.dailyTasks.map(t => t.id === activeTask.id ? { ...t, subTasks: t.subTasks.map(st => st.id === subtask.id ? { ...st, notes } : st) } : t);
      const updated = { ...roadmap, dailyTasks: newTasks };
      setRoadmap(updated);
      storageService.saveRoadmap(updated);
      setActiveTask(newTasks.find(t => t.id === activeTask.id) || null);
      setExpandedNotes(p => ({ ...p, [subtask.id]: true }));
    } catch (err) { alert("Gemini API Error."); } finally { setLoadingNotes(p => ({ ...p, [subtask.id]: false })); }
  };

  const handleFetchDeepDive = async (e: React.MouseEvent, subtask: SubTask) => {
    e.stopPropagation();
    if (subtask.deepDive) { setExpandedDeepDive(p => ({ ...p, [subtask.id]: !p[subtask.id] })); return; }
    if (!activeTask || !roadmap) return;
    setLoadingDeepDive(p => ({ ...p, [subtask.id]: true }));
    try {
      const deepDive = await geminiService.getDeepTechnicalDive(subtask.title, activeTask.topic);
      const newTasks = roadmap.dailyTasks.map(t => t.id === activeTask.id ? { ...t, subTasks: t.subTasks.map(st => st.id === subtask.id ? { ...st, deepDive } : st) } : t);
      const updated = { ...roadmap, dailyTasks: newTasks };
      setRoadmap(updated);
      storageService.saveRoadmap(updated);
      setActiveTask(newTasks.find(t => t.id === activeTask.id) || null);
      setExpandedDeepDive(p => ({ ...p, [subtask.id]: true }));
    } catch (err) { alert("Deep Dive Synthesis Error."); } finally { setLoadingDeepDive(p => ({ ...p, [subtask.id]: false })); }
  };

  const fetchFlashcards = async () => {
    if (!activeTask) return;
    try {
      const cards = await geminiService.generateFlashcards(activeTask.topic);
      setFlashcards(cards);
    } catch (err) { console.error(err); }
  };

  const handleMarkMissionComplete = async () => {
    if (!roadmap || !activeTask || !user) return;
    const summary = `Mission Log: Day ${activeTask.dayNumber} synthesis is complete. You successfully mastered "${activeTask.topic}". By navigating the Theory, Practice, and Project nodes, you've strengthened your foundations. Your activity today is securely logged. Well done!`;
    setDailySummaryText(summary);
    setShowSummary(true);

    const newTasks = roadmap.dailyTasks.map(t => t.id === activeTask.id ? { ...t, status: 'completed' as const } : t);
    const updated = { ...roadmap, dailyTasks: newTasks };
    setRoadmap(updated);
    storageService.saveRoadmap(updated);
    
    const todayStr = formatLocalDate(new Date());
    storageService.saveCalendarLog({
      userId: user.id,
      date: todayStr,
      status: 'active',
      completedTaskIds: activeTask.subTasks.map(s => s.id),
      quizScore: existingQuizResult?.score
    });
  };

  const closeSummary = () => {
    setShowSummary(false);
    if (!roadmap) return;
    const next = roadmap.dailyTasks.find(t => t.status === 'pending');
    setActiveTask(next || null);
    setFlashcards([]);
    setCurrentFlashcard(0);
    setIsFlipped(false);
  };

  const toggleVoice = async () => {
    if (voiceActive) {
      if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
      }
      setVoiceActive(false);
      return;
    }

    setVoiceActive(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    audioContextRef.current = audioContext;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            const inputCtx = new AudioContext({ sampleRate: 16000 });
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const base64 = btoa(String.fromCharCode(...new Uint8Array(int16.buffer)));
              sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } }));
            };
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              const binary = atob(audioData);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
              const dataInt16 = new Int16Array(bytes.buffer);
              const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
              const channelData = buffer.getChannelData(0);
              for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768;
              
              const source = audioContext.createBufferSource();
              source.buffer = buffer;
              source.connect(audioContext.destination);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContext.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `You are a helpful learning mentor for a student studying ${activeTask?.topic}. Provide brief, beginner-friendly advice via voice.`
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (e) {
      console.error(e);
      setVoiceActive(false);
    }
  };

  if (!roadmap) return <div className="p-20 text-center font-bold">Synchronizing...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-32 text-slate-900">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4">
        <div><h1 className="text-4xl font-black tracking-tight">Daily Mastery</h1><p className="text-slate-500 font-medium">{roadmap.targetRole} Roadmap</p></div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 font-bold text-indigo-600 text-xs tracking-widest uppercase">NODE {activeTask?.dayNumber || 'COMPLETED'}</div>
      </header>

      {activeTask ? (
        <div className={`bg-white rounded-[3rem] shadow-sm border overflow-hidden ${isAllSubtasksDone ? 'ring-4 ring-indigo-100 border-indigo-200' : 'border-slate-100'}`}>
          <div className={`p-8 md:p-12 text-white transition-colors duration-500 ${isAllSubtasksDone ? 'bg-indigo-600' : 'bg-slate-900'}`}>
            <h2 className="text-4xl md:text-5xl font-black mb-2">{activeTask.topic}</h2>
            <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Today's Mission Objective</p>
          </div>

          <div className="p-8 md:p-12 space-y-10 relative">
            {showCelebration && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm animate-fadeIn">
                <div className="text-center">
                  <div className="text-7xl mb-4">✨🚀✨</div>
                  <h3 className="text-3xl font-black">All Phases Completed!</h3>
                  <p className="text-slate-500 font-bold">Assessments unlocked for submission.</p>
                </div>
              </div>
            )}

            <div className="space-y-6">
              {activeTask.subTasks.map((st) => (
                <div key={st.id} className="group border-2 border-slate-50 rounded-[2.5rem] bg-white overflow-hidden transition-all hover:border-indigo-100 shadow-sm">
                  <div className="p-6 md:p-10 flex items-start space-x-6">
                    <button onClick={() => handleToggleSubtask(activeTask.id, st.id)} className={`mt-1.5 w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all shrink-0 ${st.isCompleted ? 'bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-100' : 'border-slate-200 hover:border-indigo-400 bg-slate-50'}`}>
                      {st.isCompleted && <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"/></svg>}
                    </button>
                    <div className="flex-1">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-3">
                        <h4 className={`text-2xl font-black ${st.isCompleted ? 'text-slate-300 line-through' : 'text-slate-900'}`}>{st.title}</h4>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={(e) => handleFetchNotes(e, st)} className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-all">Study Notes</button>
                          <button onClick={(e) => handleFetchDeepDive(e, st)} className="text-[10px] font-black uppercase text-violet-600 bg-violet-50 px-4 py-2 rounded-xl hover:bg-violet-100 transition-all">Deep Dive 🧠</button>
                        </div>
                      </div>
                      <p className="text-slate-500 font-medium leading-relaxed">{st.description}</p>
                    </div>
                  </div>
                  
                  {(expandedNotes[st.id] && st.notes) || (expandedDeepDive[st.id] && st.deepDive) ? (
                    <div className="px-10 pb-12 animate-slideDown space-y-6">
                      {expandedNotes[st.id] && st.notes && (
                        <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 shadow-inner">
                          <div className="flex items-center space-x-2 mb-4">
                            <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 text-xs">📝</span>
                            <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Study Notes</span>
                          </div>
                          <ReadableContent content={st.notes} />
                        </div>
                      )}
                      {expandedDeepDive[st.id] && st.deepDive && (
                        <div className="p-8 bg-violet-50/50 rounded-[2rem] border border-violet-100 shadow-inner">
                          <div className="flex items-center space-x-2 mb-4">
                            <span className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center text-violet-600 text-xs">🚀</span>
                            <span className="text-xs font-black text-violet-600 uppercase tracking-widest">Technical Deep Dive</span>
                          </div>
                          <ReadableContent content={st.deepDive} variant="deep" />
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            {isAllSubtasksDone && (
              <div className="pt-10 border-t-2 border-slate-50 space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={() => setShowFlashcards(!showFlashcards)} className="flex-1 bg-slate-100 text-slate-700 py-5 rounded-[1.5rem] font-bold text-lg hover:bg-slate-200 transition-all flex items-center justify-center space-x-3">
                    <span>🃏</span> <span>Knowledge Deck</span>
                  </button>
                  <button 
                    onClick={async () => { 
                      setLoadingQuiz(true); 
                      try { 
                        const q = await geminiService.generateQuiz(activeTask.topic, activeTask.subTasks); 
                        setQuestions(q); 
                        setShowQuiz(true); 
                        setQuizStep(0);
                        setAnswers([]);
                        setQuizFinished(false);
                      } finally { 
                        setLoadingQuiz(false); 
                      } 
                    }} 
                    disabled={loadingQuiz}
                    className="flex-1 bg-indigo-600 text-white py-5 rounded-[1.5rem] font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center space-x-3"
                  >
                    <span>🧠</span> <span>{loadingQuiz ? 'Generating...' : existingQuizResult ? 'Retake Daily Quiz' : 'Take Daily Quiz'}</span>
                  </button>
                </div>
                {canCompleteMission && (
                  <button onClick={handleMarkMissionComplete} className="w-full bg-emerald-500 text-white py-7 rounded-[2.5rem] font-black text-2xl shadow-xl shadow-emerald-50 hover:scale-[1.02] transition-all">Submit Day {activeTask.dayNumber} Completion 🥇</button>
                )}
                {existingQuizResult && existingQuizResult.score <= 5 && (
                  <div className="text-center p-4 bg-amber-50 rounded-2xl border border-amber-100">
                    <p className="text-amber-700 font-bold text-sm">Low Mastery Detected (${existingQuizResult.score}/10). Consider a retake to unlock completion.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-32 bg-white rounded-[4rem] shadow-xl border border-slate-100 mx-4">
          <div className="text-9xl mb-10 animate-bounce">🏆</div>
          <h2 className="text-5xl font-black mb-4">Roadmap Mastery Achieved!</h2>
          <p className="text-slate-500 font-bold text-xl mb-12">Every node in your journey has been successfully completed.</p>
          <button onClick={() => window.location.hash = '/dashboard'} className="bg-slate-900 text-white px-16 py-5 rounded-2xl font-black text-xl shadow-2xl hover:bg-black transition-all">Back to Command Hub</button>
        </div>
      )}

      {/* Flashcard Modal with Precise Flip */}
      {showFlashcards && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[3.5rem] p-12 text-center animate-scaleUp shadow-2xl relative">
            <button onClick={() => setShowFlashcards(false)} className="absolute top-10 right-10 text-slate-400 p-2 hover:bg-slate-50 rounded-full transition-all">✕</button>
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-8 block">Active Study Node {currentFlashcard + 1}/5</span>
            
            <div className="perspective-1000 h-72 mb-10">
              <div 
                onClick={() => setIsFlipped(!isFlipped)} 
                className={`relative w-full h-full transition-all duration-700 preserve-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
              >
                {/* Front */}
                <div className="absolute inset-0 backface-hidden bg-slate-50 rounded-[2.5rem] flex items-center justify-center p-10 border-4 border-slate-100 shadow-inner">
                  <p className="text-2xl font-black leading-tight text-slate-800">{flashcards[currentFlashcard]?.question}</p>
                </div>
                {/* Back */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center p-10 border-4 border-indigo-500 text-white shadow-xl">
                  <p className="text-xl font-bold leading-relaxed">{flashcards[currentFlashcard]?.answer}</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center px-4">
              <button disabled={currentFlashcard === 0} onClick={(e) => { e.stopPropagation(); setCurrentFlashcard(c => c-1); setIsFlipped(false); }} className="px-8 py-3 bg-slate-100 rounded-2xl font-black disabled:opacity-30 hover:bg-slate-200 text-sm">Previous</button>
              <div className="flex space-x-2">
                {[0,1,2,3,4].map(dot => <div key={dot} className={`w-1.5 h-1.5 rounded-full ${dot === currentFlashcard ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>)}
              </div>
              <button disabled={currentFlashcard === 4} onClick={(e) => { e.stopPropagation(); setCurrentFlashcard(c => c+1); setIsFlipped(false); }} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black disabled:opacity-30 hover:bg-indigo-700 text-sm">Next Card</button>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {showQuiz && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/95 backdrop-blur-xl p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[3.5rem] p-8 md:p-14 shadow-2xl animate-scaleUp relative scrollbar-hide">
            {!quizFinished ? (
              <div className="space-y-10">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-4xl font-black text-slate-900">Verification</h3>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Based exclusively on today's study</p>
                  </div>
                  <div className="bg-indigo-50 text-indigo-600 px-6 py-3 rounded-2xl font-black text-2xl border-2 border-indigo-100 shadow-sm">{quizStep + 1}<span className="text-indigo-300 text-sm mx-1">/</span>10</div>
                </div>
                <h4 className="text-3xl font-bold leading-tight text-slate-800">{questions[quizStep]?.question}</h4>
                <div className="grid gap-4">
                  {questions[quizStep]?.options.map((opt, i) => (
                    <button key={i} onClick={() => {
                      const newAns = [...answers, i]; setAnswers(newAns);
                      if (quizStep < 9) setQuizStep(s => s+1);
                      else {
                        const score = newAns.reduce((acc, ans, idx) => acc + (ans === questions[idx].correctAnswer ? 1 : 0), 0);
                        setFinalScore(score); setQuizFinished(true);
                        storageService.saveQuizResult({ id: Date.now().toString(), userId: user!.id, dayNumber: activeTask!.dayNumber, topic: activeTask!.topic, score, total: 10, date: new Date().toISOString() });
                      }
                    }} className="w-full text-left p-6 rounded-[1.5rem] border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 font-bold transition-all flex items-center group relative overflow-hidden">
                      <span className="w-12 h-12 bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white rounded-xl flex items-center justify-center mr-5 text-sm font-black transition-all shadow-sm">{String.fromCharCode(65+i)}</span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center space-y-8 py-10">
                <div className="text-[120px] animate-bounce">{finalScore > 5 ? '🎯' : '🏔️'}</div>
                <h3 className="text-6xl font-black text-slate-900">{finalScore > 5 ? 'Excellent!' : 'Keep Pushing'}</h3>
                <p className="text-4xl font-bold text-indigo-600 bg-indigo-50 inline-block px-10 py-4 rounded-3xl border-4 border-indigo-100">{finalScore} / 10</p>
                <p className="text-slate-500 max-w-sm mx-auto font-medium">Your progress for today has been recorded in the neural calendar.</p>
                <button onClick={() => { setShowQuiz(false); setQuizStep(0); setAnswers([]); setQuizFinished(false); }} className="w-full bg-slate-900 text-white py-7 rounded-[2.5rem] font-black text-2xl shadow-2xl hover:bg-black transition-all">Submit Evaluation</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Summary Dialog - Correct Theme */}
      {showSummary && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-100/90 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[4rem] p-12 text-center shadow-2xl border-4 border-emerald-400 animate-scaleUp">
            <div className="text-9xl mb-10">🥇</div>
            <h3 className="text-4xl font-black text-slate-900 mb-6 tracking-tight">Mission Logged</h3>
            <p className="text-slate-600 font-bold leading-relaxed mb-12 text-xl px-4">{dailySummaryText}</p>
            <button onClick={closeSummary} className="w-full bg-emerald-500 text-white py-7 rounded-[2.5rem] font-black text-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-600 transition-all">Onward to Next Goal! 🚀</button>
          </div>
        </div>
      )}

      {/* Chat Bot Widget */}
      <div className={`fixed bottom-10 right-10 z-[200] flex flex-col items-end transition-all ${chatOpen ? 'w-full max-w-sm' : 'w-auto'}`}>
        {chatOpen && (
          <div className="bg-white w-full h-[600px] rounded-[3.5rem] shadow-2xl border border-slate-100 flex flex-col mb-6 overflow-hidden animate-scaleUp">
            <div className="bg-indigo-600 p-8 flex justify-between items-center text-white">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="font-black tracking-widest text-sm uppercase">Mentor AI Bot</span>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-3 hover:bg-white/10 rounded-full transition-all">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-5 custom-scrollbar bg-slate-50/20">
              {mentorMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[90%] p-5 rounded-[1.5rem] text-sm font-bold shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-100' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'}`}>{m.text}</div>
                </div>
              ))}
              {isChatting && <div className="text-[10px] text-slate-400 font-black animate-pulse uppercase tracking-widest ml-2">Mentor is thinking...</div>}
              <div ref={chatEndRef} />
            </div>
            <div className="p-6 border-t border-slate-100 flex items-center space-x-3 bg-white">
              <button onClick={toggleVoice} className={`w-14 h-14 rounded-2xl shadow-sm transition-all flex items-center justify-center ${voiceActive ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'}`}>
                {voiceActive ? <span className="text-xl">🛑</span> : <span className="text-xl">🎤</span>}
              </button>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !isChatting && (async () => {
                if (!chatInput.trim()) return;
                const userMsg: MentorMessage = { role: 'user', text: chatInput };
                setMentorMessages(p => [...p, userMsg]);
                setChatInput(''); setIsChatting(true);
                try {
                  const resp = await geminiService.mentorQuickChat(chatInput, activeTask?.topic || roadmap.targetRole);
                  setMentorMessages(p => [...p, { role: 'model', text: resp }]);
                } finally { setIsChatting(false); }
              })()} placeholder="Message Mentor..." className="flex-1 bg-slate-50 border-none px-6 py-4 rounded-2xl focus:ring-4 focus:ring-indigo-50 font-bold outline-none placeholder:text-slate-300" />
            </div>
          </div>
        )}
        <button onClick={() => setChatOpen(!chatOpen)} className="w-24 h-24 bg-slate-900 rounded-[2.5rem] flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all border-8 border-white group relative">
          <span className="text-5xl group-hover:rotate-12 transition-transform">{chatOpen ? '✕' : '🤖'}</span>
        </button>
      </div>

      <style>{`
        @keyframes scaleUp { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-scaleUp { animation: scaleUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        @keyframes slideDown { from { max-height: 0; opacity: 0; } to { max-height: 5000px; opacity: 1; } }
        .animate-slideDown { animation: slideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Tracker;

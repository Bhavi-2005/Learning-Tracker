
import React from 'react';
import { Link } from 'react-router-dom';

const HowItWorksPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto py-20 px-6">
        <Link to="/" className="text-indigo-600 font-bold flex items-center mb-10 hover:underline">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
          Back to Home
        </Link>
        <h1 className="text-6xl font-black text-slate-900 mb-6 tracking-tight">The Neural Workflow</h1>
        <p className="text-2xl text-slate-500 mb-16 leading-relaxed">
          MindTrack AI is engineered to turn ambition into mastery through a 4-stage scientific learning process.
        </p>

        <div className="space-y-12">
          <Step 
            num="1" 
            title="Goal Synthesis" 
            desc="You define your target role and your available daily hours. Our AI analyzes the entire skill landscape for that role and breaks it down into daily, manageable nodes of information."
          />
          <Step 
            num="2" 
            title="Active Execution" 
            desc="Each day presents a fresh topic. You work through three phases: Theory (Learning), Practice (Implementing), and Project (Creating). Our AI provides beginner-friendly notes for every single sub-task."
          />
          <Step 
            num="3" 
            title="Knowledge Verification" 
            desc="At the end of your session, our engine scans the notes you generated or read and constructs a unique 10-question assessment. This ensures you're not just 'reading' but 'retaining'."
          />
          <Step 
            num="4" 
            title="Long-Term Consolidation" 
            desc="As you progress, the system identifies potential knowledge gaps using your quiz history and engagement. It triggers 'Memory Bridges' on future days to ensure you never lose your foundation."
          />
        </div>

        <div className="mt-20 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900 mb-6">Built-In Smart Mentor</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-6">
            Throughout every step, the <strong>Mentor Bot</strong> is active. It is grounded in the current topic of your roadmap, allowing you to interrogate complex concepts without leaving the tracker.
          </p>
          <div className="flex items-center space-x-4">
             <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-2xl">🤖</div>
             <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-2xl">🎙️</div>
             <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Text + Voice Integrated</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Step: React.FC<{ num: string; title: string; desc: string }> = ({ num, title, desc }) => (
  <div className="relative bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
    <div className="absolute top-0 right-0 text-[180px] font-black text-slate-50/50 -mr-10 -mt-20 select-none">0{num}</div>
    <div className="relative z-10">
      <h3 className="text-sm font-black text-indigo-600 uppercase tracking-[0.3em] mb-4">Stage 0{num}</h3>
      <h4 className="text-3xl font-black text-slate-900 mb-4">{title}</h4>
      <p className="text-xl text-slate-600 leading-relaxed max-w-2xl">{desc}</p>
    </div>
  </div>
);

export default HowItWorksPage;

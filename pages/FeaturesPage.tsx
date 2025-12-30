
import React from 'react';
import { Link } from 'react-router-dom';

const FeaturesPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-6xl mx-auto py-20 px-6">
        <Link to="/" className="text-indigo-600 font-bold flex items-center mb-10 hover:underline">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
          Back to Home
        </Link>
        
        <div className="max-w-4xl">
          <h1 className="text-6xl font-black text-slate-900 mb-6 tracking-tight">The Future of Learning</h1>
          <p className="text-2xl text-slate-500 mb-16 leading-relaxed">
            Most self-learning efforts fail because they lack the structural integrity of a classroom. MindTrack AI bridges that gap with neural cognitive modeling.
          </p>
        </div>

        {/* Comparison Section */}
        <div className="mb-32">
          <h2 className="text-4xl font-black text-slate-900 mb-12 text-center">The Struggle vs. The Solution</h2>
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* The Struggle Side */}
            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-400 uppercase tracking-[0.3em] text-center mb-8">Traditional Learning</h3>
              <ComparisonCard 
                type="struggle"
                title="Tutorial Hell"
                desc="Watching endless videos without a clear plan or implementation phase. Information goes in but never sticks."
                problem="Decision Paralysis"
              />
              <ComparisonCard 
                type="struggle"
                title="The Forgetting Curve"
                desc="Scientific data shows 70% of new information is lost within 24 hours without structured review sessions."
                problem="Knowledge Decay"
              />
              <ComparisonCard 
                type="struggle"
                title="Learning Isolation"
                desc="When you hit a technical wall, there's no one to ask. You spend hours googling basic concepts."
                problem="Motivation Loss"
              />
            </div>

            {/* The Solution Side */}
            <div className="space-y-6">
              <h3 className="text-xl font-black text-indigo-600 uppercase tracking-[0.3em] text-center mb-8">MindTrack AI</h3>
              <ComparisonCard 
                type="solution"
                title="AI-Synthesized Missions"
                desc="We break down complex roles into Daily Focus Nodes with Theory, Practice, and Project phases."
                solution="Actionable Clarity"
              />
              <ComparisonCard 
                type="solution"
                title="Neural Memory Bridges"
                desc="Our SRS engine identifies fading nodes and triggers automated Spaced Repetition reviews."
                solution="Long-term Retention"
              />
              <ComparisonCard 
                type="solution"
                title="24/7 Neural Mentor"
                desc="Instant text and voice support grounded in your current topic. Never get stuck on a node again."
                solution="Expert Guidance"
              />
            </div>

          </div>
        </div>

        <div className="space-y-20 border-t border-slate-100 pt-20">
          <h2 className="text-4xl font-black text-slate-900 text-center mb-16">Deep Feature Breakdown</h2>
          <Feature 
            title="Dynamic Neural Roadmaps" 
            icon="🗺️"
            description="Our AI doesn't just list topics; it builds a logical progression based on your specific goal. Whether you're learning Cloud Architecture or Digital Painting, the roadmap adapts to the complexity of the subject matter."
          />
          <Feature 
            title="Spaced Repetition & Memory Bridges" 
            icon="🧠"
            description="Leveraging the forgetting curve, MindTrack identifies topics you're likely to forget and generates 'Memory Bridges'—short, context-linked reviews that reconnect past knowledge to your current focus."
          />
          <Feature 
            title="Interactive Voice Mentor" 
            icon="🎙️"
            description="Real-time, low-latency voice chat powered by Gemini Live API. Ask questions about your current task and get human-like spoken guidance instantly. It's like having a senior engineer sitting right next to you."
          />
          <Feature 
            title="Daily Verification Quizzes" 
            icon="🏆"
            description="Every day ends with a high-fidelity quiz generated exclusively from the notes and materials you studied that session. No generic questions—only relevant, challenging assessments of your active learning."
          />
          <Feature 
            title="Consistency Calendar" 
            icon="📅"
            description="A strict activity tracker that marks days as Active or Inactive based on your actual progress. Complete all daily sub-tasks to earn your green badge and maintain your learning streak."
          />
        </div>

        <div className="mt-24 p-12 bg-indigo-600 rounded-[3rem] text-center text-white shadow-2xl shadow-indigo-200">
          <h2 className="text-4xl font-black mb-6">Ready to Experience Masterful Learning?</h2>
          <Link to="/signup" className="inline-block bg-white text-indigo-600 px-10 py-5 rounded-2xl text-xl font-bold hover:bg-slate-50 transition-all shadow-xl">
            Start Your Journey Free
          </Link>
        </div>
      </div>
    </div>
  );
};

const ComparisonCard: React.FC<{ type: 'struggle' | 'solution'; title: string; desc: string; problem?: string; solution?: string }> = ({ type, title, desc, problem, solution }) => (
  <div className={`p-8 rounded-[2.5rem] border-2 transition-all ${type === 'struggle' ? 'bg-slate-50 border-slate-100 hover:border-slate-200' : 'bg-white border-indigo-100 hover:border-indigo-400 shadow-sm'}`}>
    <div className="flex items-center justify-between mb-4">
      <h4 className={`text-xl font-black ${type === 'struggle' ? 'text-slate-700' : 'text-indigo-900'}`}>{title}</h4>
      <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${type === 'struggle' ? 'bg-slate-200 text-slate-500' : 'bg-indigo-100 text-indigo-600'}`}>
        {type === 'struggle' ? 'The Struggle' : 'The Solution'}
      </span>
    </div>
    <p className={`text-sm leading-relaxed mb-6 ${type === 'struggle' ? 'text-slate-500' : 'text-slate-600 font-medium'}`}>{desc}</p>
    <div className="flex items-center space-x-2">
      <span className={`text-xs font-black uppercase tracking-widest ${type === 'struggle' ? 'text-red-400' : 'text-emerald-500'}`}>
        {type === 'struggle' ? 'Problem: ' : 'Impact: '}
      </span>
      <span className="text-xs font-bold text-slate-900">{type === 'struggle' ? problem : solution}</span>
    </div>
  </div>
);

const Feature: React.FC<{ title: string; description: string; icon: string }> = ({ title, description, icon }) => (
  <div className="flex flex-col md:flex-row gap-8 items-start max-w-4xl mx-auto">
    <div className="text-6xl bg-slate-50 p-6 rounded-3xl shrink-0 border border-slate-100 shadow-inner">{icon}</div>
    <div>
      <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">{title}</h3>
      <p className="text-xl text-slate-600 leading-relaxed">{description}</p>
    </div>
  </div>
);

export default FeaturesPage;

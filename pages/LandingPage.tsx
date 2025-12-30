
import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-40 overflow-hidden">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-block px-4 py-2 bg-indigo-50 rounded-full text-indigo-600 font-bold text-sm mb-6 tracking-widest uppercase">
              AI-Powered Personal Accelerator
            </div>
            <h1 className="text-5xl lg:text-8xl font-black text-slate-900 leading-tight mb-8">
              Master Any Skill with <span className="text-indigo-600">Precision</span>.
            </h1>
            <p className="text-xl lg:text-2xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed">
              Stop jumping from tutorial to tutorial. Get a structured roadmap, automated daily schedules, and AI-generated quizzes tailored specifically to your career goals.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link to="/signup" className="w-full sm:w-auto bg-indigo-600 text-white px-10 py-5 rounded-2xl text-xl font-bold hover:bg-indigo-700 shadow-2xl shadow-indigo-200 transition-all transform hover:-translate-y-1 active:scale-95">
                Get Started Free
              </Link>
              <Link to="/login" className="w-full sm:w-auto bg-white text-slate-900 border-2 border-slate-100 px-10 py-5 rounded-2xl text-xl font-bold hover:bg-slate-50 transition-all">
                Login
              </Link>
            </div>
          </div>
        </div>
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none opacity-50">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-400/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-400/10 blur-[120px] rounded-full"></div>
        </div>
      </section>

      {/* Problems Solved */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl lg:text-5xl font-black text-slate-900 mb-6">Built for Serious Learners</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">Traditional learning is chaotic. We bring scientific structure to your growth using advanced AI modeling.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {[
              { title: "Dynamic Roadmaps", desc: "AI builds a structured path for any role, from Web Dev to Data Science.", icon: "🗺️" },
              { title: "Adaptive Scheduling", desc: "Missed a day? Our tracker shifts tasks automatically to keep you on course.", icon: "📅" },
              { title: "Progress Analytics", desc: "Visual calendar and streaks keep your motivation levels at an all-time high.", icon: "📈" },
              { title: "Knowledge Checks", desc: "Daily AI-generated quizzes test what you learned that specific day.", icon: "🧠" }
            ].map((item, i) => (
              <div key={i} className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl hover:border-indigo-100 transition-all group">
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform inline-block">{item.icon}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                <p className="text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/features" className="text-indigo-600 font-black text-lg hover:underline flex items-center justify-center space-x-2">
              <span>Explore All Features</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Summary */}
      <section id="how-it-works" className="py-24">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl lg:text-5xl font-black text-slate-900 text-center mb-20">The 4-Step Journey</h2>
          <div className="grid md:grid-cols-4 gap-16 mb-20">
            {[
              { step: "01", title: "Set Goal", desc: "Define your dream role and daily study capacity." },
              { step: "02", title: "Generate", desc: "AI synthesizes a high-fidelity roadmap mission." },
              { step: "03", title: "Execute", desc: "Complete daily phases: Theory, Practice, and Projects." },
              { step: "04", title: "Master", desc: "Track performance and solidify knowledge via assessments." }
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="text-[120px] font-black text-slate-50 absolute -top-16 -left-8 z-0 transition-colors group-hover:text-indigo-50">{item.step}</div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-black text-slate-900 mb-4">{item.title}</h3>
                  <p className="text-slate-500 text-lg leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/how-it-works" className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl">
              Learn Exactly How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-slate-950 text-slate-500 border-t border-slate-900">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              </div>
              <span className="text-white font-black text-2xl tracking-tight">MindTrack AI</span>
            </div>
            <p className="text-sm">Empowering self-learners through cognitive intelligence.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            <a href="#" className="hover:text-white transition-colors font-medium">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors font-medium">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors font-medium">Contact Support</a>
          </div>
          <div className="text-sm">
            © {new Date().getFullYear()} MindTrack AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

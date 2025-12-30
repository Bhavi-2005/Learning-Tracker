
import React from 'react';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <Link to="/" className="flex items-center space-x-2">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <span className="text-xl font-bold text-slate-900 tracking-tight">MindTrack AI</span>
      </Link>
      
      <div className="hidden md:flex items-center space-x-8">
        <Link to="/features" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Features</Link>
        <Link to="/how-it-works" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">How it Works</Link>
      </div>

      <div className="flex items-center space-x-4">
        <Link to="/login" className="text-slate-700 font-medium px-4 py-2 hover:text-indigo-600 transition-colors">Login</Link>
        <Link to="/signup" className="bg-indigo-600 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg">
          Sign Up Free
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;

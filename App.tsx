
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { storageService } from './services/storage';
import { User } from './types';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import Tracker from './pages/Tracker';
import CalendarView from './pages/CalendarView';
import FeaturesPage from './pages/FeaturesPage';
import HowItWorksPage from './pages/HowItWorksPage';
import HistoryPage from './pages/HistoryPage';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = storageService.getSession();
  if (!user) return <Navigate to="/login" />;
  if (!user.onboardingCompleted && window.location.hash !== '#/onboarding') {
    return <Navigate to="/onboarding" />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(storageService.getSession());

  useEffect(() => {
    const interval = setInterval(() => {
      const user = storageService.getSession();
      if (JSON.stringify(user) !== JSON.stringify(currentUser)) {
        setCurrentUser(user);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogout = () => {
    storageService.setSession(null);
    setCurrentUser(null);
    window.location.hash = '/';
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        {currentUser ? (
          <div className="flex h-screen overflow-hidden">
            <Sidebar onLogout={handleLogout} />
            <main className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-8">
              <Routes>
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                <Route path="/tracker" element={<PrivateRoute><Tracker /></PrivateRoute>} />
                <Route path="/calendar" element={<PrivateRoute><CalendarView /></PrivateRoute>} />
                <Route path="/history" element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </main>
          </div>
        ) : (
          <>
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/login" element={<LoginPage onLogin={setCurrentUser} />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </div>
          </>
        )}
      </div>
    </HashRouter>
  );
};

export default App;

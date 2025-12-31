
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Layout, Target, Calendar, Award, Compass, Plus, Menu, X, History, Box, User as UserIcon, LogOut } from 'lucide-react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from './firebase';
import VisionBoard from './components/VisionBoard';
import Dashboard from './components/Dashboard';
import WeeklyScorecard from './components/WeeklyScorecard';
import SessionSetup from './components/SessionSetup';
import SessionHistory from './components/SessionHistory';
import MiscProjects from './components/MiscProjects';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';
import { Clock } from './components/Clock';
import { AppData, Session, MiscGoal } from './types';
import { INITIAL_DATA } from './constants';

const LOGO_URL = "https://storage.googleapis.com/aiappstudio/El-Nonso%20logo%20blue%20(1).png";

const SidebarLink = ({ to, icon: Icon, label, active, onClick }: { to: string, icon: any, label: string, active: boolean, onClick?: () => void }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      active 
        ? 'bg-[#001f3f] text-[#FFD700] shadow-lg shadow-amber-100' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    <Icon size={20} className={active ? 'text-[#FFD700]' : ''} />
    <span className="font-medium">{label}</span>
  </Link>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('velocity_data');
    if (!saved) return INITIAL_DATA;
    const parsed = JSON.parse(saved);
    if (!parsed.miscGoals) parsed.miscGoals = [];
    return parsed;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      // Only set the user if they have verified their email
      if (u && u.emailVerified) {
        setUser(u);
      } else {
        setUser(null);
      }
      setInitializing(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('velocity_data', JSON.stringify(data));
  }, [data]);

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#001f3f] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img src={LOGO_URL} alt="Logo" className="h-16 w-auto animate-pulse" />
          <p className="text-[#FFD700] font-bold tracking-widest text-xs uppercase">Initializing El Nonso Goal Tracker</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const activeSession = data.sessions.find(s => s.active);

  const updateVision = (vision: AppData['vision']) => {
    setData(prev => ({ ...prev, vision }));
  };

  const createSession = (session: Session) => {
    setData(prev => ({
      ...prev,
      sessions: [...prev.sessions.map(s => ({ ...s, active: false })), session]
    }));
  };

  const updateSession = (updatedSession: Session) => {
    setData(prev => ({
      ...prev,
      sessions: prev.sessions.map(s => s.id === updatedSession.id ? updatedSession : s)
    }));
  };

  const deleteSession = (sessionId: string) => {
    if (window.confirm('Are you sure you want to delete this cycle permanently? This cannot be undone.')) {
      setData(prev => ({
        ...prev,
        sessions: prev.sessions.filter(s => s.id !== sessionId)
      }));
    }
  };

  const updateMiscGoals = (miscGoals: MiscGoal[]) => {
    setData(prev => ({ ...prev, miscGoals }));
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <HashRouter>
      <div className="flex min-h-screen bg-slate-50">
        {/* Mobile Header / Hamburger Trigger */}
        <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-30 flex items-center justify-between px-6">
          <Link to="/" onClick={closeSidebar} className="flex items-center space-x-2">
            <img src={LOGO_URL} alt="Logo" className="h-8 w-auto" />
            <span className="font-bold text-slate-900">El Nonso Goal Tracker</span>
          </Link>
          <div className="flex items-center gap-4">
            <Clock />
            <button 
              onClick={toggleSidebar}
              className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 rounded-lg"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Backdrop for mobile */}
        {isSidebarOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
            onClick={closeSidebar}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed top-0 bottom-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col z-50 transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:z-10
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <Link to="/" onClick={closeSidebar} className="flex items-center space-x-2 group">
                <div className="group-hover:scale-105 transition-transform">
                  <img src={LOGO_URL} alt="Logo" className="h-10 w-auto" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-[#001f3f]">El Nonso Goal Tracker</h1>
              </Link>
              <button onClick={closeSidebar} className="lg:hidden p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white shadow-sm shrink-0 border border-slate-200">
                <img src={user.photoURL || ''} alt="User" className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{user.displayName || "Performance User"}</p>
                <p className="text-[10px] text-slate-400 truncate">Tier: Visionary</p>
              </div>
            </div>
            
            <nav className="space-y-2 flex-1">
              <SidebarNavLink to="/" icon={Compass} label="Dashboard" onClick={closeSidebar} />
              <SidebarNavLink to="/vision" icon={Target} label="Vision & Goals" onClick={closeSidebar} />
              <SidebarNavLink to="/misc" icon={Box} label="Misc Projects" onClick={closeSidebar} />
              <SidebarNavLink to="/scorecard" icon={Calendar} label="Weekly Scorecard" onClick={closeSidebar} />
              <SidebarNavLink to="/history" icon={History} label="Session History" onClick={closeSidebar} />
              <SidebarNavLink to="/profile" icon={UserIcon} label="My Profile" onClick={closeSidebar} />
            </nav>

            <div className="mt-auto space-y-4 pt-6 border-t border-slate-100">
              <div className="hidden lg:block mb-4">
                <Clock />
              </div>
              {!activeSession ? (
                <Link 
                  to="/setup" 
                  onClick={closeSidebar}
                  className="flex items-center justify-center space-x-2 w-full bg-[#001f3f] text-[#FFD700] py-3 rounded-xl font-medium hover:opacity-90 transition-all shadow-md"
                >
                  <Plus size={18} />
                  <span>New Session</span>
                </Link>
              ) : (
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <p className="text-xs font-semibold text-blue-900 uppercase tracking-wider mb-1">Active Cycle</p>
                  <p className="text-sm font-bold text-slate-900">Session #{(data.sessions.indexOf(activeSession) + 1)}</p>
                  <div className="mt-2 h-1.5 w-full bg-blue-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#001f3f]" style={{ width: `${(activeSession.weeklyScores.length / 12) * 100}%` }}></div>
                  </div>
                </div>
              )}
              <button 
                onClick={() => signOut(auth)}
                className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors w-full px-4"
              >
                <LogOut size={14} />
                <span>Logout Session</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 pt-24 lg:pt-8 lg:ml-64 px-4 sm:px-8 pb-12`}>
          <Routes>
            <Route path="/" element={<Dashboard activeSession={activeSession} onUpdateSession={updateSession} />} />
            <Route path="/vision" element={<VisionBoard vision={data.vision} onSave={updateVision} />} />
            <Route path="/misc" element={<MiscProjects goals={data.miscGoals} onUpdate={updateMiscGoals} />} />
            <Route path="/scorecard" element={<WeeklyScorecard session={activeSession} onUpdate={updateSession} />} />
            <Route path="/history" element={<SessionHistory sessions={data.sessions} onUpdate={updateSession} onDelete={deleteSession} />} />
            <Route path="/setup" element={<SessionSetup onComplete={createSession} />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/achievements" element={<div className="text-center py-20 text-slate-400">Coming soon: Detailed analytics and historical achievements view.</div>} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

const SidebarNavLink = ({ to, icon, label, onClick }: { to: string, icon: any, label: string, onClick?: () => void }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return <SidebarLink to={to} icon={icon} label={label} active={isActive} onClick={onClick} />;
};

export default App;
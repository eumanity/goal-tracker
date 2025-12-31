
import React, { useRef, useState } from 'react';
import { Session, Goal, Tactic, CategoryType } from '../types';
import { CATEGORIES, CATEGORY_COLORS } from '../constants';
import { TrendingUp, CheckCircle, Clock as ClockIcon, AlertCircle, Download, FileImage, Loader2, Target, Box, Calendar, History, ArrowRight, Settings, Save, X, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';
import { toPng } from 'html-to-image';
import { Clock } from './Clock';

interface Props {
  activeSession?: Session;
  onUpdateSession?: (session: Session) => void;
}

const Dashboard: React.FC<Props> = ({ activeSession, onUpdateSession }) => {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedGoals, setEditedGoals] = useState<Goal[]>(activeSession?.goals || []);

  const avgScore = activeSession?.weeklyScores?.length
    ? Math.round(activeSession.weeklyScores.reduce((acc, curr) => acc + curr.score, 0) / activeSession.weeklyScores.length)
    : 0;
  const totalGoals = activeSession?.goals?.length || 0;

  const handleDownloadImage = async () => {
    if (!exportRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(exportRef.current, {
        backgroundColor: '#f8fafc',
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `El-Nonso-Goal-Tracker-Plan-${new Date().toISOString().split('T')[0]}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const toggleEditMode = () => {
    if (!isEditing) {
      setEditedGoals(activeSession?.goals || []);
    }
    setIsEditing(!isEditing);
  };

  const saveEditedGoals = () => {
    if (activeSession && onUpdateSession) {
      onUpdateSession({ ...activeSession, goals: editedGoals });
      setIsEditing(false);
    }
  };

  const updateGoalField = (id: string, field: keyof Goal, value: any) => {
    setEditedGoals(prev => prev.map(g => g.id === id ? { ...g, [field]: value } : g));
  };

  const addTacticToGoal = (goalId: string, description: string) => {
    if (!description.trim()) return;
    setEditedGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const newTactic: Tactic = { id: crypto.randomUUID(), description, completedWeeks: [] };
        return { ...g, tactics: [...g.tactics, newTactic] };
      }
      return g;
    }));
  };

  const removeTacticFromGoal = (goalId: string, tacticId: string) => {
    setEditedGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        return { ...g, tactics: g.tactics.filter(t => t.id !== tacticId) };
      }
      return g;
    }));
  };

  const quickLinks = [
    { title: '2026 Vision', desc: 'Define your long-term destination.', path: '/vision', icon: Target, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { title: 'Misc Projects', desc: 'Track YouTube and side goals.', path: '/misc', icon: Box, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: 'Weekly Scorecard', desc: 'Check off your weekly tactics.', path: '/scorecard', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Session History', desc: 'Review and compare past cycles.', path: '/history', icon: History, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="space-y-10 pb-10">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h2 className="text-3xl font-bold text-[#001f3f]">Dashboard</h2>
          <p className="text-slate-500 mt-1">"The 12 Week Year: Own your time, own your life."</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="hidden sm:block">
            <Clock />
          </div>
          {activeSession && (
            <div className="flex items-center gap-3 no-print flex-1 sm:flex-none">
              <button
                onClick={toggleEditMode}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 ${isEditing ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-white border border-slate-200 text-[#001f3f]'}`}
              >
                {isEditing ? <X size={18} /> : <Settings size={18} />}
                <span>{isEditing ? 'Cancel' : 'Manage'}</span>
              </button>
              <button
                onClick={handleDownloadImage}
                disabled={isExporting}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-[#001f3f] font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                {isExporting ? <Loader2 size={18} className="animate-spin" /> : <FileImage size={18} />}
                <span>Image</span>
              </button>
              <button
                onClick={handlePrintPdf}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-[#001f3f] text-[#FFD700] rounded-xl font-bold hover:opacity-90 transition-all shadow-md active:scale-95"
              >
                <Download size={18} />
                <span>PDF</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Quick Access Feature Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {quickLinks.map((link) => (
          <Link
            key={link.title}
            to={link.path}
            className="group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-[#001f3f] hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <div className={`p-3 rounded-xl w-fit mb-4 transition-transform group-hover:scale-110 ${link.bg} ${link.color}`}>
                <link.icon size={24} />
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-[#001f3f]">{link.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{link.desc}</p>
            </div>
            <div className="mt-4 flex items-center text-xs font-bold text-[#001f3f] opacity-0 group-hover:opacity-100 transition-opacity">
              <span>Enter Section</span>
              <ArrowRight size={14} className="ml-1" />
            </div>
          </Link>
        ))}
      </section>

      {!activeSession ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-center max-w-2xl mx-auto px-6">
          <div className="bg-blue-50 p-6 rounded-full text-[#001f3f] mb-6">
            <Calendar size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">No Active 12-Week Session</h2>
          <p className="text-slate-500 mt-4 leading-relaxed max-w-sm">
            Ready to accomplish more in 12 weeks than most do in 12 months? Start your high-performance cycle now.
          </p>
          <Link
            to="/setup"
            className="mt-8 bg-[#001f3f] text-[#FFD700] px-10 py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-xl shadow-amber-50 inline-block"
          >
            Launch New Session
          </Link>
        </div>
      ) : (
        <div ref={exportRef} className="space-y-8 p-1 sm:p-0">
          {/* Print Only Header */}
          <div className="print-only mb-8 text-center">
              <h1 className="text-4xl font-black text-[#001f3f]">EL NONSO GOAL TRACKER</h1>
              <p className="text-slate-500 mt-2">Personal Execution Plan • Week {activeSession.weeklyScores.length + 1}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <TrendingUp size={80} className="text-[#001f3f]" />
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="p-2 bg-blue-50 text-[#001f3f] rounded-lg"><TrendingUp size={20} /></span>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Score</span>
              </div>
              <p className="text-slate-500 font-medium text-sm">Execution Avg</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{avgScore}%</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <CheckCircle size={80} className="text-emerald-600" />
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><CheckCircle size={20} /></span>
              </div>
              <p className="text-slate-500 font-medium text-sm">Active Goals</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{totalGoals}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sm:col-span-2 lg:col-span-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <ClockIcon size={80} className="text-amber-600" />
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="p-2 bg-amber-100 text-amber-600 rounded-lg"><ClockIcon size={20} /></span>
              </div>
              <p className="text-slate-500 font-medium text-sm">Current Timeline</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">Week {activeSession.weeklyScores.length + 1} <span className="text-lg text-slate-400 font-medium">/ 12</span></p>
            </div>
          </div>

          {isEditing ? (
            <div className="bg-white p-8 rounded-2xl border border-amber-200 shadow-xl shadow-amber-50 space-y-8 animate-in zoom-in-95 duration-200 no-print">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Settings className="text-[#001f3f]" />
                    Manage Active Plan
                  </h3>
                  <p className="text-sm text-slate-500">Refine your strategy without resetting your 12-week progress.</p>
                </div>
                <button
                  onClick={saveEditedGoals}
                  className="flex items-center gap-2 bg-[#001f3f] text-[#FFD700] px-6 py-3 rounded-xl font-bold hover:opacity-90 shadow-md"
                >
                  <Save size={18} />
                  <span>Update Plan</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {editedGoals.map(goal => (
                  <div key={goal.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1 ml-1">Goal Title</label>
                        <input
                          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#001f3f] outline-none"
                          value={goal.title}
                          onChange={(e) => updateGoalField(goal.id, 'title', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1 ml-1">Category</label>
                        <select
                          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#001f3f] outline-none bg-white"
                          value={goal.category}
                          onChange={(e) => updateGoalField(goal.id, 'category', e.target.value)}
                        >
                          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1 ml-1">Weekly Tactics</label>
                      {goal.tactics.map(t => (
                        <div key={t.id} className="flex items-center gap-2 group">
                          <input
                            className="flex-1 px-4 py-2 rounded-lg bg-white border border-slate-100 text-sm outline-none focus:ring-1 focus:ring-[#001f3f]"
                            value={t.description}
                            onChange={(e) => {
                              const newTactics = goal.tactics.map(tact => tact.id === t.id ? { ...tact, description: e.target.value } : tact);
                              updateGoalField(goal.id, 'tactics', newTactics);
                            }}
                          />
                          <button 
                            onClick={() => removeTacticFromGoal(goal.id, t.id)}
                            className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          placeholder="Add new tactic..."
                          className="flex-1 px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm outline-none focus:ring-1 focus:ring-[#001f3f]"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              addTacticToGoal(goal.id, e.currentTarget.value);
                              e.currentTarget.value = '';
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm no-print">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <TrendingUp size={20} className="text-[#001f3f]" />
                  Execution Trend
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activeSession.weeklyScores}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#001f3f" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#001f3f" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="weekNumber" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        labelFormatter={(v) => `Week ${v}`}
                      />
                      <Area type="monotone" dataKey="score" stroke="#001f3f" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                {activeSession.weeklyScores.length === 0 && (
                  <div className="flex items-center space-x-2 text-slate-400 justify-center h-[300px] -mt-[300px] relative pointer-events-none">
                    <AlertCircle size={18} />
                    <span>Log your first week to see progress</span>
                  </div>
                )}
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-[#001f3f]" />
                    <span>Weekly Tactics</span>
                  </div>
                </h3>
                <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                  {activeSession.goals.map((goal) => (
                    <div key={goal.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-2 group">
                      <div className="flex justify-between items-start">
                        <span className={`text-[10px] font-bold uppercase tracking-wider text-[#001f3f] bg-blue-50 px-2 py-0.5 rounded transition-colors group-hover:bg-[#001f3f] group-hover:text-[#FFD700] ${CATEGORY_COLORS[goal.category]}`}>{goal.category}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 group-hover:text-[#001f3f] transition-colors">{goal.title}</h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                        {goal.tactics.slice(0, 3).map((t) => (
                          <li key={t.id} className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${t.completedWeeks.includes(activeSession.weeklyScores.length + 1) ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                            <span className="truncate">{t.description}</span>
                          </li>
                        ))}
                        {goal.tactics.length > 3 && (
                          <li className="text-[10px] text-slate-400 font-bold uppercase">+ {goal.tactics.length - 3} more</li>
                        )}
                      </ul>
                    </div>
                  ))}
                  {activeSession.goals.length === 0 && (
                      <div className="text-center py-10 text-slate-400 italic">
                          Define your goals in the setup page.
                      </div>
                  )}
                </div>
                <Link to="/scorecard" className="block text-center py-4 bg-[#001f3f] text-[#FFD700] rounded-xl font-bold hover:opacity-90 transition-all mt-6 shadow-lg no-print">
                  Go to Weekly Scorecard
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
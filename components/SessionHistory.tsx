
import React, { useState, useMemo } from 'react';
import { Session } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { Calendar, ChevronRight, ArrowLeft, TrendingUp, Target, ListChecks, History, Trash2, Archive, Inbox, Eye, EyeOff, Search, X, BarChart2, Layers } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

interface Props {
  sessions: Session[];
  onUpdate: (session: Session) => void;
  onDelete: (sessionId: string) => void;
}

const SessionHistory: React.FC<Props> = ({ sessions, onUpdate, onDelete }) => {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedSession = sessions.find(s => s.id === selectedSessionId);

  const calculateAvgScore = (session: Session) => {
    if (session.weeklyScores.length === 0) return 0;
    const total = session.weeklyScores.reduce((acc, curr) => acc + curr.score, 0);
    return Math.round(total / session.weeklyScores.length);
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return 'Unknown Date';
    }
  };

  const toggleArchive = (e: React.MouseEvent, session: Session) => {
    e.stopPropagation();
    onUpdate({ ...session, archived: !session.archived });
  };

  const handleDelete = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    onDelete(sessionId);
    if (selectedSessionId === sessionId) setSelectedSessionId(null);
  };

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const matchesArchive = !!session.archived === showArchived;
      if (!matchesArchive) return false;

      if (!searchQuery.trim()) return true;

      const query = searchQuery.toLowerCase();
      return session.goals.some(goal => 
        goal.title.toLowerCase().includes(query) || 
        goal.description.toLowerCase().includes(query)
      );
    });
  }, [sessions, showArchived, searchQuery]);

  const toggleComparison = (id: string) => {
    setComparisonIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Prepare comparison data
  const comparisonData = useMemo(() => {
    if (comparisonIds.length === 0 && !selectedSession) return [];
    
    const weeks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const targetIds = selectedSessionId ? [selectedSessionId, ...comparisonIds] : comparisonIds;
    const uniqueIds = Array.from(new Set(targetIds));

    return weeks.map(w => {
      const point: any = { week: w };
      uniqueIds.forEach(id => {
        const sess = sessions.find(s => s.id === id);
        if (sess) {
          const score = sess.weeklyScores.find(ws => ws.weekNumber === w)?.score;
          point[`session_${id}`] = score;
        }
      });
      return point;
    });
  }, [comparisonIds, selectedSessionId, sessions]);

  const COLORS = ['#001f3f', '#FFD700', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

  if (selectedSessionId && selectedSession) {
    const avgScore = calculateAvgScore(selectedSession);

    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
        <header className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => {
                setSelectedSessionId(null);
                setComparisonIds([]);
              }}
              className="p-2 hover:bg-white rounded-xl transition-colors text-slate-500 hover:text-[#001f3f] border border-transparent hover:border-slate-200"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-[#001f3f]">Cycle Analysis</h2>
              <p className="text-slate-500 text-sm">Session started on {formatDate(selectedSession.startDate)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => toggleArchive(e, selectedSession)}
              className="p-2 bg-white text-slate-500 border border-slate-200 rounded-xl hover:text-[#001f3f] transition-colors"
              title={selectedSession.archived ? "Unarchive" : "Archive"}
            >
              <Archive size={20} />
            </button>
            <button
              onClick={(e) => handleDelete(e, selectedSession.id)}
              className="p-2 bg-white text-slate-500 border border-slate-200 rounded-xl hover:text-rose-600 transition-colors"
              title="Delete Permanently"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <TrendingUp size={24} className="text-[#001f3f] mb-2" />
            <p className="text-slate-500 font-medium text-xs uppercase tracking-wider">Avg Score</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{avgScore}%</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <Target size={24} className="text-[#001f3f] mb-2" />
            <p className="text-slate-500 font-medium text-xs uppercase tracking-wider">Strategic Goals</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{selectedSession.goals.length}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <History size={24} className="text-[#001f3f] mb-2" />
            <p className="text-slate-500 font-medium text-xs uppercase tracking-wider">Cycle Weeks</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{selectedSession.weeklyScores.length}/12</p>
          </div>
        </div>

        {/* Comparison Engine */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers size={20} className="text-[#001f3f]" />
              Comparative Execution Trend
            </h3>
            <div className="flex flex-wrap gap-2">
              {sessions.filter(s => s.id !== selectedSessionId).slice(0, 4).map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => toggleComparison(s.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                    comparisonIds.includes(s.id)
                      ? 'bg-[#001f3f] text-[#FFD700] border-[#001f3f]'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                   + {formatDate(s.startDate)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} label={{ value: 'Week Number', position: 'insideBottom', offset: -5, fontSize: 10 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value, name) => [value + '%', 'Session']}
                />
                <Legend iconType="circle" />
                <Line 
                  type="monotone" 
                  dataKey={`session_${selectedSessionId}`} 
                  name="Current Session" 
                  stroke={COLORS[0]} 
                  strokeWidth={4} 
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} 
                  activeDot={{ r: 8 }}
                />
                {comparisonIds.map((id, idx) => (
                  <Line 
                    key={id}
                    type="monotone" 
                    dataKey={`session_${id}`} 
                    name={`Session ${formatDate(sessions.find(s => s.id === id)?.startDate || '')}`}
                    stroke={COLORS[(idx + 1) % COLORS.length]} 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <ListChecks className="text-[#001f3f]" />
            <span>Session Roadmap</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedSession.goals.map(goal => (
              <div key={goal.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${CATEGORY_COLORS[goal.category]}`}>
                    {goal.category}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 truncate">{goal.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{goal.tactics.length} defined weekly tactics</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <header className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-[#001f3f]">Strategic History</h2>
            <p className="text-slate-500 mt-2">Manage your historical execution and archival cycles.</p>
          </div>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl border transition-all font-medium text-sm self-start sm:self-auto ${
              showArchived 
                ? 'bg-amber-50 border-amber-200 text-amber-700' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {showArchived ? <Eye size={18} /> : <EyeOff size={18} />}
            <span>{showArchived ? 'Active Cycles' : 'Archived Cycles'}</span>
          </button>
        </div>

        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#001f3f] transition-colors">
            <Search size={20} />
          </div>
          <input
            type="text"
            placeholder="Search goal titles or keywords..."
            className="w-full pl-12 pr-12 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#001f3f] focus:border-transparent shadow-sm transition-all text-slate-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </header>

      <div className="space-y-4">
        {filteredSessions.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="bg-slate-100 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <History size={32} />
            </div>
            <p className="text-slate-500 font-medium">No results found.</p>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or completing your current session.</p>
          </div>
        ) : (
          filteredSessions.slice().reverse().map((session) => {
            const avg = calculateAvgScore(session);
            return (
              <button
                key={session.id}
                onClick={() => setSelectedSessionId(session.id)}
                className="w-full text-left bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#001f3f] hover:shadow-lg transition-all group flex items-center justify-between"
              >
                <div className="flex items-center space-x-6">
                  <div className={`p-4 rounded-2xl ${session.active ? 'bg-[#001f3f] text-[#FFD700] shadow-lg shadow-amber-50' : 'bg-slate-100 text-slate-400'}`}>
                    <BarChart2 size={24} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 truncate">12-Week Performance Cycle</h3>
                      {session.active && (
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-emerald-200">Active</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">{formatDate(session.startDate)} — Week {session.weeklyScores.length}/12</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4 sm:space-x-12 shrink-0">
                  <div className="text-right hidden md:block">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Execution</p>
                    <p className={`text-xl font-bold ${avg >= 85 ? 'text-emerald-600' : 'text-slate-700'}`}>{avg}%</p>
                  </div>
                  <ChevronRight className="text-slate-300 group-hover:text-[#001f3f] transition-all" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SessionHistory;

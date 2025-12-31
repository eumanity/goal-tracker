
import React, { useState, useEffect } from 'react';
import { Session, Tactic, Goal } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle, Trophy, Sparkles, Loader2, Plus, Trash2, Edit3, X } from 'lucide-react';
import { getWeeklyMotivation } from '../services/geminiService';

interface Props {
  session?: Session;
  onUpdate: (session: Session) => void;
}

const WeeklyScorecard: React.FC<Props> = ({ session, onUpdate }) => {
  const [selectedWeek, setSelectedWeek] = useState(session ? Math.min(12, session.weeklyScores.length + 1) : 1);
  const [motivation, setMotivation] = useState('');
  const [loadingMotivation, setLoadingMotivation] = useState(false);
  const [newTacticInputs, setNewTacticInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (session && session.weeklyScores.length > 0 && selectedWeek === 1 && session.weeklyScores.length < 12) {
        setSelectedWeek(session.weeklyScores.length + 1);
    }
  }, [session?.id]);

  if (!session) return null;

  const toggleTactic = (goalId: string, tacticId: string) => {
    const updatedGoals = session.goals.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          tactics: g.tactics.map(t => {
            if (t.id === tacticId) {
              const isCompleted = t.completedWeeks.includes(selectedWeek);
              return {
                ...t,
                completedWeeks: isCompleted
                  ? t.completedWeeks.filter(w => w !== selectedWeek)
                  : [...t.completedWeeks, selectedWeek]
              };
            }
            return t;
          })
        };
      }
      return g;
    });

    onUpdate({ ...session, goals: updatedGoals });
  };

  const handleAddTactic = (goalId: string) => {
    const description = newTacticInputs[goalId]?.trim();
    if (!description) return;

    const newTactic: Tactic = {
      id: crypto.randomUUID(),
      description,
      completedWeeks: []
    };

    const updatedGoals = session.goals.map(g => {
      if (g.id === goalId) {
        return { ...g, tactics: [...g.tactics, newTactic] };
      }
      return g;
    });

    onUpdate({ ...session, goals: updatedGoals });
    setNewTacticInputs(prev => ({ ...prev, [goalId]: '' }));
  };

  const handleDeleteTactic = (goalId: string, tacticId: string) => {
    const updatedGoals = session.goals.map(g => {
      if (g.id === goalId) {
        return { ...g, tactics: g.tactics.filter(t => t.id !== tacticId) };
      }
      return g;
    });
    onUpdate({ ...session, goals: updatedGoals });
  };

  const calculateWeekScore = (week: number) => {
    let totalTactics = 0;
    let completedTactics = 0;
    session.goals.forEach(g => {
      g.tactics.forEach(t => {
        totalTactics++;
        if (t.completedWeeks.includes(week)) {
          completedTactics++;
        }
      });
    });
    return totalTactics === 0 ? 0 : Math.round((completedTactics / totalTactics) * 100);
  };

  const currentScore = calculateWeekScore(selectedWeek);

  const completeWeek = async () => {
    const weekScore: { weekNumber: number; score: number; reflection: string } = {
      weekNumber: selectedWeek,
      score: currentScore,
      reflection: ''
    };

    const newScores = [...session.weeklyScores.filter(s => s.weekNumber !== selectedWeek), weekScore].sort((a, b) => a.weekNumber - b.weekNumber);
    
    setLoadingMotivation(true);
    const text = await getWeeklyMotivation(currentScore, session.goals.map(g => g.title));
    setMotivation(text);
    setLoadingMotivation(false);

    onUpdate({ ...session, weeklyScores: newScores });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full sm:w-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#001f3f] whitespace-nowrap">Weekly Execution</h2>
          <div className="flex items-center space-x-2 bg-white p-1 rounded-xl border border-slate-200 w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={() => setSelectedWeek(w => Math.max(1, w - 1))}
              className="p-1 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="px-4 font-bold text-slate-700">Week {selectedWeek}</span>
            <button
              onClick={() => setSelectedWeek(w => Math.min(12, w + 1))}
              className="p-1 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        <div className={`px-6 py-3 rounded-2xl border font-bold text-lg sm:text-xl flex items-center space-x-3 transition-all w-full sm:w-auto justify-center shadow-sm ${
          currentScore >= 85 ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-amber-50 text-amber-600 border-amber-200'
        }`}>
          <Trophy size={20} className="sm:w-6 sm:h-6" />
          <span>Week Score: {currentScore}%</span>
        </div>
      </header>

      {motivation && (
        <div className="bg-[#001f3f] text-[#FFD700] p-6 rounded-2xl shadow-xl shadow-amber-50 animate-in zoom-in-95 duration-300 relative overflow-hidden">
          <div className="relative z-10 flex items-start space-x-4">
            <Sparkles className="shrink-0 mt-1" />
            <p className="font-medium leading-relaxed italic text-sm sm:text-base">"{motivation}"</p>
          </div>
          <button 
            onClick={() => setMotivation('')}
            className="absolute top-2 right-2 text-white/40 hover:text-white"
          >
            <X size={16} />
          </button>
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
        </div>
      )}

      <div className="space-y-6">
        {session.goals.map(goal => (
          <div key={goal.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group/goal">
            <div className={`px-4 sm:px-6 py-3 border-b border-slate-100 flex justify-between items-center ${CATEGORY_COLORS[goal.category]}`}>
              <div className="flex items-center gap-3">
                 <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest opacity-60">{goal.category}</span>
                 <h4 className="font-bold text-sm sm:text-base truncate">{goal.title}</h4>
              </div>
              <span className="text-[10px] font-bold bg-white/40 px-2 py-0.5 rounded-full">{goal.tactics.length} Items</span>
            </div>
            
            <div className="p-4 sm:p-6 space-y-4">
              <div className="space-y-3">
                {goal.tactics.map(tactic => {
                  const isCompleted = tactic.completedWeeks.includes(selectedWeek);
                  return (
                    <div key={tactic.id} className="flex items-center gap-3 group/tactic">
                      <button
                        onClick={() => toggleTactic(goal.id, tactic.id)}
                        className="flex items-start space-x-4 flex-1 text-left"
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={24} />
                        ) : (
                          <Circle className="text-slate-200 group-hover:text-amber-400 transition-colors shrink-0 mt-0.5" size={24} />
                        )}
                        <span className={`flex-1 font-medium text-sm sm:text-base transition-all ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                          {tactic.description}
                        </span>
                      </button>
                      <button
                        onClick={() => handleDeleteTactic(goal.id, tactic.id)}
                        className="p-1.5 text-slate-300 hover:text-rose-500 opacity-0 group-hover/tactic:opacity-100 transition-all no-print"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Inline Add Tactic for this goal */}
              <div className="pt-2 border-t border-slate-50 mt-4">
                <div className="relative group/input">
                  <input
                    type="text"
                    placeholder={`Add checklist point for ${goal.category.toLowerCase()}...`}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-[#001f3f] transition-all text-sm font-medium text-slate-600"
                    value={newTacticInputs[goal.id] || ''}
                    onChange={(e) => setNewTacticInputs(prev => ({ ...prev, [goal.id]: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTactic(goal.id)}
                  />
                  <Plus className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-[#001f3f]" size={18} />
                  {newTacticInputs[goal.id] && (
                    <button 
                      onClick={() => handleAddTactic(goal.id)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-[#001f3f] text-[#FFD700] rounded-lg text-xs font-bold"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>

              {goal.tactics.length === 0 && !newTacticInputs[goal.id] && (
                <p className="text-slate-400 text-[10px] italic py-1 text-center font-medium">Break your goal into specific weekly actions.</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4 pt-8 pb-12">
        <button
          onClick={completeWeek}
          disabled={loadingMotivation}
          className="flex items-center space-x-3 bg-[#001f3f] text-[#FFD700] px-8 sm:px-12 py-4 sm:py-5 rounded-3xl font-bold hover:opacity-90 transition-all shadow-2xl hover:scale-[1.02] active:scale-95 disabled:opacity-50 w-full sm:w-auto justify-center"
        >
          {loadingMotivation ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={24} />}
          <span>Finalize Week {selectedWeek} Score</span>
        </button>
        <p className="text-xs text-slate-400 font-medium text-center max-w-xs">
          Submitting your score updates your history and generates an AI performance review based on your progress.
        </p>
      </div>
    </div>
  );
};

export default WeeklyScorecard;

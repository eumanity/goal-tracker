
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, CATEGORY_COLORS } from '../constants';
import { CategoryType, Goal, Session, Tactic } from '../types';
import { ArrowRight, ArrowLeft, Trash2, Plus, Wand2, Loader2, CheckCircle, ChevronUp, ChevronDown, GripVertical } from 'lucide-react';
import { generateTacticsForGoal } from '../services/geminiService';

interface Props {
  onComplete: (session: Session) => void;
}

const SessionSetup: React.FC<Props> = ({ onComplete }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryType>(CATEGORIES[0]);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [loadingTactics, setLoadingTactics] = useState(false);

  const addGoal = () => {
    if (goalTitle.trim()) {
      const newGoal: Goal = {
        id: crypto.randomUUID(),
        category: activeCategory,
        title: goalTitle,
        description: goalDesc,
        tactics: []
      };
      setGoals([...goals, newGoal]);
      setGoalTitle('');
      setGoalDesc('');
    }
  };

  const removeGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const moveGoal = (index: number, direction: 'up' | 'down') => {
    const newGoals = [...goals];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newGoals.length) return;
    
    [newGoals[index], newGoals[targetIndex]] = [newGoals[targetIndex], newGoals[index]];
    setGoals(newGoals);
  };

  const addTactic = (goalId: string, tacticDesc: string) => {
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        const newTactic: Tactic = {
          id: crypto.randomUUID(),
          description: tacticDesc,
          completedWeeks: []
        };
        return { ...g, tactics: [...g.tactics, newTactic] };
      }
      return g;
    }));
  };

  const removeTactic = (goalId: string, tacticId: string) => {
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        return { ...g, tactics: g.tactics.filter(t => t.id !== tacticId) };
      }
      return g;
    }));
  };

  const handleAISuggestions = async (goalId: string, goalTitle: string, category: string) => {
    setLoadingTactics(true);
    const suggestions = await generateTacticsForGoal(goalTitle, category);
    suggestions.forEach((s: { tactic: string }) => addTactic(goalId, s.tactic));
    setLoadingTactics(false);
  };

  const finishSetup = () => {
    const session: Session = {
      id: crypto.randomUUID(),
      startDate: new Date().toISOString(),
      active: true,
      goals,
      weeklyScores: []
    };
    onComplete(session);
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-[#001f3f]">Set Up Your 12 Week Year</h2>
        <div className="flex items-center space-x-2 mt-4">
          {[1, 2].map(s => (
            <div key={s} className={`h-2 flex-1 rounded-full ${step >= s ? 'bg-[#001f3f]' : 'bg-slate-200'}`} />
          ))}
        </div>
      </div>

      {step === 1 ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold mb-6 text-slate-800">Step 1: Define Your 12-Week Goals</h3>
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full border text-sm font-semibold transition-all ${
                      activeCategory === cat 
                        ? CATEGORY_COLORS[cat] + ' scale-105 border-[#001f3f]' 
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#001f3f] outline-none"
                  placeholder="What is your goal?"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                />
                <button
                  onClick={addGoal}
                  disabled={!goalTitle}
                  className="bg-[#001f3f] text-[#FFD700] px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-colors disabled:opacity-50 shadow-md"
                >
                  Add Goal to Cycle
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {goals.map((goal, index) => (
              <div key={goal.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200 shadow-sm group">
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-center">
                    <button 
                      onClick={() => moveGoal(index, 'up')} 
                      disabled={index === 0}
                      className="p-1 text-slate-300 hover:text-[#001f3f] disabled:opacity-0"
                    >
                      <ChevronUp size={16} />
                    </button>
                    <button 
                      onClick={() => moveGoal(index, 'down')} 
                      disabled={index === goals.length - 1}
                      className="p-1 text-slate-300 hover:text-[#001f3f] disabled:opacity-0"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                  <GripVertical size={20} className="text-slate-200" />
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${CATEGORY_COLORS[goal.category]}`}>{goal.category}</span>
                  <span className="font-bold text-slate-900">{goal.title}</span>
                </div>
                <button onClick={() => removeGoal(goal.id)} className="text-slate-400 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            {goals.length === 0 && (
              <div className="text-center py-12 text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">
                No goals added yet. Start by defining what you want to achieve.
              </div>
            )}
          </div>

          <div className="flex justify-end pt-8">
            <button
              onClick={() => setStep(2)}
              disabled={goals.length === 0}
              className="flex items-center space-x-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              <span>Next: Add Tactics</span>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-slate-800">Step 2: Define Weekly Tactics</h3>
            <p className="text-slate-500">Tactics are the daily/weekly actions you will take. If you complete your tactics, you achieve your goals.</p>

            {goals.map(goal => (
              <div key={goal.id} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${CATEGORY_COLORS[goal.category]}`}>{goal.category}</span>
                    <h4 className="text-xl font-bold text-slate-900 mt-2">{goal.title}</h4>
                  </div>
                  <button
                    onClick={() => handleAISuggestions(goal.id, goal.title, goal.category)}
                    disabled={loadingTactics}
                    className="flex items-center space-x-2 text-[#001f3f] font-bold text-sm bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors"
                  >
                    {loadingTactics ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                    <span>AI Suggestions</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {goal.tactics.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                      <span className="text-slate-700">{t.description}</span>
                      <button onClick={() => removeTactic(goal.id, t.id)} className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  
                  <div className="flex space-x-2">
                    <input
                      className="flex-1 px-4 py-2.5 bg-slate-50 border-none focus:ring-2 focus:ring-[#001f3f] outline-none rounded-xl"
                      placeholder="Enter a specific weekly action..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addTactic(goal.id, e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-8">
            <button
              onClick={() => setStep(1)}
              className="flex items-center space-x-2 text-slate-500 hover:text-slate-900 font-bold"
            >
              <ArrowLeft size={20} />
              <span>Back</span>
            </button>
            <button
              onClick={finishSetup}
              className="flex items-center space-x-2 bg-[#001f3f] text-[#FFD700] px-10 py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-xl shadow-amber-50"
            >
              <span>Activate Cycle</span>
              <CheckCircle size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionSetup;

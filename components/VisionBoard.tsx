
import React, { useState } from 'react';
import { UserVision, CategoryType } from '../types';
import { CATEGORIES, CATEGORY_COLORS } from '../constants';
import { Save, Sparkles, Plus, Trash2, ChevronRight } from 'lucide-react';

interface Props {
  vision: UserVision;
  onSave: (vision: UserVision) => void;
}

const VisionBoard: React.FC<Props> = ({ vision, onSave }) => {
  const [longTerm, setLongTerm] = useState(vision.longTerm || "");
  const [categorizedGoals, setCategorizedGoals] = useState<Record<CategoryType, string[]>>(
    vision.categorizedGoals || {
      Health: [], Profession: [], Finances: [], Relationship: [], Social: [], Personal: [], Spiritual: []
    }
  );
  const [newGoalInputs, setNewGoalInputs] = useState<Record<string, string>>({});

  const handleAddGoal = (category: CategoryType) => {
    const text = newGoalInputs[category]?.trim();
    if (text) {
      setCategorizedGoals(prev => ({
        ...prev,
        [category]: [...prev[category], text]
      }));
      setNewGoalInputs(prev => ({ ...prev, [category]: '' }));
    }
  };

  const handleRemoveGoal = (category: CategoryType, index: number) => {
    setCategorizedGoals(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index)
    }));
  };

  const handleSave = () => {
    onSave({ longTerm, categorizedGoals });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#001f3f]">Life Vision</h2>
          <p className="text-slate-500 mt-2">Establish your "why" and general goals for El Nonso's 12-week push.</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center space-x-2 bg-[#001f3f] text-[#FFD700] px-6 py-3 rounded-xl font-bold hover:opacity-95 transition-all shadow-lg shadow-amber-50 w-full sm:w-auto justify-center"
        >
          <Save size={18} />
          <span>Save Vision</span>
        </button>
      </header>

      {/* 2026 Vision Section */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="flex items-center space-x-2 text-amber-600 mb-4">
          <Sparkles size={20} className="text-[#FFD700]" />
          <h3 className="font-bold text-lg uppercase tracking-wider text-[#001f3f]">2026 Vision</h3>
        </div>
        <textarea
          className="w-full h-40 p-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-[#001f3f] focus:bg-white outline-none transition-all text-slate-700 leading-relaxed text-lg"
          placeholder="Paint a vivid picture of your future in 2026..."
          value={longTerm}
          onChange={(e) => setLongTerm(e.target.value)}
        />
      </section>

      {/* Categorized General Goals Sections */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
          <span>General Goals by Segment</span>
          <div className="h-px bg-slate-200 flex-1 ml-4" />
        </h3>
        
        <div className="grid grid-cols-1 gap-6">
          {CATEGORIES.map(category => (
            <div key={category} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className={`px-6 py-4 border-b flex items-center justify-between ${CATEGORY_COLORS[category]}`}>
                <div className="flex items-center space-x-2">
                  <ChevronRight size={18} />
                  <h4 className="font-bold uppercase tracking-widest text-sm">{category}</h4>
                </div>
                <span className="text-xs font-medium opacity-70">{categorizedGoals[category]?.length || 0} Items</span>
              </div>
              
              <div className="p-6 space-y-4">
                {/* Checklist View of General Goals */}
                <div className="space-y-3">
                  {categorizedGoals[category]?.map((goal, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group hover:bg-slate-100 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 rounded-full bg-[#001f3f]" />
                        <span className="text-slate-700 font-medium">{goal}</span>
                      </div>
                      <button
                        onClick={() => handleRemoveGoal(category, idx)}
                        className="p-1 text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {(!categorizedGoals[category] || categorizedGoals[category].length === 0) && (
                    <p className="text-slate-400 text-sm italic py-2">No general goals added for {category}.</p>
                  )}
                </div>

                {/* Add Goal Input */}
                <div className="flex space-x-2 pt-2">
                  <input
                    type="text"
                    className="flex-1 px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-[#001f3f] outline-none transition-all"
                    placeholder={`Add a ${category.toLowerCase()} goal...`}
                    value={newGoalInputs[category] || ''}
                    onChange={(e) => setNewGoalInputs(prev => ({ ...prev, [category]: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddGoal(category)}
                  />
                  <button
                    onClick={() => handleAddGoal(category)}
                    className="p-2 bg-[#001f3f] text-[#FFD700] rounded-xl hover:opacity-90 transition-all"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VisionBoard;

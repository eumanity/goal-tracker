
import React, { useState, useRef } from 'react';
import { MiscGoal, MiscTask, MiscSubTask } from '../types';
import { Plus, Trash2, CheckCircle2, Circle, Box, ChevronRight, LayoutGrid, ListTodo, FileImage, Loader2, Download, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { toPng } from 'html-to-image';

interface Props {
  goals: MiscGoal[];
  onUpdate: (goals: MiscGoal[]) => void;
}

const MiscProjects: React.FC<Props> = ({ goals, onUpdate }) => {
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingSubstepId, setEditingSubstepId] = useState<string | null>(null);
  const checklistRef = useRef<HTMLDivElement>(null);

  const addProject = () => {
    if (newProjectTitle.trim()) {
      const newGoal: MiscGoal = {
        id: crypto.randomUUID(),
        title: newProjectTitle,
        tasks: []
      };
      onUpdate([...goals, newGoal]);
      setNewProjectTitle('');
      setActiveProjectId(newGoal.id);
    }
  };

  const deleteProject = (id: string) => {
    if (window.confirm('Delete this project and all its tasks?')) {
      onUpdate(goals.filter(g => g.id !== id));
      if (activeProjectId === id) setActiveProjectId(null);
    }
  };

  const addTask = (projectId: string, text: string) => {
    if (!text.trim()) return;
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: [...g.tasks, { id: crypto.randomUUID(), text, completed: false, substeps: [] }]
        };
      }
      return g;
    }));
  };

  const updateTaskText = (projectId: string, taskId: string, newText: string) => {
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: g.tasks.map(t => t.id === taskId ? { ...t, text: newText } : t)
        };
      }
      return g;
    }));
    setEditingTaskId(null);
  };

  const toggleTask = (projectId: string, taskId: string) => {
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: g.tasks.map(t => {
            if (t.id === taskId) {
              const newStatus = !t.completed;
              const newSubsteps = t.substeps.map(s => ({ ...s, completed: newStatus }));
              return { ...t, completed: newStatus, substeps: newSubsteps };
            }
            return t;
          })
        };
      }
      return g;
    }));
  };

  const addSubstep = (projectId: string, taskId: string, text: string) => {
    if (!text.trim()) return;
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: g.tasks.map(t => {
            if (t.id === taskId) {
              const newSubstep = { id: crypto.randomUUID(), text, completed: false };
              return { ...t, completed: false, substeps: [...t.substeps, newSubstep] };
            }
            return t;
          })
        };
      }
      return g;
    }));
  };

  const updateSubstepText = (projectId: string, taskId: string, substepId: string, newText: string) => {
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: g.tasks.map(t => {
            if (t.id === taskId) {
              return {
                ...t,
                substeps: t.substeps.map(s => s.id === substepId ? { ...s, text: newText } : s)
              };
            }
            return t;
          })
        };
      }
      return g;
    }));
    setEditingSubstepId(null);
  };

  const toggleSubstep = (projectId: string, taskId: string, substepId: string) => {
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: g.tasks.map(t => {
            if (t.id === taskId) {
              const newSubsteps = t.substeps.map(s => s.id === substepId ? { ...s, completed: !s.completed } : s);
              const allSubstepsDone = newSubsteps.length > 0 && newSubsteps.every(s => s.completed);
              return { ...t, substeps: newSubsteps, completed: allSubstepsDone };
            }
            return t;
          })
        };
      }
      return g;
    }));
  };

  const removeSubstep = (projectId: string, taskId: string, substepId: string) => {
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return {
          ...g,
          tasks: g.tasks.map(t => {
            if (t.id === taskId) {
              const newSubsteps = t.substeps.filter(s => s.id !== substepId);
              const allSubstepsDone = newSubsteps.length > 0 && newSubsteps.every(s => s.completed);
              return { ...t, substeps: newSubsteps, completed: allSubstepsDone };
            }
            return t;
          })
        };
      }
      return g;
    }));
  };

  const removeTask = (projectId: string, taskId: string) => {
    onUpdate(goals.map(g => {
      if (g.id === projectId) {
        return { ...g, tasks: g.tasks.filter(t => t.id !== taskId) };
      }
      return g;
    }));
  };

  const toggleExpand = (taskId: string) => {
    const next = new Set(expandedTasks);
    if (next.has(taskId)) next.delete(taskId);
    else next.add(taskId);
    setExpandedTasks(next);
  };

  const handleExportChecklist = async () => {
    if (!checklistRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(checklistRef.current, {
        backgroundColor: '#ffffff',
        cacheBust: true,
        style: { padding: '40px' }
      });
      const link = document.createElement('a');
      link.download = `Checklist-${activeProject?.title || 'Goal'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setIsExporting(false);
    }
  };

  const activeProject = goals.find(g => g.id === activeProjectId);

  const getTaskProgress = (task: MiscTask) => {
    if (task.substeps.length === 0) return task.completed ? 100 : 0;
    const completed = task.substeps.filter(s => s.completed).length;
    return Math.round((completed / task.substeps.length) * 100);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#001f3f]">Misc Projects</h2>
          <p className="text-slate-500 mt-2">Spontaneous goals, hobby tracks, and granular project checklists.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Project List Sidebar */}
        <div className="lg:col-span-4 space-y-6 no-print">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <LayoutGrid size={18} className="text-[#FFD700]" />
              My Projects
            </h3>
            
            <div className="space-y-2">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="New Project Title..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-[#001f3f] transition-all pr-10"
                  value={newProjectTitle}
                  onChange={(e) => setNewProjectTitle(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addProject()}
                />
                <button
                  onClick={addProject}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-[#001f3f] text-[#FFD700] rounded-lg hover:opacity-90 transition-all"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="pt-2 space-y-1 overflow-y-auto max-h-[400px] custom-scrollbar">
                {goals.map(project => {
                  const completed = project.tasks.filter(t => t.completed).length;
                  const total = project.tasks.length;
                  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
                  const isActive = activeProjectId === project.id;

                  return (
                    <button
                      key={project.id}
                      onClick={() => setActiveProjectId(project.id)}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between group ${
                        isActive 
                          ? 'bg-[#001f3f] text-[#FFD700] shadow-md' 
                          : 'hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      <div className="truncate flex-1">
                        <p className="font-bold text-sm truncate">{project.title}</p>
                        <p className={`text-[10px] ${isActive ? 'text-amber-200' : 'text-slate-400'}`}>
                          {completed}/{total} tasks • {pct}%
                        </p>
                      </div>
                      <ChevronRight size={16} className={isActive ? 'text-[#FFD700]' : 'text-slate-300 opacity-0 group-hover:opacity-100'} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Project Detail */}
        <div className="lg:col-span-8">
          {activeProject ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-end gap-2 no-print">
                 <button
                  onClick={handleExportChecklist}
                  disabled={isExporting}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                >
                  {isExporting ? <Loader2 size={18} className="animate-spin" /> : <FileImage size={18} />}
                  <span className="text-sm">Export Image</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 bg-[#001f3f] text-[#FFD700] rounded-xl font-bold hover:opacity-90 transition-all shadow-md active:scale-95"
                >
                  <Download size={18} />
                  <span className="text-sm">Print PDF</span>
                </button>
              </div>

              <div ref={checklistRef} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-[#001f3f] text-[#FFD700] rounded-xl shadow-lg">
                      <Box size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{activeProject.title}</h3>
                      <p className="text-xs text-slate-500 font-medium">{activeProject.tasks.length} Main Tasks</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteProject(activeProject.id)}
                    className="p-2 text-slate-300 hover:text-rose-500 transition-colors no-print"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="p-6 flex-1 flex flex-col space-y-6">
                  <div className="relative no-print">
                    <input
                      type="text"
                      placeholder="Add a main goal or project task..."
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-[#001f3f] transition-all font-bold text-slate-700"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addTask(activeProject.id, e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    <ListTodo className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  </div>

                  <div className="space-y-3">
                    {activeProject.tasks.map(task => {
                      const progress = getTaskProgress(task);
                      const isExpanded = expandedTasks.has(task.id);
                      const isEditing = editingTaskId === task.id;
                      
                      return (
                        <div key={task.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:border-slate-200 transition-all shadow-sm">
                          <div className="flex items-center p-4 gap-4">
                            <button
                              onClick={() => toggleTask(activeProject.id, task.id)}
                              className="shrink-0"
                            >
                              {task.completed ? (
                                <CheckCircle2 size={26} className="text-emerald-500" />
                              ) : (
                                <Circle size={26} className="text-slate-200 hover:text-amber-400 transition-colors" />
                              )}
                            </button>
                            
                            <div className="flex-1 min-w-0 flex flex-col gap-1">
                              <div className="flex justify-between items-center">
                                {isEditing ? (
                                  <input
                                    autoFocus
                                    className="w-full font-bold text-slate-700 bg-slate-50 outline-none border-b border-[#001f3f]"
                                    defaultValue={task.text}
                                    onBlur={(e) => updateTaskText(activeProject.id, task.id, e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') updateTaskText(activeProject.id, task.id, e.currentTarget.value);
                                      if (e.key === 'Escape') setEditingTaskId(null);
                                    }}
                                  />
                                ) : (
                                  <span 
                                    onClick={() => setEditingTaskId(task.id)}
                                    className={`font-bold transition-all truncate cursor-text hover:text-[#001f3f] ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}
                                  >
                                    {task.text}
                                  </span>
                                )}
                                <span className="text-[10px] font-black text-slate-400 ml-2">{progress}%</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                                <div 
                                  className={`h-full transition-all duration-700 ${progress === 100 ? 'bg-emerald-500' : 'bg-[#001f3f]'}`} 
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-1 no-print">
                              <button
                                onClick={() => toggleExpand(task.id)}
                                className={`p-1.5 rounded-lg transition-colors ${isExpanded ? 'bg-[#001f3f] text-[#FFD700]' : 'text-slate-400 hover:bg-slate-50'}`}
                              >
                                {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                              </button>
                              <button
                                onClick={() => removeTask(activeProject.id, task.id)}
                                className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          {/* Substeps Section */}
                          {isExpanded && (
                            <div className="px-6 pb-6 pt-2 bg-slate-50/50 border-t border-slate-50 space-y-3 animate-in slide-in-from-top-2 duration-200">
                              <div className="flex items-center gap-2 mb-2 no-print">
                                <input
                                  type="text"
                                  placeholder="Add sub-step..."
                                  className="flex-1 px-4 py-2 bg-white border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#001f3f] transition-all"
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      addSubstep(activeProject.id, task.id, e.currentTarget.value);
                                      e.currentTarget.value = '';
                                    }
                                  }}
                                />
                              </div>
                              <div className="space-y-2">
                                {task.substeps.map(s => {
                                  const isSubEditing = editingSubstepId === s.id;
                                  return (
                                    <div key={s.id} className="flex items-center justify-between group/sub">
                                      <div className="flex items-center gap-3 text-sm flex-1 text-left">
                                        <button
                                          onClick={() => toggleSubstep(activeProject.id, task.id, s.id)}
                                          className="shrink-0"
                                        >
                                          {s.completed ? (
                                            <CheckCircle2 size={18} className="text-emerald-400" />
                                          ) : (
                                            <Circle size={18} className="text-slate-300" />
                                          )}
                                        </button>
                                        {isSubEditing ? (
                                          <input
                                            autoFocus
                                            className="w-full text-sm font-medium text-slate-600 bg-white outline-none border-b border-[#001f3f]"
                                            defaultValue={s.text}
                                            onBlur={(e) => updateSubstepText(activeProject.id, task.id, s.id, e.target.value)}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') updateSubstepText(activeProject.id, task.id, s.id, e.currentTarget.value);
                                              if (e.key === 'Escape') setEditingSubstepId(null);
                                            }}
                                          />
                                        ) : (
                                          <span 
                                            onClick={() => setEditingSubstepId(s.id)}
                                            className={`cursor-text hover:text-[#001f3f] ${s.completed ? 'text-slate-400 line-through' : 'text-slate-600 font-medium'}`}
                                          >
                                            {s.text}
                                          </span>
                                        )}
                                      </div>
                                      <button
                                        onClick={() => removeSubstep(activeProject.id, task.id, s.id)}
                                        className="p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover/sub:opacity-100 transition-all no-print"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  );
                                })}
                                {task.substeps.length === 0 && (
                                  <p className="text-[10px] text-slate-400 italic">No substeps yet. Break this task down into smaller actions.</p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {activeProject.tasks.length === 0 && (
                    <div className="text-center py-20 text-slate-300">
                      <ListTodo size={48} className="mx-auto mb-4 opacity-20" />
                      <p className="font-bold">Execution list empty</p>
                      <p className="text-xs">Define your first high-level project task above.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full bg-white rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-12 space-y-4 min-h-[500px]">
              <Box size={60} className="text-slate-200" />
              <div>
                <h4 className="text-xl font-black text-slate-900 uppercase tracking-widest">Select Project</h4>
                <p className="text-slate-400 max-w-xs mx-auto mt-2 text-sm leading-relaxed">
                  Choose a project from the sidebar or initiate a new miscellaneous mission to start tracking your checklists.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MiscProjects;

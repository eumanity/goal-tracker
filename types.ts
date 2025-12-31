
export type CategoryType = 'Health' | 'Profession' | 'Finances' | 'Relationship' | 'Social' | 'Personal' | 'Spiritual';

export interface Tactic {
  id: string;
  description: string;
  completedWeeks: number[]; // Array of week numbers (1-12) where this was completed
}

export interface Goal {
  id: string;
  category: CategoryType;
  title: string;
  description: string;
  tactics: Tactic[];
}

export interface WeekScore {
  weekNumber: number;
  score: number; // 0-100 percentage
  reflection: string;
}

export interface Session {
  id: string;
  startDate: string;
  active: boolean;
  archived?: boolean;
  goals: Goal[];
  weeklyScores: WeekScore[];
}

export interface UserVision {
  longTerm: string;
  categorizedGoals: Record<CategoryType, string[]>;
}

export interface MiscSubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface MiscTask {
  id: string;
  text: string;
  completed: boolean;
  substeps: MiscSubTask[];
}

export interface MiscGoal {
  id: string;
  title: string;
  tasks: MiscTask[];
}

export interface AppData {
  vision: UserVision;
  sessions: Session[];
  miscGoals: MiscGoal[];
}

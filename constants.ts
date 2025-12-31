
import { CategoryType, AppData } from './types';

export const CATEGORIES: CategoryType[] = [
  'Health',
  'Profession',
  'Finances',
  'Relationship',
  'Social',
  'Personal',
  'Spiritual'
];

export const CATEGORY_COLORS: Record<CategoryType, string> = {
  Health: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Profession: 'bg-blue-100 text-blue-700 border-blue-200',
  Finances: 'bg-amber-100 text-amber-700 border-amber-200',
  Relationship: 'bg-rose-100 text-rose-700 border-rose-200',
  Social: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  Personal: 'bg-purple-100 text-purple-700 border-purple-200',
  Spiritual: 'bg-violet-100 text-violet-700 border-violet-200',
};

const emptyCategorizedGoals: Record<CategoryType, string[]> = {
  Health: [],
  Profession: [],
  Finances: [],
  Relationship: [],
  Social: [],
  Personal: [],
  Spiritual: []
};

export const INITIAL_DATA: AppData = {
  vision: {
    longTerm: "",
    categorizedGoals: emptyCategorizedGoals
  },
  sessions: [],
  miscGoals: []
};

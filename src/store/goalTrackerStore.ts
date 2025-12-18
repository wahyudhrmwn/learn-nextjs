import { create } from 'zustand';

export interface Goal {
  id: string;
  title: string;
  description: string;
  targetDate: Date | null;
  progress: number;
  target: number;
  unit: string;
  category: string;
  status: 'active' | 'completed' | 'paused';
  createdAt: Date;
  updatedAt: Date;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  completed: boolean;
  completedAt: Date | null;
  createdAt: Date;
}

interface GoalTrackerState {
  goals: Goal[];
  milestones: Milestone[];
  filterStatus: 'all' | 'active' | 'completed' | 'paused';

  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  updateProgress: (id: string, progress: number) => void;
  addMilestone: (goalId: string, title: string) => void;
  toggleMilestone: (id: string) => void;
  deleteMilestone: (id: string) => void;
  setFilterStatus: (status: 'all' | 'active' | 'completed' | 'paused') => void;
  getFilteredGoals: () => Goal[];
  getGoalMilestones: (goalId: string) => Milestone[];
}

export const useGoalTrackerStore = create<GoalTrackerState>((set, get) => ({
  goals: [],
  milestones: [],
  filterStatus: 'all',

  addGoal: (goal) => {
    const newGoal: Goal = {
      ...goal,
      id: Date.now().toString(),
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      goals: [...state.goals, newGoal],
    }));
  },

  updateGoal: (id, updates) => {
    set((state) => ({
      goals: state.goals.map((g) => {
        if (g.id === id) {
          const updated = { ...g, ...updates, updatedAt: new Date() };
          // Auto-complete jika progress >= target
          if (updated.progress >= updated.target && updated.status === 'active') {
            updated.status = 'completed';
          }
          return updated;
        }
        return g;
      }),
    }));
  },

  deleteGoal: (id) => {
    set((state) => ({
      goals: state.goals.filter((g) => g.id !== id),
      milestones: state.milestones.filter((m) => m.goalId !== id),
    }));
  },

  updateProgress: (id, progress) => {
    const { goals } = get();
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;

    const newProgress = Math.max(0, Math.min(progress, goal.target));
    get().updateGoal(id, { progress: newProgress });
  },

  addMilestone: (goalId, title) => {
    const newMilestone: Milestone = {
      id: Date.now().toString(),
      goalId,
      title,
      completed: false,
      completedAt: null,
      createdAt: new Date(),
    };
    set((state) => ({
      milestones: [...state.milestones, newMilestone],
    }));
  },

  toggleMilestone: (id) => {
    set((state) => ({
      milestones: state.milestones.map((m) =>
        m.id === id
          ? {
              ...m,
              completed: !m.completed,
              completedAt: !m.completed ? new Date() : null,
            }
          : m
      ),
    }));
  },

  deleteMilestone: (id) => {
    set((state) => ({
      milestones: state.milestones.filter((m) => m.id !== id),
    }));
  },

  setFilterStatus: (status) => {
    set({ filterStatus: status });
  },

  getFilteredGoals: () => {
    const { goals, filterStatus } = get();
    if (filterStatus === 'all') return goals;
    return goals.filter((g) => g.status === filterStatus);
  },

  getGoalMilestones: (goalId) => {
    const { milestones } = get();
    return milestones.filter((m) => m.goalId === goalId);
  },
}));


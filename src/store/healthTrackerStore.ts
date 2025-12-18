import { create } from 'zustand';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';

export interface HealthRecord {
  id: string;
  type: 'weight' | 'steps' | 'water' | 'sleep' | 'exercise' | 'calories';
  value: number;
  unit: string;
  date: Date;
  notes: string;
  createdAt: Date;
}

interface HealthTrackerState {
  records: HealthRecord[];
  selectedDate: Date;
  selectedWeek: Date;
  filterType: string | null;

  addRecord: (record: Omit<HealthRecord, 'id' | 'createdAt'>) => void;
  updateRecord: (id: string, updates: Partial<HealthRecord>) => void;
  deleteRecord: (id: string) => void;
  setSelectedDate: (date: Date) => void;
  setSelectedWeek: (date: Date) => void;
  setFilterType: (type: string | null) => void;
  getRecordsByDate: (date: Date) => HealthRecord[];
  getRecordsByType: (type: string) => HealthRecord[];
  getWeekRecords: () => HealthRecord[];
  getStats: () => {
    weight: { current: number; change: number };
    steps: { total: number; average: number };
    water: { total: number; average: number };
    sleep: { total: number; average: number };
  };
}

export const useHealthTrackerStore = create<HealthTrackerState>((set, get) => ({
  records: [],
  selectedDate: new Date(),
  selectedWeek: new Date(),
  filterType: null,

  addRecord: (record) => {
    const newRecord: HealthRecord = {
      ...record,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    set((state) => ({
      records: [...state.records, newRecord],
    }));
  },

  updateRecord: (id, updates) => {
    set((state) => ({
      records: state.records.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    }));
  },

  deleteRecord: (id) => {
    set((state) => ({
      records: state.records.filter((r) => r.id !== id),
    }));
  },

  setSelectedDate: (date) => {
    set({ selectedDate: date });
  },

  setSelectedWeek: (date) => {
    set({ selectedWeek: date });
  },

  setFilterType: (type) => {
    set({ filterType: type });
  },

  getRecordsByDate: (date) => {
    const { records } = get();
    return records.filter((r) => isSameDay(new Date(r.date), date));
  },

  getRecordsByType: (type) => {
    const { records } = get();
    return records
      .filter((r) => r.type === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getWeekRecords: () => {
    const { records, selectedWeek } = get();
    const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });
    const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    
    return records.filter((r) => {
      const recordDate = new Date(r.date);
      return weekDates.some((d) => isSameDay(recordDate, d));
    });
  },

  getStats: () => {
    const { records } = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayRecords = records.filter((r) => isSameDay(new Date(r.date), today));
    const weekRecords = get().getWeekRecords();

    const weightRecords = get().getRecordsByType('weight').sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const currentWeight = weightRecords[0]?.value || 0;
    const previousWeight = weightRecords[1]?.value || currentWeight;
    const weightChange = currentWeight - previousWeight;

    const stepsRecords = weekRecords.filter((r) => r.type === 'steps');
    const totalSteps = stepsRecords.reduce((sum, r) => sum + r.value, 0);
    const avgSteps = stepsRecords.length > 0 ? totalSteps / stepsRecords.length : 0;

    const waterRecords = weekRecords.filter((r) => r.type === 'water');
    const totalWater = waterRecords.reduce((sum, r) => sum + r.value, 0);
    const avgWater = waterRecords.length > 0 ? totalWater / waterRecords.length : 0;

    const sleepRecords = weekRecords.filter((r) => r.type === 'sleep');
    const totalSleep = sleepRecords.reduce((sum, r) => sum + r.value, 0);
    const avgSleep = sleepRecords.length > 0 ? totalSleep / sleepRecords.length : 0;

    return {
      weight: { current: currentWeight, change: weightChange },
      steps: { total: totalSteps, average: Math.round(avgSteps) },
      water: { total: totalWater, average: Math.round(avgWater) },
      sleep: { total: totalSleep, average: Math.round(avgSleep * 10) / 10 },
    };
  },
}));


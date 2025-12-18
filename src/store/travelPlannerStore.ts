import { create } from 'zustand';

export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  budget: number;
  description: string;
  status: 'planning' | 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  activities: Activity[];
  accommodations: Accommodation[];
  expenses: TripExpense[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Activity {
  id: string;
  title: string;
  date: Date;
  time: string;
  location: string;
  description: string;
  cost: number;
  category: string;
}

export interface Accommodation {
  id: string;
  name: string;
  type: 'hotel' | 'airbnb' | 'hostel' | 'resort' | 'other';
  checkIn: Date;
  checkOut: Date;
  address: string;
  cost: number;
  bookingReference: string;
}

export interface TripExpense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: Date;
  description: string;
}

interface TravelPlannerState {
  trips: Trip[];
  selectedTrip: string | null;
  filterStatus: string | null;

  addTrip: (trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTrip: (id: string, updates: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  addActivity: (tripId: string, activity: Omit<Activity, 'id'>) => void;
  updateActivity: (tripId: string, activityId: string, updates: Partial<Activity>) => void;
  deleteActivity: (tripId: string, activityId: string) => void;
  addAccommodation: (tripId: string, accommodation: Omit<Accommodation, 'id'>) => void;
  updateAccommodation: (tripId: string, accommodationId: string, updates: Partial<Accommodation>) => void;
  deleteAccommodation: (tripId: string, accommodationId: string) => void;
  addExpense: (tripId: string, expense: Omit<TripExpense, 'id'>) => void;
  updateExpense: (tripId: string, expenseId: string, updates: Partial<TripExpense>) => void;
  deleteExpense: (tripId: string, expenseId: string) => void;
  setSelectedTrip: (id: string | null) => void;
  setFilterStatus: (status: string | null) => void;
  getFilteredTrips: () => Trip[];
  getTripById: (id: string) => Trip | undefined;
  getTripTotalExpenses: (tripId: string) => number;
}

export const useTravelPlannerStore = create<TravelPlannerState>((set, get) => ({
  trips: [],
  selectedTrip: null,
  filterStatus: null,

  addTrip: (trip) => {
    const newTrip: Trip = {
      ...trip,
      id: Date.now().toString(),
      activities: [],
      accommodations: [],
      expenses: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      trips: [...state.trips, newTrip],
    }));
  },

  updateTrip: (id, updates) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t
      ),
    }));
  },

  deleteTrip: (id) => {
    set((state) => ({
      trips: state.trips.filter((t) => t.id !== id),
      selectedTrip: state.selectedTrip === id ? null : state.selectedTrip,
    }));
  },

  addActivity: (tripId, activity) => {
    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString(),
    };
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? { ...t, activities: [...t.activities, newActivity], updatedAt: new Date() }
          : t
      ),
    }));
  },

  updateActivity: (tripId, activityId, updates) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              activities: t.activities.map((a) =>
                a.id === activityId ? { ...a, ...updates } : a
              ),
              updatedAt: new Date(),
            }
          : t
      ),
    }));
  },

  deleteActivity: (tripId, activityId) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              activities: t.activities.filter((a) => a.id !== activityId),
              updatedAt: new Date(),
            }
          : t
      ),
    }));
  },

  addAccommodation: (tripId, accommodation) => {
    const newAccommodation: Accommodation = {
      ...accommodation,
      id: Date.now().toString(),
    };
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? { ...t, accommodations: [...t.accommodations, newAccommodation], updatedAt: new Date() }
          : t
      ),
    }));
  },

  updateAccommodation: (tripId, accommodationId, updates) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              accommodations: t.accommodations.map((a) =>
                a.id === accommodationId ? { ...a, ...updates } : a
              ),
              updatedAt: new Date(),
            }
          : t
      ),
    }));
  },

  deleteAccommodation: (tripId, accommodationId) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              accommodations: t.accommodations.filter((a) => a.id !== accommodationId),
              updatedAt: new Date(),
            }
          : t
      ),
    }));
  },

  addExpense: (tripId, expense) => {
    const newExpense: TripExpense = {
      ...expense,
      id: Date.now().toString(),
    };
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? { ...t, expenses: [...t.expenses, newExpense], updatedAt: new Date() }
          : t
      ),
    }));
  },

  updateExpense: (tripId, expenseId, updates) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              expenses: t.expenses.map((e) =>
                e.id === expenseId ? { ...e, ...updates } : e
              ),
              updatedAt: new Date(),
            }
          : t
      ),
    }));
  },

  deleteExpense: (tripId, expenseId) => {
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              expenses: t.expenses.filter((e) => e.id !== expenseId),
              updatedAt: new Date(),
            }
          : t
      ),
    }));
  },

  setSelectedTrip: (id) => {
    set({ selectedTrip: id });
  },

  setFilterStatus: (status) => {
    set({ filterStatus: status });
  },

  getFilteredTrips: () => {
    const { trips, filterStatus } = get();
    let filtered = [...trips];

    if (filterStatus) {
      filtered = filtered.filter((t) => t.status === filterStatus);
    }

    return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  },

  getTripById: (id) => {
    return get().trips.find((t) => t.id === id);
  },

  getTripTotalExpenses: (tripId) => {
    const trip = get().getTripById(tripId);
    if (!trip) return 0;
    return trip.expenses.reduce((sum, e) => sum + e.amount, 0);
  },
}));


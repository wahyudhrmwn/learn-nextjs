import { create } from 'zustand';

// Interface untuk Event Category
export interface EventCategory {
  id: string;
  name: string;
  color: string;
}

// Interface untuk Recurring Pattern
export interface RecurringPattern {
  type: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number; // Setiap berapa hari/minggu/bulan
  endDate?: Date; // Tanggal akhir recurring
  occurrences?: number; // Jumlah kejadian
  daysOfWeek?: number[]; // Untuk weekly: [0=Sunday, 1=Monday, ...]
  dayOfMonth?: number; // Untuk monthly: tanggal dalam bulan
}

// Interface untuk Event
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  allDay: boolean;
  categoryId: string;
  location?: string;
  attendees?: string[];
  reminder?: {
    enabled: boolean;
    minutesBefore: number; // 0, 5, 15, 30, 60, 1440 (1 day)
  };
  recurring?: RecurringPattern;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Interface untuk State di Store
interface CalendarState {
  events: CalendarEvent[];
  categories: EventCategory[];
  currentView: 'month' | 'week' | 'day';
  currentDate: Date;
  selectedEvent: CalendarEvent | null;
  searchQuery: string;
  selectedCategoryIds: string[];
  showCompleted: boolean;
  
  // Actions untuk Events
  addEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEvent: (id: string, event: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  getEventById: (id: string) => CalendarEvent | undefined;
  getEventsByDate: (date: Date) => CalendarEvent[];
  getEventsByDateRange: (startDate: Date, endDate: Date) => CalendarEvent[];
  getFilteredEventsByDate: (date: Date) => CalendarEvent[];
  
  // Actions untuk Categories
  addCategory: (category: Omit<EventCategory, 'id'>) => void;
  updateCategory: (id: string, category: Partial<EventCategory>) => void;
  deleteCategory: (id: string) => void;
  getCategoryById: (id: string) => EventCategory | undefined;
  
  // Actions untuk View & Navigation
  setCurrentView: (view: 'month' | 'week' | 'day') => void;
  setCurrentDate: (date: Date) => void;
  goToToday: () => void;
  goToPrevious: () => void;
  goToNext: () => void;
  
  // Actions untuk Selection & Filtering
  setSelectedEvent: (event: CalendarEvent | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategoryIds: (ids: string[]) => void;
  toggleCategoryFilter: (categoryId: string) => void;
  setShowCompleted: (show: boolean) => void;
  resetFilters: () => void;
  
  // Actions untuk Filtering & Search
  getFilteredEvents: () => CalendarEvent[];
  
  // Actions untuk Recurring Events
  generateRecurringEvents: (event: CalendarEvent) => CalendarEvent[];
  
  // Actions untuk Dummy Data
  generateDummyData: () => void;
}

// Default Categories
const defaultCategories: EventCategory[] = [
  { id: 'work', name: 'Work', color: '#3b82f6' },
  { id: 'personal', name: 'Personal', color: '#10b981' },
  { id: 'meeting', name: 'Meeting', color: '#f59e0b' },
  { id: 'reminder', name: 'Reminder', color: '#ef4444' },
  { id: 'birthday', name: 'Birthday', color: '#ec4899' },
  { id: 'holiday', name: 'Holiday', color: '#8b5cf6' },
];

// Helper function untuk generate dummy events
const generateDummyEvents = (categories: EventCategory[]): CalendarEvent[] => {
  const events: CalendarEvent[] = [];
  const now = new Date();
  
  const dummyTitles = [
    'Team Meeting',
    'Project Deadline',
    'Client Presentation',
    'Lunch with Friends',
    'Gym Session',
    'Doctor Appointment',
    'Birthday Party',
    'Conference Call',
    'Workshop Training',
    'Family Dinner',
    'Movie Night',
    'Shopping',
    'Code Review',
    'Sprint Planning',
    'Product Launch',
    'Holiday Celebration',
    'Anniversary',
    'Job Interview',
    'Networking Event',
    'Webinar',
  ];
  
  const dummyDescriptions = [
    'Weekly team sync meeting',
    'Final submission deadline',
    'Present quarterly results',
    'Catch up with old friends',
    'Regular workout routine',
    'Annual health checkup',
    'Celebrate special day',
    'Discuss project updates',
    'Learn new technologies',
    'Quality time with family',
    'Watch latest releases',
    'Buy groceries and essentials',
    'Review code changes',
    'Plan next sprint',
    'Launch new product',
    'Celebrate national holiday',
    'Wedding anniversary',
    'Technical interview',
    'Meet industry professionals',
    'Online learning session',
  ];
  
  // Generate events untuk 3 bulan ke depan dan 1 bulan ke belakang
  for (let dayOffset = -30; dayOffset <= 90; dayOffset++) {
    const date = new Date(now);
    date.setDate(date.getDate() + dayOffset);
    
    // Skip weekend untuk beberapa event
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    // Generate 0-3 events per hari
    const eventsPerDay = Math.floor(Math.random() * 4);
    
    for (let i = 0; i < eventsPerDay; i++) {
      const randomIndex = Math.floor(Math.random() * dummyTitles.length);
      const category = categories[Math.floor(Math.random() * categories.length)];
      
      const startHour = Math.floor(Math.random() * 12) + 8; // 8 AM - 7 PM
      const startMinute = Math.random() > 0.5 ? 0 : 30;
      const duration = [30, 60, 90, 120][Math.floor(Math.random() * 4)]; // 30, 60, 90, or 120 minutes
      
      const startDate = new Date(date);
      startDate.setHours(startHour, startMinute, 0, 0);
      
      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + duration);
      
      const allDay = Math.random() > 0.7; // 30% chance all day
      
      // Recurring events (10% chance)
      let recurring: RecurringPattern | undefined;
      if (Math.random() > 0.9) {
        const recurringTypes: RecurringPattern['type'][] = ['daily', 'weekly', 'monthly'];
        const recurringType = recurringTypes[Math.floor(Math.random() * recurringTypes.length)];
        
        recurring = {
          type: recurringType,
          interval: 1,
          endDate: new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from start
        };
        
        if (recurringType === 'weekly') {
          recurring.daysOfWeek = [dayOfWeek];
        }
      }
      
      // Reminder (70% chance)
      let reminder;
      if (Math.random() > 0.3) {
        const reminderOptions = [0, 5, 15, 30, 60, 1440];
        reminder = {
          enabled: true,
          minutesBefore: reminderOptions[Math.floor(Math.random() * reminderOptions.length)],
        };
      }
      
      events.push({
        id: `dummy-${dayOffset}-${i}-${Date.now()}`,
        title: dummyTitles[randomIndex],
        description: dummyDescriptions[randomIndex],
        startDate,
        endDate,
        allDay,
        categoryId: category.id,
        location: Math.random() > 0.5 ? ['Office', 'Home', 'Cafe', 'Park', 'Restaurant'][Math.floor(Math.random() * 5)] : undefined,
        reminder,
        recurring,
        color: category.color,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }
  
  return events;
};

// Helper function untuk check apakah dua tanggal sama (ignore time)
const isSameDate = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

// Helper function untuk check apakah tanggal dalam range
const isDateInRange = (date: Date, startDate: Date, endDate: Date): boolean => {
  return date >= startDate && date <= endDate;
};

// Membuat store dengan Zustand
export const useCalendarStore = create<CalendarState>((set, get) => ({
  // Initial state
  events: [],
  categories: defaultCategories,
  currentView: 'month',
  currentDate: new Date(),
  selectedEvent: null,
  searchQuery: '',
  selectedCategoryIds: [],
  showCompleted: false,

  // CREATE: Menambahkan event baru
  addEvent: (eventData) => {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      events: [...state.events, newEvent],
    }));
    
    // Generate recurring events jika ada
    if (eventData.recurring && eventData.recurring.type !== 'none') {
      const recurringEvents = get().generateRecurringEvents(newEvent);
      set((state) => ({
        events: [...state.events, ...recurringEvents],
      }));
    }
  },

  // UPDATE: Mengupdate event yang sudah ada
  updateEvent: (id, eventData) => {
    set((state) => ({
      events: state.events.map((event) =>
        event.id === id
          ? { ...event, ...eventData, updatedAt: new Date() }
          : event
      ),
    }));
  },

  // DELETE: Menghapus event
  deleteEvent: (id) => {
    set((state) => ({
      events: state.events.filter((event) => event.id !== id),
      selectedEvent: state.selectedEvent?.id === id ? null : state.selectedEvent,
    }));
  },

  // READ: Mendapatkan event berdasarkan ID
  getEventById: (id) => {
    return get().events.find((event) => event.id === id);
  },

  // READ: Mendapatkan events untuk tanggal tertentu
  getEventsByDate: (date) => {
    const events = get().events;
    return events.filter((event) => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      
      // Check jika tanggal dalam range event (untuk all day atau multi-day events)
      return isDateInRange(date, eventStart, eventEnd) || isSameDate(eventStart, date);
    });
  },

  // READ: Mendapatkan filtered events untuk tanggal tertentu
  getFilteredEventsByDate: (date) => {
    const filteredEvents = get().getFilteredEvents();
    return filteredEvents.filter((event) => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      
      // Check jika tanggal dalam range event (untuk all day atau multi-day events)
      return isDateInRange(date, eventStart, eventEnd) || isSameDate(eventStart, date);
    });
  },

  // READ: Mendapatkan events untuk range tanggal
  getEventsByDateRange: (startDate, endDate) => {
    const events = get().events;
    return events.filter((event) => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      
      // Check overlap
      return (
        (eventStart >= startDate && eventStart <= endDate) ||
        (eventEnd >= startDate && eventEnd <= endDate) ||
        (eventStart <= startDate && eventEnd >= endDate)
      );
    });
  },

  // CREATE: Menambahkan category baru
  addCategory: (categoryData) => {
    const newCategory: EventCategory = {
      ...categoryData,
      id: Date.now().toString(),
    };
    
    set((state) => ({
      categories: [...state.categories, newCategory],
    }));
  },

  // UPDATE: Mengupdate category
  updateCategory: (id, categoryData) => {
    set((state) => ({
      categories: state.categories.map((category) =>
        category.id === id ? { ...category, ...categoryData } : category
      ),
    }));
  },

  // DELETE: Menghapus category
  deleteCategory: (id) => {
    set((state) => ({
      categories: state.categories.filter((category) => category.id !== id),
      // Update events yang menggunakan category ini
      events: state.events.map((event) =>
        event.categoryId === id
          ? { ...event, categoryId: state.categories[0]?.id || '' }
          : event
      ),
    }));
  },

  // READ: Mendapatkan category berdasarkan ID
  getCategoryById: (id) => {
    return get().categories.find((category) => category.id === id);
  },

  // VIEW: Set current view
  setCurrentView: (view) => {
    set({ currentView: view });
  },

  // NAVIGATION: Set current date
  setCurrentDate: (date) => {
    set({ currentDate: new Date(date) });
  },

  // NAVIGATION: Go to today
  goToToday: () => {
    set({ currentDate: new Date() });
  },

  // NAVIGATION: Go to previous period
  goToPrevious: () => {
    const { currentDate, currentView } = get();
    const newDate = new Date(currentDate);
    
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    
    set({ currentDate: newDate });
  },

  // NAVIGATION: Go to next period
  goToNext: () => {
    const { currentDate, currentView } = get();
    const newDate = new Date(currentDate);
    
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    
    set({ currentDate: newDate });
  },

  // SELECTION: Set selected event
  setSelectedEvent: (event) => {
    set({ selectedEvent: event });
  },

  // FILTER: Set search query
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  // FILTER: Set selected category IDs
  setSelectedCategoryIds: (ids) => {
    set({ selectedCategoryIds: ids });
  },

  // FILTER: Toggle category filter
  toggleCategoryFilter: (categoryId) => {
    const { selectedCategoryIds } = get();
    const newIds = selectedCategoryIds.includes(categoryId)
      ? selectedCategoryIds.filter((id) => id !== categoryId)
      : [...selectedCategoryIds, categoryId];
    
    set({ selectedCategoryIds: newIds });
  },

  // FILTER: Set show completed
  setShowCompleted: (show) => {
    set({ showCompleted: show });
  },

  // FILTER: Reset all filters
  resetFilters: () => {
    set({
      searchQuery: '',
      selectedCategoryIds: [],
      showCompleted: false,
    });
  },

  // FILTER: Get filtered events
  getFilteredEvents: () => {
    const { events, searchQuery, selectedCategoryIds, showCompleted } = get();
    
    let filtered = [...events];
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(query) ||
          event.description?.toLowerCase().includes(query) ||
          event.location?.toLowerCase().includes(query)
      );
    }
    
    // Filter by category
    if (selectedCategoryIds.length > 0) {
      filtered = filtered.filter((event) =>
        selectedCategoryIds.includes(event.categoryId)
      );
    }
    
    // Filter by date (show only future events if showCompleted is false)
    if (!showCompleted) {
      const now = new Date();
      filtered = filtered.filter((event) => {
        const eventEnd = new Date(event.endDate);
        return eventEnd >= now;
      });
    }
    
    // Sort by start date
    filtered.sort((a, b) => {
      return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
    });
    
    return filtered;
  },

  // RECURRING: Generate recurring events
  generateRecurringEvents: (event) => {
    const { recurring } = event;
    if (!recurring || recurring.type === 'none') {
      return [];
    }
    
    const recurringEvents: CalendarEvent[] = [];
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    const duration = endDate.getTime() - startDate.getTime();
    
    let currentDate = new Date(startDate);
    const maxDate = recurring.endDate || new Date(currentDate.getTime() + 365 * 24 * 60 * 60 * 1000);
    const maxOccurrences = recurring.occurrences || 100;
    let occurrenceCount = 0;
    
    while (currentDate <= maxDate && occurrenceCount < maxOccurrences) {
      if (occurrenceCount > 0) { // Skip first occurrence (already in events)
        const newStartDate = new Date(currentDate);
        const newEndDate = new Date(newStartDate.getTime() + duration);
        
        recurringEvents.push({
          ...event,
          id: `${event.id}-recurring-${occurrenceCount}`,
          startDate: newStartDate,
          endDate: newEndDate,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      
      // Calculate next occurrence
      if (recurring.type === 'daily') {
        currentDate.setDate(currentDate.getDate() + recurring.interval);
      } else if (recurring.type === 'weekly') {
        currentDate.setDate(currentDate.getDate() + 7 * recurring.interval);
      } else if (recurring.type === 'monthly') {
        currentDate.setMonth(currentDate.getMonth() + recurring.interval);
      } else if (recurring.type === 'yearly') {
        currentDate.setFullYear(currentDate.getFullYear() + recurring.interval);
      }
      
      occurrenceCount++;
    }
    
    return recurringEvents;
  },

  // DUMMY DATA: Generate dummy data untuk testing
  generateDummyData: () => {
    const { categories } = get();
    const existingEvents = get().events;
    
    // Hapus dummy data yang sudah ada
    const nonDummyEvents = existingEvents.filter((event) => !event.id.startsWith('dummy-'));
    
    // Generate dummy data baru
    const dummyEvents = generateDummyEvents(categories);
    
    // Gabungkan data user dengan dummy data
    const allEvents = [...nonDummyEvents, ...dummyEvents];
    
    // Sort berdasarkan tanggal
    allEvents.sort((a, b) => {
      return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
    });
    
    set({
      events: allEvents,
    });
  },
}));


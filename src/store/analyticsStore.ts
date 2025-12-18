import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Types untuk Analytics Data
export interface AnalyticsDataPoint {
  date: string;
  revenue: number;
  orders: number;
  users: number;
  products: number;
  conversion: number;
}

export interface CategoryData {
  name: string;
  value: number; // Default value (revenue)
  color: string;
  // Additional metrics for each category
  orders?: number;
  users?: number;
  products?: number;
  conversion?: number;
}

export interface PerformanceMetric {
  label: string;
  value: number;
  target: number;
  unit: string;
}

export type DateRange = {
  start: Date;
  end: Date;
};

export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'donut' | 'radar';
export type TimeRange = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

// Interface untuk State
interface AnalyticsState {
  // Data
  rawData: AnalyticsDataPoint[];
  filteredData: AnalyticsDataPoint[];
  categoryData: CategoryData[];
  performanceMetrics: PerformanceMetric[];
  
  // Filters
  dateRange: DateRange;
  timeRange: TimeRange;
  selectedMetrics: string[];
  chartType: ChartType;
  
  // UI State
  isLoading: boolean;
  autoRefresh: boolean;
  refreshInterval: number; // in seconds
  
  // Actions
  setDateRange: (range: DateRange) => void;
  setTimeRange: (range: TimeRange) => void;
  setSelectedMetrics: (metrics: string[]) => void;
  setChartType: (type: ChartType) => void;
  setAutoRefresh: (enabled: boolean) => void;
  setRefreshInterval: (interval: number) => void;
  
  // Data Actions
  generateDummyData: () => void;
  refreshData: () => void;
  applyFilters: () => void;
  
  // Computed Getters
  getTotalRevenue: () => number;
  getTotalOrders: () => number;
  getTotalUsers: () => number;
  getAverageConversion: () => number;
  getGrowthRate: () => number;
  getTopCategories: (limit?: number) => CategoryData[];
}

// Helper function untuk generate dummy data
const generateDummyAnalyticsData = (days: number = 30): AnalyticsDataPoint[] => {
  const data: AnalyticsDataPoint[] = [];
  const now = new Date();
  
  const categories = ['Elektronik', 'Fashion', 'Makanan', 'Kesehatan', 'Olahraga', 'Buku'];
  const categoryColors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Generate realistic data dengan variasi
    const baseRevenue = 5000000;
    const baseOrders = 150;
    const baseUsers = 200;
    const baseProducts = 50;
    
    // Tambahkan variasi harian (weekend lebih rendah)
    const dayOfWeek = date.getDay();
    const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1;
    
    // Tambahkan trend naik sedikit
    const trendMultiplier = 1 + (days - i) * 0.01;
    
    // Random variation
    const randomVariation = 0.8 + Math.random() * 0.4;
    
    const multiplier = weekendMultiplier * trendMultiplier * randomVariation;
    
    data.push({
      date: date.toISOString().split('T')[0],
      revenue: Math.round(baseRevenue * multiplier),
      orders: Math.round(baseOrders * multiplier),
      users: Math.round(baseUsers * multiplier),
      products: Math.round(baseProducts * multiplier),
      conversion: 2.5 + Math.random() * 1.5, // 2.5% - 4%
    });
  }
  
  return data;
};

const generateCategoryData = (): CategoryData[] => {
  const categories = ['Elektronik', 'Fashion', 'Makanan', 'Kesehatan', 'Olahraga', 'Buku'];
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  
  return categories.map((name, index) => {
    const baseRevenue = Math.floor(Math.random() * 1000000) + 500000;
    const baseOrders = Math.floor(baseRevenue / 30000); // Approximate orders
    const baseUsers = Math.floor(baseOrders * 1.3); // Approximate users
    const baseProducts = Math.floor(baseOrders * 0.5); // Approximate products
    const baseConversion = 2.5 + Math.random() * 1.5; // 2.5% - 4%
    
    return {
      name,
      value: baseRevenue, // Default is revenue
      color: colors[index],
      orders: baseOrders,
      users: baseUsers,
      products: baseProducts,
      conversion: baseConversion,
    };
  });
};

const generatePerformanceMetrics = (): PerformanceMetric[] => {
  return [
    { label: 'Revenue', value: 150000000, target: 200000000, unit: 'IDR' },
    { label: 'Orders', value: 4500, target: 6000, unit: '' },
    { label: 'Users', value: 6000, target: 8000, unit: '' },
    { label: 'Conversion', value: 3.2, target: 4.0, unit: '%' },
    { label: 'Avg Order Value', value: 33333, target: 40000, unit: 'IDR' },
  ];
};

// Helper untuk filter data berdasarkan date range
const filterDataByDateRange = (
  data: AnalyticsDataPoint[],
  dateRange: DateRange
): AnalyticsDataPoint[] => {
  return data.filter((point) => {
    const pointDate = new Date(point.date);
    return pointDate >= dateRange.start && pointDate <= dateRange.end;
  });
};

// Helper untuk get date range berdasarkan time range
const getDateRangeFromTimeRange = (timeRange: TimeRange): DateRange => {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  
  let start: Date;
  
  switch (timeRange) {
    case 'today':
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
      break;
    case 'week':
      start = new Date(now);
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      break;
    case 'month':
      start = new Date(now);
      start.setMonth(start.getMonth() - 1);
      start.setHours(0, 0, 0, 0);
      break;
    case 'quarter':
      start = new Date(now);
      start.setMonth(start.getMonth() - 3);
      start.setHours(0, 0, 0, 0);
      break;
    case 'year':
      start = new Date(now);
      start.setFullYear(start.getFullYear() - 1);
      start.setHours(0, 0, 0, 0);
      break;
    default:
      start = new Date(now);
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
  }
  
  return { start, end };
};

// Membuat store dengan Zustand + Persist middleware
export const useAnalyticsStore = create<AnalyticsState>()(
  persist(
    (set, get) => {
      const initialDateRange = getDateRangeFromTimeRange('month');
      
      return {
        // Initial state
        rawData: [],
        filteredData: [],
        categoryData: [],
        performanceMetrics: [],
        dateRange: initialDateRange,
        timeRange: 'month',
        selectedMetrics: ['revenue', 'orders'],
        chartType: 'line',
        isLoading: false,
        autoRefresh: false,
        refreshInterval: 30,
        
        // Actions
        setDateRange: (range) => {
          set({ dateRange: range, timeRange: 'custom' });
          get().applyFilters();
        },
        
        setTimeRange: (range) => {
          const dateRange = getDateRangeFromTimeRange(range);
          set({ timeRange: range, dateRange });
          get().applyFilters();
        },
        
        setSelectedMetrics: (metrics) => {
          set({ selectedMetrics: metrics });
        },
        
        setChartType: (type) => {
          set({ chartType: type });
        },
        
        setAutoRefresh: (enabled) => {
          set({ autoRefresh: enabled });
        },
        
        setRefreshInterval: (interval) => {
          set({ refreshInterval: interval });
        },
        
        // Data Actions
        generateDummyData: () => {
          set({ isLoading: true });
          
          // Simulate API call
          setTimeout(() => {
            const rawData = generateDummyAnalyticsData(90); // 90 hari data
            const categoryData = generateCategoryData();
            const performanceMetrics = generatePerformanceMetrics();
            const dateRange = get().dateRange;
            const filteredData = filterDataByDateRange(rawData, dateRange);
            
            set({
              rawData,
              filteredData,
              categoryData,
              performanceMetrics,
              isLoading: false,
            });
          }, 500);
        },
        
        refreshData: () => {
          const { autoRefresh, rawData } = get();
          
          if (!autoRefresh || rawData.length === 0) return;
          
          set({ isLoading: true });
          
          // Simulate real-time update (tambahkan data baru untuk hari ini)
          setTimeout(() => {
            const now = new Date();
            const today = now.toISOString().split('T')[0];
            
            const updatedData = [...rawData];
            const todayIndex = updatedData.findIndex((d) => d.date === today);
            
            if (todayIndex >= 0) {
              // Update data hari ini dengan variasi
              const base = updatedData[todayIndex];
              updatedData[todayIndex] = {
                ...base,
                revenue: base.revenue + Math.floor(Math.random() * 500000),
                orders: base.orders + Math.floor(Math.random() * 10),
                users: base.users + Math.floor(Math.random() * 15),
                conversion: base.conversion + (Math.random() * 0.2 - 0.1),
              };
            }
            
            const dateRange = get().dateRange;
            const filteredData = filterDataByDateRange(updatedData, dateRange);
            
            set({
              rawData: updatedData,
              filteredData,
              isLoading: false,
            });
          }, 300);
        },
        
        applyFilters: () => {
          const { rawData, dateRange } = get();
          const filtered = filterDataByDateRange(rawData, dateRange);
          set({ filteredData: filtered });
        },
        
        // Computed Getters
        getTotalRevenue: () => {
          return get().filteredData.reduce((sum, point) => sum + point.revenue, 0);
        },
        
        getTotalOrders: () => {
          return get().filteredData.reduce((sum, point) => sum + point.orders, 0);
        },
        
        getTotalUsers: () => {
          return get().filteredData.reduce((sum, point) => sum + point.users, 0);
        },
        
        getAverageConversion: () => {
          const data = get().filteredData;
          if (data.length === 0) return 0;
          const sum = data.reduce((acc, point) => acc + point.conversion, 0);
          return sum / data.length;
        },
        
        getGrowthRate: () => {
          const data = get().filteredData;
          if (data.length < 2) return 0;
          
          const first = data[0].revenue;
          const last = data[data.length - 1].revenue;
          
          if (first === 0) return 0;
          return ((last - first) / first) * 100;
        },
        
        getTopCategories: (limit = 5, metric: 'revenue' | 'orders' | 'users' | 'products' | 'conversion' | 'avgOrderValue' = 'revenue') => {
          const categories = [...get().categoryData];
          
          // Jika tidak ada data, return empty array
          if (categories.length === 0) {
            return [];
          }
          
          // Sort berdasarkan metric yang dipilih
          const sorted = categories.sort((a, b) => {
            let aValue: number;
            let bValue: number;
            
            switch (metric) {
              case 'orders':
                aValue = a.orders || 0;
                bValue = b.orders || 0;
                break;
              case 'users':
                aValue = a.users || 0;
                bValue = b.users || 0;
                break;
              case 'products':
                aValue = a.products || 0;
                bValue = b.products || 0;
                break;
              case 'conversion':
                aValue = a.conversion || 0;
                bValue = b.conversion || 0;
                break;
              case 'avgOrderValue':
                // Calculate Avg Order Value = Revenue / Orders
                aValue = (a.orders && a.orders > 0) ? (a.value || 0) / a.orders : 0;
                bValue = (b.orders && b.orders > 0) ? (b.value || 0) / b.orders : 0;
                break;
              default: // revenue
                aValue = a.value || 0;
                bValue = b.value || 0;
            }
            
            return bValue - aValue;
          });
          
          // Return dengan value yang sesuai metric
          return sorted.slice(0, limit).map(category => {
            let value: number;
            switch (metric) {
              case 'orders':
                value = category.orders || 0;
                break;
              case 'users':
                value = category.users || 0;
                break;
              case 'products':
                value = category.products || 0;
                break;
              case 'conversion':
                value = category.conversion || 0;
                break;
              case 'avgOrderValue':
                // Calculate Avg Order Value = Revenue / Orders
                value = (category.orders && category.orders > 0) ? (category.value || 0) / category.orders : 0;
                break;
              default: // revenue
                value = category.value || 0;
            }
            
            return {
              ...category,
              value, // Update value sesuai metric
            };
          });
        },
      };
    },
    {
      name: 'analytics-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        timeRange: state.timeRange,
        selectedMetrics: state.selectedMetrics,
        chartType: state.chartType,
        autoRefresh: state.autoRefresh,
        refreshInterval: state.refreshInterval,
      }),
    }
  )
);


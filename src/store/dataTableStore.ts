import { create } from 'zustand';

// Interface untuk Data Table Row
export interface DataTableRow {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'User' | 'Manager' | 'Developer' | 'Designer';
  department: string;
  salary: number;
  status: 'Active' | 'Inactive' | 'Pending';
  joinDate: Date;
  lastLogin: Date | null;
  projects: number;
  performance: number; // 0-100
}

// Interface untuk Sort Configuration
export interface SortConfig {
  column: keyof DataTableRow | null;
  direction: 'asc' | 'desc';
}

// Interface untuk Filter Configuration
export interface FilterConfig {
  search: string;
  role: string | 'all';
  department: string | 'all';
  status: string | 'all';
  salaryRange: {
    min: number | null;
    max: number | null;
  };
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  performanceRange: {
    min: number | null;
    max: number | null;
  };
}

// Interface untuk Column Visibility
export interface ColumnVisibility {
  [key: string]: boolean;
}

// Interface untuk State di Store
interface DataTableState {
  // Data
  rows: DataTableRow[];
  originalRows: DataTableRow[]; // Untuk reset filter
  
  // Pagination
  currentPage: number;
  pageSize: number;
  totalPages: number;
  
  // Sorting
  sortConfig: SortConfig;
  multiSort: SortConfig[]; // Multi-column sorting
  
  // Filtering
  filters: FilterConfig;
  
  // Selection
  selectedRows: Set<string>;
  selectAll: boolean;
  
  // Column Management
  columnVisibility: ColumnVisibility;
  columnOrder: (keyof DataTableRow)[];
  
  // UI State
  isLoading: boolean;
  
  // Actions - Data Management
  setRows: (rows: DataTableRow[]) => void;
  addRow: (row: Omit<DataTableRow, 'id'>) => void;
  updateRow: (id: string, row: Partial<DataTableRow>) => void;
  deleteRow: (id: string) => void;
  deleteSelectedRows: () => void;
  generateDummyData: (count?: number) => void;
  resetData: () => void;
  
  // Actions - Pagination
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  goToFirstPage: () => void;
  goToLastPage: () => void;
  goToNextPage: () => void;
  goToPreviousPage: () => void;
  
  // Actions - Sorting
  setSort: (column: keyof DataTableRow | null, direction?: 'asc' | 'desc') => void;
  toggleSort: (column: keyof DataTableRow) => void;
  addMultiSort: (column: keyof DataTableRow, direction: 'asc' | 'desc') => void;
  removeMultiSort: (column: keyof DataTableRow) => void;
  clearSort: () => void;
  
  // Actions - Filtering
  setFilter: <K extends keyof FilterConfig>(key: K, value: FilterConfig[K]) => void;
  resetFilters: () => void;
  
  // Actions - Selection
  toggleRowSelection: (id: string) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  
  // Actions - Column Management
  toggleColumnVisibility: (column: keyof DataTableRow) => void;
  resetColumnVisibility: () => void;
  setColumnOrder: (order: (keyof DataTableRow)[]) => void;
  
  // Getters - Computed Values
  getFilteredRows: () => DataTableRow[];
  getSortedRows: (rows: DataTableRow[]) => DataTableRow[];
  getPaginatedRows: (rows: DataTableRow[]) => DataTableRow[];
  getTotalRows: () => number;
  getSelectedCount: () => number;
}

// Default filter config
const defaultFilters: FilterConfig = {
  search: '',
  role: 'all',
  department: 'all',
  status: 'all',
  salaryRange: { min: null, max: null },
  dateRange: { start: null, end: null },
  performanceRange: { min: null, max: null },
};

// Default column visibility
const defaultColumnVisibility: ColumnVisibility = {
  id: false,
  name: true,
  email: true,
  role: true,
  department: true,
  salary: true,
  status: true,
  joinDate: true,
  lastLogin: true,
  projects: true,
  performance: true,
};

// Default column order
const defaultColumnOrder: (keyof DataTableRow)[] = [
  'name',
  'email',
  'role',
  'department',
  'salary',
  'status',
  'joinDate',
  'lastLogin',
  'projects',
  'performance',
];

// Helper function untuk generate dummy data
const generateDummyRow = (index: number): DataTableRow => {
  const roles: DataTableRow['role'][] = ['Admin', 'User', 'Manager', 'Developer', 'Designer'];
  const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations'];
  const statuses: DataTableRow['status'][] = ['Active', 'Inactive', 'Pending'];
  
  const role = roles[Math.floor(Math.random() * roles.length)];
  const department = departments[Math.floor(Math.random() * departments.length)];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  
  const joinDate = new Date();
  joinDate.setDate(joinDate.getDate() - Math.floor(Math.random() * 1000));
  
  const lastLogin = Math.random() > 0.2 
    ? new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000))
    : null;
  
  return {
    id: `row-${index}`,
    name: `User ${index}`,
    email: `user${index}@example.com`,
    role,
    department,
    salary: Math.floor(Math.random() * 15000000) + 5000000, // 5M - 20M
    status,
    joinDate,
    lastLogin,
    projects: Math.floor(Math.random() * 20),
    performance: Math.floor(Math.random() * 100),
  };
};

export const useDataTableStore = create<DataTableState>((set, get) => ({
  // Initial State
  rows: [],
  originalRows: [],
  currentPage: 1,
  pageSize: 10,
  totalPages: 1,
  sortConfig: { column: null, direction: 'asc' },
  multiSort: [],
  filters: defaultFilters,
  selectedRows: new Set(),
  selectAll: false,
  columnVisibility: { ...defaultColumnVisibility },
  columnOrder: [...defaultColumnOrder],
  isLoading: false,
  
  // Data Management
  setRows: (rows) => {
    set({ rows, originalRows: rows, currentPage: 1 });
    // Update totalPages
    const newState = useDataTableStore.getState();
    const filtered = newState.getFilteredRows();
    const sorted = newState.getSortedRows(filtered);
    const totalPages = Math.max(1, Math.ceil(sorted.length / newState.pageSize));
    useDataTableStore.setState({ totalPages });
  },
  
  addRow: (row) => {
    const newRow: DataTableRow = {
      ...row,
      id: `row-${Date.now()}`,
    };
    set((state) => ({
      rows: [...state.rows, newRow],
      originalRows: [...state.originalRows, newRow],
    }));
  },
  
  updateRow: (id, updates) => {
    set((state) => ({
      rows: state.rows.map((row) => 
        row.id === id ? { ...row, ...updates } : row
      ),
      originalRows: state.originalRows.map((row) => 
        row.id === id ? { ...row, ...updates } : row
      ),
    }));
  },
  
  deleteRow: (id) => {
    set((state) => ({
      rows: state.rows.filter((row) => row.id !== id),
      originalRows: state.originalRows.filter((row) => row.id !== id),
      selectedRows: new Set([...state.selectedRows].filter((rowId) => rowId !== id)),
    }));
    get().setCurrentPage(1);
  },
  
  deleteSelectedRows: () => {
    const { selectedRows } = get();
    set((state) => ({
      rows: state.rows.filter((row) => !selectedRows.has(row.id)),
      originalRows: state.originalRows.filter((row) => !selectedRows.has(row.id)),
      selectedRows: new Set(),
      selectAll: false,
    }));
    get().setCurrentPage(1);
  },
  
  generateDummyData: (count = 100) => {
    const rows = Array.from({ length: count }, (_, i) => generateDummyRow(i + 1));
    const currentState = get();
    // Set rows baru
    set({ rows, originalRows: rows, currentPage: 1 });
    // Update totalPages - subscribe akan otomatis update, tapi kita pastikan dengan manual update juga
    const newState = useDataTableStore.getState();
    const filtered = newState.getFilteredRows();
    const sorted = newState.getSortedRows(filtered);
    const totalPages = Math.max(1, Math.ceil(sorted.length / newState.pageSize));
    useDataTableStore.setState({ totalPages });
  },
  
  resetData: () => {
    set({ rows: [], originalRows: [] });
  },
  
  // Pagination
  setCurrentPage: (page) => {
    const { totalPages } = get();
    const validPage = Math.max(1, Math.min(page, totalPages));
    set({ currentPage: validPage });
  },
  
  setPageSize: (size) => {
    set({ pageSize: size, currentPage: 1 });
    const state = get();
    const filtered = state.getFilteredRows();
    const sorted = state.getSortedRows(filtered);
    const totalPages = Math.ceil(sorted.length / size);
    set({ totalPages });
  },
  
  goToFirstPage: () => get().setCurrentPage(1),
  goToLastPage: () => {
    const { totalPages } = get();
    get().setCurrentPage(totalPages);
  },
  goToNextPage: () => {
    const { currentPage, totalPages } = get();
    if (currentPage < totalPages) {
      get().setCurrentPage(currentPage + 1);
    }
  },
  goToPreviousPage: () => {
    const { currentPage } = get();
    if (currentPage > 1) {
      get().setCurrentPage(currentPage - 1);
    }
  },
  
  // Sorting
  setSort: (column, direction) => {
    const dir = direction || (get().sortConfig.column === column && get().sortConfig.direction === 'asc' ? 'desc' : 'asc');
    set({ 
      sortConfig: { column, direction: dir },
      multiSort: [],
    });
  },
  
  toggleSort: (column) => {
    const { sortConfig } = get();
    if (sortConfig.column === column) {
      const newDirection = sortConfig.direction === 'asc' ? 'desc' : 'asc';
      set({ sortConfig: { column, direction: newDirection } });
    } else {
      set({ sortConfig: { column, direction: 'asc' } });
    }
  },
  
  addMultiSort: (column, direction) => {
    set((state) => {
      const existing = state.multiSort.find((s) => s.column === column);
      if (existing) {
        return {
          multiSort: state.multiSort.map((s) =>
            s.column === column ? { ...s, direction } : s
          ),
        };
      }
      return {
        multiSort: [...state.multiSort, { column, direction }],
      };
    });
  },
  
  removeMultiSort: (column) => {
    set((state) => ({
      multiSort: state.multiSort.filter((s) => s.column !== column),
    }));
  },
  
  clearSort: () => {
    set({ sortConfig: { column: null, direction: 'asc' }, multiSort: [] });
  },
  
  // Filtering
  setFilter: (key, value) => {
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      currentPage: 1,
    }));
  },
  
  resetFilters: () => {
    set({ filters: { ...defaultFilters }, currentPage: 1 });
  },
  
  // Selection
  toggleRowSelection: (id) => {
    set((state) => {
      const newSelected = new Set(state.selectedRows);
      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }
      return { 
        selectedRows: newSelected,
        selectAll: false,
      };
    });
  },
  
  toggleSelectAll: () => {
    const state = get();
    const filtered = state.getFilteredRows();
    const sorted = state.getSortedRows(filtered);
    const paginated = state.getPaginatedRows(sorted);
    
    const allSelected = paginated.every((row) => state.selectedRows.has(row.id));
    const newSelected = new Set(state.selectedRows);
    
    if (allSelected) {
      paginated.forEach((row) => newSelected.delete(row.id));
    } else {
      paginated.forEach((row) => newSelected.add(row.id));
    }
    
    set({
      selectedRows: newSelected,
      selectAll: !allSelected,
    });
  },
  
  clearSelection: () => {
    set({ selectedRows: new Set(), selectAll: false });
  },
  
  // Column Management
  toggleColumnVisibility: (column) => {
    set((state) => ({
      columnVisibility: {
        ...state.columnVisibility,
        [column]: !state.columnVisibility[column],
      },
    }));
  },
  
  resetColumnVisibility: () => {
    set({ columnVisibility: { ...defaultColumnVisibility } });
  },
  
  setColumnOrder: (order) => {
    set({ columnOrder: order });
  },
  
  // Getters
  getFilteredRows: () => {
    const { rows, filters } = get();
    let filtered = [...rows];
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter((row) =>
        row.name.toLowerCase().includes(searchLower) ||
        row.email.toLowerCase().includes(searchLower) ||
        row.department.toLowerCase().includes(searchLower)
      );
    }
    
    // Role filter
    if (filters.role !== 'all') {
      filtered = filtered.filter((row) => row.role === filters.role);
    }
    
    // Department filter
    if (filters.department !== 'all') {
      filtered = filtered.filter((row) => row.department === filters.department);
    }
    
    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter((row) => row.status === filters.status);
    }
    
    // Salary range filter
    if (filters.salaryRange.min !== null) {
      filtered = filtered.filter((row) => row.salary >= filters.salaryRange.min!);
    }
    if (filters.salaryRange.max !== null) {
      filtered = filtered.filter((row) => row.salary <= filters.salaryRange.max!);
    }
    
    // Date range filter
    if (filters.dateRange.start) {
      filtered = filtered.filter((row) => row.joinDate >= filters.dateRange.start!);
    }
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter((row) => row.joinDate <= endDate);
    }
    
    // Performance range filter
    if (filters.performanceRange.min !== null) {
      filtered = filtered.filter((row) => row.performance >= filters.performanceRange.min!);
    }
    if (filters.performanceRange.max !== null) {
      filtered = filtered.filter((row) => row.performance <= filters.performanceRange.max!);
    }
    
    return filtered;
  },
  
  getSortedRows: (rows) => {
    const { sortConfig, multiSort } = get();
    const rowsToSort = [...rows];
    
    // Multi-sort takes precedence
    if (multiSort.length > 0) {
      return rowsToSort.sort((a, b) => {
        for (const sort of multiSort) {
          if (!sort.column) continue;
          const aVal = a[sort.column];
          const bVal = b[sort.column];
          
          let comparison = 0;
          if (aVal < bVal) comparison = -1;
          if (aVal > bVal) comparison = 1;
          
          if (comparison !== 0) {
            return sort.direction === 'asc' ? comparison : -comparison;
          }
        }
        return 0;
      });
    }
    
    // Single sort
    if (sortConfig.column) {
      return rowsToSort.sort((a, b) => {
        const aVal = a[sortConfig.column!];
        const bVal = b[sortConfig.column!];
        
        let comparison = 0;
        if (aVal < bVal) comparison = -1;
        if (aVal > bVal) comparison = 1;
        
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    }
    
    return rowsToSort;
  },
  
  getPaginatedRows: (rows) => {
    const { currentPage, pageSize } = get();
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return rows.slice(start, end);
  },
  
  getTotalRows: () => {
    return get().getFilteredRows().length;
  },
  
  getSelectedCount: () => {
    return get().selectedRows.size;
  },
}));

// Helper untuk update totalPages setelah filter/sort
const updateTotalPages = () => {
  const state = useDataTableStore.getState();
  const filtered = state.getFilteredRows();
  const sorted = state.getSortedRows(filtered);
  const totalPages = Math.ceil(sorted.length / state.pageSize);
  if (totalPages !== state.totalPages) {
    useDataTableStore.setState({ totalPages });
  }
};

// Subscribe to changes untuk update totalPages
let lastFilters: string = '';
let lastPageSize: number = 0;
let lastSortColumn: keyof DataTableRow | null = null;
let lastSortDirection: 'asc' | 'desc' = 'asc';
let lastMultiSortLength: number = 0;
let lastRowsLength: number = 0;

useDataTableStore.subscribe((state) => {
  const currentFilters = JSON.stringify(state.filters);
  const currentSortColumn = state.sortConfig.column;
  const currentSortDirection = state.sortConfig.direction;
  const currentMultiSortLength = state.multiSort.length;
  const currentRowsLength = state.rows.length;
  
  if (
    currentFilters !== lastFilters ||
    state.pageSize !== lastPageSize ||
    currentSortColumn !== lastSortColumn ||
    currentSortDirection !== lastSortDirection ||
    currentMultiSortLength !== lastMultiSortLength ||
    currentRowsLength !== lastRowsLength
  ) {
    lastFilters = currentFilters;
    lastPageSize = state.pageSize;
    lastSortColumn = currentSortColumn;
    lastSortDirection = currentSortDirection;
    lastMultiSortLength = currentMultiSortLength;
    lastRowsLength = currentRowsLength;
    updateTotalPages();
  }
});


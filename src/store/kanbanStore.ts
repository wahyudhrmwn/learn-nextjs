import { create } from 'zustand';

// Types
export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface TaskLabel {
  id: string;
  name: string;
  color: string;
}

export interface TaskAssignee {
  id: string;
  name: string;
  avatar?: string;
}

export interface TaskComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: TaskLabel[];
  assignees: TaskAssignee[];
  dueDate?: Date;
  comments: TaskComment[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
}

// Default labels
export const DEFAULT_LABELS: TaskLabel[] = [
  { id: 'bug', name: 'Bug', color: '#ef4444' },
  { id: 'feature', name: 'Feature', color: '#3b82f6' },
  { id: 'enhancement', name: 'Enhancement', color: '#10b981' },
  { id: 'documentation', name: 'Documentation', color: '#8b5cf6' },
  { id: 'urgent', name: 'Urgent', color: '#f59e0b' },
  { id: 'design', name: 'Design', color: '#ec4899' },
];

// Default assignees
export const DEFAULT_ASSIGNEES: TaskAssignee[] = [
  { id: 'user1', name: 'John Doe', avatar: '👤' },
  { id: 'user2', name: 'Jane Smith', avatar: '👩' },
  { id: 'user3', name: 'Bob Johnson', avatar: '👨' },
  { id: 'user4', name: 'Alice Brown', avatar: '👧' },
];

// Column definitions
export const COLUMNS: Array<{ id: TaskStatus; title: string }> = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

// Interface untuk State di Store
interface KanbanState {
  tasks: Task[];
  labels: TaskLabel[];
  assignees: TaskAssignee[];
  editingTaskId: string | null;
  
  // Filter & Search
  searchQuery: string;
  selectedPriority: TaskPriority | 'all';
  selectedLabel: string | 'all';
  selectedAssignee: string | 'all';
  showOverdueOnly: boolean;
  
  // Drag & Drop
  draggedTaskId: string | null;
  draggedOverColumnId: TaskStatus | null;
  
  // Actions untuk CRUD
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, newStatus: TaskStatus, newIndex?: number) => void;
  
  // Task Details
  getTaskById: (id: string) => Task | undefined;
  setEditingTaskId: (id: string | null) => void;
  
  // Comments
  addComment: (taskId: string, comment: Omit<TaskComment, 'id' | 'createdAt'>) => void;
  deleteComment: (taskId: string, commentId: string) => void;
  
  // Labels & Assignees Management
  addLabel: (label: TaskLabel) => void;
  updateLabel: (id: string, updates: Partial<TaskLabel>) => void;
  deleteLabel: (id: string) => void;
  addAssignee: (assignee: TaskAssignee) => void;
  
  // Filter & Search Actions
  setSearchQuery: (query: string) => void;
  setSelectedPriority: (priority: TaskPriority | 'all') => void;
  setSelectedLabel: (labelId: string | 'all') => void;
  setSelectedAssignee: (assigneeId: string | 'all') => void;
  setShowOverdueOnly: (show: boolean) => void;
  resetFilters: () => void;
  
  // Drag & Drop Actions
  setDraggedTaskId: (taskId: string | null) => void;
  setDraggedOverColumnId: (columnId: TaskStatus | null) => void;
  
  // Getters
  getColumns: () => KanbanColumn[];
  getFilteredTasks: () => Task[];
  getStatistics: () => {
    total: number;
    byStatus: Record<TaskStatus, number>;
    byPriority: Record<TaskPriority, number>;
    overdue: number;
    dueToday: number;
    dueThisWeek: number;
  };
  
  // Generate dummy data
  generateDummyData: () => void;
}

// Helper function untuk generate dummy data
const generateDummyTasks = (labels: TaskLabel[], assignees: TaskAssignee[]): Task[] => {
  const tasks: Task[] = [];
  const now = new Date();
  
  const taskTitles = [
    'Implement user authentication',
    'Design landing page',
    'Setup database schema',
    'Create API endpoints',
    'Write unit tests',
    'Fix login bug',
    'Optimize database queries',
    'Add dark mode support',
    'Implement search functionality',
    'Create admin dashboard',
    'Setup CI/CD pipeline',
    'Write documentation',
    'Refactor code structure',
    'Add error handling',
    'Implement caching',
    'Create mobile responsive design',
    'Add analytics tracking',
    'Setup monitoring',
    'Implement file upload',
    'Create notification system',
  ];
  
  const descriptions = [
    'Implement secure user authentication with JWT tokens',
    'Design modern and responsive landing page',
    'Setup PostgreSQL database with proper schema',
    'Create RESTful API endpoints for all features',
    'Write comprehensive unit tests for all components',
    'Fix critical bug in login functionality',
    'Optimize slow database queries',
    'Add dark mode toggle and theme support',
    'Implement advanced search with filters',
    'Create comprehensive admin dashboard',
    'Setup continuous integration and deployment',
    'Write detailed API and user documentation',
    'Refactor code to follow best practices',
    'Add proper error handling and validation',
    'Implement Redis caching for performance',
    'Make all pages mobile responsive',
    'Add Google Analytics and tracking',
    'Setup application monitoring and logging',
    'Implement secure file upload system',
    'Create real-time notification system',
  ];
  
  const statuses: TaskStatus[] = ['todo', 'in-progress', 'review', 'done'];
  const priorities: TaskPriority[] = ['low', 'medium', 'high', 'critical'];
  
  for (let i = 0; i < taskTitles.length; i++) {
    const createdAt = new Date(now);
    createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 30));
    createdAt.setHours(Math.floor(Math.random() * 24));
    
    const updatedAt = new Date(createdAt);
    updatedAt.setDate(updatedAt.getDate() + Math.floor(Math.random() * 5));
    
    // Random due date (some in past, some in future)
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() + (Math.random() > 0.5 ? Math.floor(Math.random() * 14) : -Math.floor(Math.random() * 7)));
    
    // Random labels (1-3 labels)
    const taskLabels = labels
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 3) + 1);
    
    // Random assignees (1-2 assignees)
    const taskAssignees = assignees
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 2) + 1);
    
    tasks.push({
      id: `task-${i + 1}-${Date.now()}`,
      title: taskTitles[i],
      description: descriptions[i],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      labels: taskLabels,
      assignees: taskAssignees,
      dueDate: Math.random() > 0.3 ? dueDate : undefined,
      comments: [],
      createdAt,
      updatedAt,
      createdBy: 'system',
    });
  }
  
  return tasks;
};

// Membuat store dengan Zustand
export const useKanbanStore = create<KanbanState>((set, get) => ({
      // Initial state
      tasks: [],
      labels: DEFAULT_LABELS,
      assignees: DEFAULT_ASSIGNEES,
      editingTaskId: null,
      searchQuery: '',
      selectedPriority: 'all',
      selectedLabel: 'all',
      selectedAssignee: 'all',
      showOverdueOnly: false,
      draggedTaskId: null,
      draggedOverColumnId: null,

      // CREATE: Menambahkan task baru
      addTask: (taskData) => {
        const now = new Date();
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          comments: [],
          createdAt: now,
          updatedAt: now,
        };
        
        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));
      },

      // UPDATE: Mengupdate task
      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updates, updatedAt: new Date() }
              : task
          ),
          editingTaskId: null,
        }));
      },

      // DELETE: Menghapus task
      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
          editingTaskId: state.editingTaskId === id ? null : state.editingTaskId,
        }));
      },

      // MOVE: Memindahkan task ke column lain atau mengubah urutan
      moveTask: (taskId, newStatus, newIndex) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === taskId);
          if (!task) return state;
          
          // Remove task from current position
          const filteredTasks = state.tasks.filter((t) => t.id !== taskId);
          
          // Update task status
          const updatedTask = { ...task, status: newStatus, updatedAt: new Date() };
          
          // Insert at new position if specified
          if (newIndex !== undefined) {
            const tasksInColumn = filteredTasks.filter((t) => t.status === newStatus);
            const beforeTasks = tasksInColumn.slice(0, newIndex);
            const afterTasks = tasksInColumn.slice(newIndex);
            return {
              tasks: [
                ...filteredTasks.filter((t) => t.status !== newStatus),
                ...beforeTasks,
                updatedTask,
                ...afterTasks,
              ],
            };
          }
          
          // Just add to end of column
          return {
            tasks: [...filteredTasks, updatedTask],
          };
        });
      },

      // READ: Mendapatkan task berdasarkan ID
      getTaskById: (id) => {
        return get().tasks.find((task) => task.id === id);
      },

      // Set editing task ID
      setEditingTaskId: (id) => {
        set({ editingTaskId: id });
      },

      // Comments
      addComment: (taskId, commentData) => {
        const newComment: TaskComment = {
          ...commentData,
          id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: new Date(),
        };
        
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { ...task, comments: [...task.comments, newComment], updatedAt: new Date() }
              : task
          ),
        }));
      },

      deleteComment: (taskId, commentId) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { ...task, comments: task.comments.filter((c) => c.id !== commentId), updatedAt: new Date() }
              : task
          ),
        }));
      },

      // Labels Management
      addLabel: (label) => {
        set((state) => ({
          labels: [...state.labels, label],
        }));
      },

      updateLabel: (id, updates) => {
        set((state) => ({
          labels: state.labels.map((label) =>
            label.id === id ? { ...label, ...updates } : label
          ),
        }));
      },

      deleteLabel: (id) => {
        set((state) => ({
          labels: state.labels.filter((label) => label.id !== id),
          tasks: state.tasks.map((task) => ({
            ...task,
            labels: task.labels.filter((label) => label.id !== id),
          })),
        }));
      },

      // Assignees Management
      addAssignee: (assignee) => {
        set((state) => ({
          assignees: [...state.assignees, assignee],
        }));
      },

      // Filter & Search Actions
      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },

      setSelectedPriority: (priority) => {
        set({ selectedPriority: priority });
      },

      setSelectedLabel: (labelId) => {
        set({ selectedLabel: labelId });
      },

      setSelectedAssignee: (assigneeId) => {
        set({ selectedAssignee: assigneeId });
      },

      setShowOverdueOnly: (show) => {
        set({ showOverdueOnly: show });
      },

      resetFilters: () => {
        set({
          searchQuery: '',
          selectedPriority: 'all',
          selectedLabel: 'all',
          selectedAssignee: 'all',
          showOverdueOnly: false,
        });
      },

      // Drag & Drop Actions
      setDraggedTaskId: (taskId) => {
        set({ draggedTaskId: taskId });
      },

      setDraggedOverColumnId: (columnId) => {
        set({ draggedOverColumnId: columnId });
      },

      // Getters
      getColumns: () => {
        const { tasks } = get();
        return COLUMNS.map((column) => ({
          ...column,
          tasks: tasks.filter((task) => task.status === column.id),
        }));
      },

      getFilteredTasks: () => {
        const { tasks, searchQuery, selectedPriority, selectedLabel, selectedAssignee, showOverdueOnly } = get();
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        
        return tasks.filter((task) => {
          // Search filter
          if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            if (
              !task.title.toLowerCase().includes(query) &&
              !task.description.toLowerCase().includes(query)
            ) {
              return false;
            }
          }
          
          // Priority filter
          if (selectedPriority !== 'all' && task.priority !== selectedPriority) {
            return false;
          }
          
          // Label filter
          if (selectedLabel !== 'all' && !task.labels.some((label) => label.id === selectedLabel)) {
            return false;
          }
          
          // Assignee filter
          if (selectedAssignee !== 'all' && !task.assignees.some((assignee) => assignee.id === selectedAssignee)) {
            return false;
          }
          
          // Overdue filter
          if (showOverdueOnly) {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            if (dueDate >= now || task.status === 'done') return false;
          }
          
          return true;
        });
      },

      getStatistics: () => {
        const { tasks } = get();
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        
        const byStatus: Record<TaskStatus, number> = {
          todo: 0,
          'in-progress': 0,
          review: 0,
          done: 0,
        };
        
        const byPriority: Record<TaskPriority, number> = {
          low: 0,
          medium: 0,
          high: 0,
          critical: 0,
        };
        
        let overdue = 0;
        let dueToday = 0;
        let dueThisWeek = 0;
        
        tasks.forEach((task) => {
          byStatus[task.status]++;
          byPriority[task.priority]++;
          
          if (task.dueDate && task.status !== 'done') {
            const dueDate = new Date(task.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            
            if (dueDate < now) {
              overdue++;
            } else if (dueDate.getTime() === now.getTime()) {
              dueToday++;
            } else {
              const weekFromNow = new Date(now);
              weekFromNow.setDate(weekFromNow.getDate() + 7);
              if (dueDate <= weekFromNow) {
                dueThisWeek++;
              }
            }
          }
        });
        
        return {
          total: tasks.length,
          byStatus,
          byPriority,
          overdue,
          dueToday,
          dueThisWeek,
        };
      },

      // Generate dummy data
      generateDummyData: () => {
        const { labels, assignees } = get();
        const dummyTasks = generateDummyTasks(labels, assignees);
        set({ tasks: dummyTasks });
      },
    })
);


import { create } from 'zustand';

// Interface untuk Todo item
export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
}

// Interface untuk State di Store
interface TodoState {
  todos: Todo[];
  editingId: string | null;
  hasDummyData: boolean;
  
  // Actions untuk CRUD
  addTodo: (title: string, description: string) => void;
  updateTodo: (id: string, title: string, description: string) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  setEditingId: (id: string | null) => void;
  getTodoById: (id: string) => Todo | undefined;
  generateDummyData: () => void;
}

// Helper function untuk generate dummy data
const generateDummyTodos = (): Todo[] => {
  const dummyTodos: Todo[] = [];
  const now = new Date();
  
  // Data dummy untuk 30 hari terakhir
  const dummyTitles = [
    'Belajar Next.js',
    'Membuat CRUD API',
    'Setup Zustand Store',
    'Implementasi Dark Mode',
    'Membuat Dashboard',
    'Setup Tailwind CSS',
    'Membuat Komponen UI',
    'Testing Aplikasi',
    'Deploy ke Production',
    'Optimasi Performance',
    'Membuat Dokumentasi',
    'Code Review',
    'Fix Bug',
    'Update Dependencies',
    'Membuat Unit Test',
    'Setup CI/CD',
    'Membuat Landing Page',
    'Implementasi Authentication',
    'Setup Database',
    'Membuat API Endpoint',
  ];

  const dummyDescriptions = [
    'Mempelajari framework Next.js dan fitur-fiturnya',
    'Membuat API untuk CRUD operations',
    'Setup state management dengan Zustand',
    'Implementasi dark mode toggle',
    'Membuat dashboard dengan chart',
    'Konfigurasi Tailwind CSS',
    'Membuat komponen UI reusable',
    'Melakukan testing aplikasi',
    'Deploy aplikasi ke production',
    'Optimasi performa aplikasi',
    'Menulis dokumentasi proyek',
    'Melakukan code review',
    'Memperbaiki bug yang ditemukan',
    'Update dependencies ke versi terbaru',
    'Membuat unit test',
    'Setup continuous integration',
    'Membuat halaman landing',
    'Implementasi sistem autentikasi',
    'Setup database connection',
    'Membuat endpoint API',
  ];

  // Generate data untuk 30 hari terakhir
  for (let day = 0; day < 30; day++) {
    const date = new Date(now);
    date.setDate(date.getDate() - day);
    
    // Set waktu random dalam hari tersebut
    date.setHours(Math.floor(Math.random() * 24));
    date.setMinutes(Math.floor(Math.random() * 60));
    
    // Generate 1-4 todo per hari
    const todosPerDay = Math.floor(Math.random() * 4) + 1;
    
    for (let i = 0; i < todosPerDay; i++) {
      const randomIndex = Math.floor(Math.random() * dummyTitles.length);
      const isCompleted = Math.random() > 0.4; // 60% chance completed
      
      // Jika hari ini atau kemarin, lebih banyak yang belum selesai
      const completionChance = day <= 1 ? 0.3 : 0.6;
      const completed = Math.random() > completionChance;
      
      const todoDate = new Date(date);
      todoDate.setHours(todoDate.getHours() + i * 2); // Spread todo dalam hari
      
      dummyTodos.push({
        id: `dummy-${day}-${i}-${Date.now()}`,
        title: dummyTitles[randomIndex],
        description: dummyDescriptions[randomIndex],
        completed,
        createdAt: todoDate,
      });
    }
  }
  
  return dummyTodos;
};

// Membuat store dengan Zustand
export const useTodoStore = create<TodoState>((set, get) => ({
  // Initial state
  todos: [],
  editingId: null,
  hasDummyData: false,

  // CREATE: Menambahkan todo baru
  addTodo: (title: string, description: string) => {
    const newTodo: Todo = {
      id: Date.now().toString(),
      title,
      description,
      completed: false,
      createdAt: new Date(),
    };
    
    set((state) => ({
      todos: [...state.todos, newTodo],
    }));
  },

  // UPDATE: Mengupdate todo yang sudah ada
  updateTodo: (id: string, title: string, description: string) => {
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id
          ? { ...todo, title, description }
          : todo
      ),
      editingId: null, // Reset editing setelah update
    }));
  },

  // DELETE: Menghapus todo
  deleteTodo: (id: string) => {
    set((state) => ({
      todos: state.todos.filter((todo) => todo.id !== id),
      editingId: state.editingId === id ? null : state.editingId, // Reset jika yang dihapus sedang diedit
    }));
  },

  // UPDATE: Toggle status completed
  toggleTodo: (id: string) => {
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id
          ? { ...todo, completed: !todo.completed }
          : todo
      ),
    }));
  },

  // Helper: Set ID yang sedang diedit
  setEditingId: (id: string | null) => {
    set({ editingId: id });
  },

  // READ: Mendapatkan todo berdasarkan ID
  getTodoById: (id: string) => {
    return get().todos.find((todo) => todo.id === id);
  },

  // Generate dummy data untuk testing
  generateDummyData: () => {
    const existingTodos = get().todos;
    
    // Hapus dummy data yang sudah ada (berdasarkan ID pattern)
    const nonDummyTodos = existingTodos.filter(todo => !todo.id.startsWith('dummy-'));
    
    // Generate dummy data baru
    const dummyTodos = generateDummyTodos();
    
    // Gabungkan data user dengan dummy data
    const allTodos = [...nonDummyTodos, ...dummyTodos];
    
    // Sort berdasarkan tanggal (terbaru dulu)
    allTodos.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    
    set({
      todos: allTodos,
      hasDummyData: true,
    });
  },
}));


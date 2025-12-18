import { create } from 'zustand';

export interface PasswordEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

interface PasswordManagerState {
  passwords: PasswordEntry[];
  searchQuery: string;
  showPassword: Record<string, boolean>;
  editingId: string | null;

  addPassword: (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePassword: (id: string, entry: Partial<PasswordEntry>) => void;
  deletePassword: (id: string) => void;
  toggleShowPassword: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setEditingId: (id: string | null) => void;
  getFilteredPasswords: () => PasswordEntry[];
  copyToClipboard: (text: string) => Promise<void>;
}

export const usePasswordManagerStore = create<PasswordManagerState>((set, get) => ({
  passwords: [],
  searchQuery: '',
  showPassword: {},
  editingId: null,

  addPassword: (entry) => {
    const newEntry: PasswordEntry = {
      ...entry,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      passwords: [...state.passwords, newEntry],
    }));
  },

  updatePassword: (id, entry) => {
    set((state) => ({
      passwords: state.passwords.map((p) =>
        p.id === id
          ? { ...p, ...entry, updatedAt: new Date() }
          : p
      ),
      editingId: null,
    }));
  },

  deletePassword: (id) => {
    set((state) => ({
      passwords: state.passwords.filter((p) => p.id !== id),
      editingId: state.editingId === id ? null : state.editingId,
    }));
  },

  toggleShowPassword: (id) => {
    set((state) => ({
      showPassword: {
        ...state.showPassword,
        [id]: !state.showPassword[id],
      },
    }));
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setEditingId: (id) => {
    set({ editingId: id });
  },

  getFilteredPasswords: () => {
    const { passwords, searchQuery } = get();
    if (!searchQuery) return passwords;
    const query = searchQuery.toLowerCase();
    return passwords.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.username.toLowerCase().includes(query) ||
        p.url.toLowerCase().includes(query)
    );
  },

  copyToClipboard: async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  },
}));


import { create } from 'zustand';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  status: 'want-to-read' | 'reading' | 'completed' | 'dropped';
  rating: number; // 0-5
  review: string;
  startDate: Date | null;
  finishDate: Date | null;
  pages: number;
  currentPage: number;
  tags: string[];
  coverUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

interface BookLibraryState {
  books: Book[];
  searchQuery: string;
  filterStatus: string | null;
  filterGenre: string | null;
  selectedBook: string | null;

  addBook: (book: Omit<Book, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterStatus: (status: string | null) => void;
  setFilterGenre: (genre: string | null) => void;
  setSelectedBook: (id: string | null) => void;
  getFilteredBooks: () => Book[];
  getBookById: (id: string) => Book | undefined;
  getStats: () => {
    total: number;
    wantToRead: number;
    reading: number;
    completed: number;
    dropped: number;
    averageRating: number;
    totalPages: number;
  };
}

const genres = [
  'Fiction',
  'Non-Fiction',
  'Science Fiction',
  'Fantasy',
  'Mystery',
  'Romance',
  'Thriller',
  'Biography',
  'History',
  'Self-Help',
  'Business',
  'Technology',
  'Other',
];

export const useBookLibraryStore = create<BookLibraryState>((set, get) => ({
  books: [],
  searchQuery: '',
  filterStatus: null,
  filterGenre: null,
  selectedBook: null,

  addBook: (book) => {
    const newBook: Book = {
      ...book,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      books: [...state.books, newBook],
    }));
  },

  updateBook: (id, updates) => {
    set((state) => ({
      books: state.books.map((b) =>
        b.id === id ? { ...b, ...updates, updatedAt: new Date() } : b
      ),
    }));
  },

  deleteBook: (id) => {
    set((state) => ({
      books: state.books.filter((b) => b.id !== id),
      selectedBook: state.selectedBook === id ? null : state.selectedBook,
    }));
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setFilterStatus: (status) => {
    set({ filterStatus: status });
  },

  setFilterGenre: (genre) => {
    set({ filterGenre: genre });
  },

  setSelectedBook: (id) => {
    set({ selectedBook: id });
  },

  getFilteredBooks: () => {
    const { books, searchQuery, filterStatus, filterGenre } = get();
    let filtered = [...books];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.title.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query) ||
          b.isbn.toLowerCase().includes(query)
      );
    }

    if (filterStatus) {
      filtered = filtered.filter((b) => b.status === filterStatus);
    }

    if (filterGenre) {
      filtered = filtered.filter((b) => b.genre === filterGenre);
    }

    return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  },

  getBookById: (id) => {
    return get().books.find((b) => b.id === id);
  },

  getStats: () => {
    const { books } = get();
    const stats = {
      total: books.length,
      wantToRead: 0,
      reading: 0,
      completed: 0,
      dropped: 0,
      averageRating: 0,
      totalPages: 0,
    };

    let totalRating = 0;
    let ratedCount = 0;

    books.forEach((b) => {
      stats[b.status] += 1;
      if (b.rating > 0) {
        totalRating += b.rating;
        ratedCount += 1;
      }
      if (b.pages) {
        stats.totalPages += b.pages;
      }
    });

    stats.averageRating = ratedCount > 0 ? totalRating / ratedCount : 0;

    return stats;
  },
}));


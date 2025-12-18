import { create } from 'zustand';

// Interface untuk Product
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Kategori produk
export const PRODUCT_CATEGORIES = [
  'Elektronik',
  'Fashion',
  'Makanan & Minuman',
  'Kesehatan & Kecantikan',
  'Olahraga',
  'Buku',
  'Mainan',
  'Lainnya',
] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];

// Interface untuk State di Store
interface ProductState {
  products: Product[];
  editingId: string | null;
  
  // Filter & Search
  searchQuery: string;
  selectedCategory: string | 'all';
  sortBy: 'name' | 'price' | 'stock' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  
  // Actions untuk CRUD
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductStatus: (id: string) => void;
  setEditingId: (id: string | null) => void;
  getProductById: (id: string) => Product | undefined;
  
  // Actions untuk Filter & Search
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | 'all') => void;
  setSortBy: (sortBy: 'name' | 'price' | 'stock' | 'createdAt') => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  resetFilters: () => void;
  
  // Getters untuk filtered & sorted products
  getFilteredProducts: () => Product[];
  
  // Generate dummy data
  generateDummyData: () => void;
}

// Helper function untuk generate dummy data
const generateDummyProducts = (): Product[] => {
  const dummyProducts: Product[] = [];
  const now = new Date();
  
  const productNames = [
    'Laptop ASUS ROG',
    'Smartphone Samsung Galaxy',
    'Kemeja Formal Pria',
    'Sepatu Running Nike',
    'Buku Programming JavaScript',
    'Headphone Sony WH-1000XM4',
    'Kamera Canon EOS',
    'Jam Tangan Casio',
    'Tas Ransel Backpack',
    'Mouse Logitech MX Master',
    'Keyboard Mechanical',
    'Monitor LG UltraWide',
    'Speaker JBL Portable',
    'Power Bank 20000mAh',
    'Kabel USB-C',
    'Webcam HD 1080p',
    'Microphone USB',
    'Stand Laptop',
    'Mouse Pad Gaming',
    'Cooling Pad Laptop',
  ];
  
  const descriptions = [
    'Laptop gaming dengan performa tinggi untuk gaming dan productivity',
    'Smartphone flagship dengan kamera terdepan dan performa maksimal',
    'Kemeja formal berkualitas tinggi untuk acara resmi',
    'Sepatu running dengan teknologi cushioning terbaru',
    'Buku panduan lengkap untuk belajar JavaScript modern',
    'Headphone noise cancelling premium dengan kualitas audio tinggi',
    'Kamera DSLR profesional untuk fotografi dan videografi',
    'Jam tangan digital dengan fitur lengkap dan tahan air',
    'Tas ransel dengan banyak kompartemen dan tahan air',
    'Mouse ergonomis dengan precision tinggi untuk produktivitas',
    'Keyboard mekanis dengan switch responsif untuk typing',
    'Monitor ultra-wide untuk produktivitas dan gaming',
    'Speaker portable dengan bass yang kuat dan jernih',
    'Power bank kapasitas besar untuk charging cepat',
    'Kabel USB-C dengan fast charging dan data transfer',
    'Webcam HD untuk video call dan streaming berkualitas',
    'Microphone USB dengan kualitas audio studio',
    'Stand laptop ergonomis untuk kesehatan postur',
    'Mouse pad gaming dengan surface halus dan kontrol presisi',
    'Cooling pad untuk menjaga laptop tetap dingin',
  ];
  
  const prices = [1500000, 8000000, 250000, 1200000, 150000, 3500000, 12000000, 500000, 300000, 1200000, 800000, 5000000, 1500000, 200000, 50000, 800000, 1500000, 200000, 150000, 300000];
  
  const stocks = [15, 8, 50, 25, 100, 12, 5, 30, 40, 20, 35, 10, 18, 60, 200, 15, 8, 45, 80, 25];
  
  const categories: ProductCategory[] = [
    'Elektronik', 'Elektronik', 'Fashion', 'Olahraga', 'Buku',
    'Elektronik', 'Elektronik', 'Fashion', 'Fashion', 'Elektronik',
    'Elektronik', 'Elektronik', 'Elektronik', 'Elektronik', 'Elektronik',
    'Elektronik', 'Elektronik', 'Elektronik', 'Elektronik', 'Elektronik',
  ];
  
  for (let i = 0; i < productNames.length; i++) {
    const createdAt = new Date(now);
    createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 30));
    createdAt.setHours(Math.floor(Math.random() * 24));
    createdAt.setMinutes(Math.floor(Math.random() * 60));
    
    const updatedAt = new Date(createdAt);
    updatedAt.setDate(updatedAt.getDate() + Math.floor(Math.random() * 5));
    
    dummyProducts.push({
      id: `product-${i + 1}-${Date.now()}`,
      name: productNames[i],
      description: descriptions[i],
      price: prices[i],
      stock: stocks[i],
      category: categories[i],
      isActive: Math.random() > 0.2, // 80% aktif
      createdAt,
      updatedAt,
    });
  }
  
  return dummyProducts;
};

// Membuat store dengan Zustand
export const useProductStore = create<ProductState>((set, get) => ({
  // Initial state
  products: [],
  editingId: null,
  searchQuery: '',
  selectedCategory: 'all',
  sortBy: 'createdAt',
  sortOrder: 'desc',

  // CREATE: Menambahkan product baru
  addProduct: (productData) => {
    const now = new Date();
    const newProduct: Product = {
      ...productData,
      id: `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    };
    
    set((state) => ({
      products: [...state.products, newProduct],
    }));
  },

  // UPDATE: Mengupdate product yang sudah ada
  updateProduct: (id, productData) => {
    set((state) => ({
      products: state.products.map((product) =>
        product.id === id
          ? { ...product, ...productData, updatedAt: new Date() }
          : product
      ),
      editingId: null, // Reset editing setelah update
    }));
  },

  // DELETE: Menghapus product
  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((product) => product.id !== id),
      editingId: state.editingId === id ? null : state.editingId, // Reset jika yang dihapus sedang diedit
    }));
  },

  // UPDATE: Toggle status aktif/non-aktif
  toggleProductStatus: (id) => {
    set((state) => ({
      products: state.products.map((product) =>
        product.id === id
          ? { ...product, isActive: !product.isActive, updatedAt: new Date() }
          : product
      ),
    }));
  },

  // Helper: Set ID yang sedang diedit
  setEditingId: (id) => {
    set({ editingId: id });
  },

  // READ: Mendapatkan product berdasarkan ID
  getProductById: (id) => {
    return get().products.find((product) => product.id === id);
  },

  // Filter & Search Actions
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  setSortBy: (sortBy) => {
    set({ sortBy });
  },

  setSortOrder: (order) => {
    set({ sortOrder: order });
  },

  resetFilters: () => {
    set({
      searchQuery: '',
      selectedCategory: 'all',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  },

  // Getter untuk filtered & sorted products
  getFilteredProducts: () => {
    const { products, searchQuery, selectedCategory, sortBy, sortOrder } = get();
    
    let filtered = products;
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      );
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((product) => product.category === selectedCategory);
    }
    
    // Sort products
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'stock':
          comparison = a.stock - b.stock;
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  },

  // Generate dummy data untuk testing
  generateDummyData: () => {
    const dummyProducts = generateDummyProducts();
    set({ products: dummyProducts });
  },
}));


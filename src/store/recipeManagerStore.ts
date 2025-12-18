import { create } from 'zustand';

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  tags: string[];
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

interface RecipeManagerState {
  recipes: Recipe[];
  searchQuery: string;
  filterCategory: string | null;
  filterDifficulty: string | null;
  selectedRecipe: string | null;

  addRecipe: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRecipe: (id: string, updates: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterCategory: (category: string | null) => void;
  setFilterDifficulty: (difficulty: string | null) => void;
  setSelectedRecipe: (id: string | null) => void;
  getFilteredRecipes: () => Recipe[];
  getRecipeById: (id: string) => Recipe | undefined;
  getAllCategories: () => string[];
}

const categories = [
  'Appetizer',
  'Main Course',
  'Dessert',
  'Snack',
  'Beverage',
  'Breakfast',
  'Lunch',
  'Dinner',
];

export const useRecipeManagerStore = create<RecipeManagerState>((set, get) => ({
  recipes: [],
  searchQuery: '',
  filterCategory: null,
  filterDifficulty: null,
  selectedRecipe: null,

  addRecipe: (recipe) => {
    const newRecipe: Recipe = {
      ...recipe,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      recipes: [...state.recipes, newRecipe],
    }));
  },

  updateRecipe: (id, updates) => {
    set((state) => ({
      recipes: state.recipes.map((r) =>
        r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r
      ),
    }));
  },

  deleteRecipe: (id) => {
    set((state) => ({
      recipes: state.recipes.filter((r) => r.id !== id),
      selectedRecipe: state.selectedRecipe === id ? null : state.selectedRecipe,
    }));
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setFilterCategory: (category) => {
    set({ filterCategory: category });
  },

  setFilterDifficulty: (difficulty) => {
    set({ filterDifficulty: difficulty });
  },

  setSelectedRecipe: (id) => {
    set({ selectedRecipe: id });
  },

  getFilteredRecipes: () => {
    const { recipes, searchQuery, filterCategory, filterDifficulty } = get();
    let filtered = [...recipes];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          r.description.toLowerCase().includes(query) ||
          r.ingredients.some((ing) => ing.toLowerCase().includes(query))
      );
    }

    if (filterCategory) {
      filtered = filtered.filter((r) => r.category === filterCategory);
    }

    if (filterDifficulty) {
      filtered = filtered.filter((r) => r.difficulty === filterDifficulty);
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getRecipeById: (id) => {
    return get().recipes.find((r) => r.id === id);
  },

  getAllCategories: () => {
    const { recipes } = get();
    const categorySet = new Set<string>();
    recipes.forEach((r) => categorySet.add(r.category));
    return Array.from(categorySet).sort();
  },
}));


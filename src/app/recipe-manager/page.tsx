'use client';

import { useState } from 'react';
import { useRecipeManagerStore } from '@/store/recipeManagerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { ChefHat, Plus, Trash2, Edit, Search, Clock, Users } from 'lucide-react';

const categories = ['Appetizer', 'Main Course', 'Dessert', 'Snack', 'Beverage', 'Breakfast', 'Lunch', 'Dinner'];
const difficulties = ['easy', 'medium', 'hard'];

export default function RecipeManagerPage() {
  const {
    recipes,
    searchQuery,
    filterCategory,
    filterDifficulty,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    setSearchQuery,
    setFilterCategory,
    setFilterDifficulty,
    getFilteredRecipes,
  } = useRecipeManagerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ingredients: [''],
    instructions: [''],
    prepTime: 0,
    cookTime: 0,
    servings: 1,
    difficulty: 'easy' as const,
    category: categories[0],
    tags: [] as string[],
    imageUrl: '',
  });
  const [ingredientInput, setIngredientInput] = useState('');
  const [instructionInput, setInstructionInput] = useState('');

  const filteredRecipes = getFilteredRecipes();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateRecipe(editingId, formData);
      setEditingId(null);
    } else {
      addRecipe(formData);
    }
    setFormData({
      title: '',
      description: '',
      ingredients: [''],
      instructions: [''],
      prepTime: 0,
      cookTime: 0,
      servings: 1,
      difficulty: 'easy',
      category: categories[0],
      tags: [],
      imageUrl: '',
    });
    setIsAdding(false);
  };

  const handleEdit = (recipe: any) => {
    setFormData({
      title: recipe.title,
      description: recipe.description,
      ingredients: recipe.ingredients.length > 0 ? recipe.ingredients : [''],
      instructions: recipe.instructions.length > 0 ? recipe.instructions : [''],
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      servings: recipe.servings,
      difficulty: recipe.difficulty,
      category: recipe.category,
      tags: recipe.tags,
      imageUrl: recipe.imageUrl,
    });
    setEditingId(recipe.id);
    setIsAdding(true);
  };

  const addIngredient = () => {
    if (ingredientInput.trim()) {
      setFormData({
        ...formData,
        ingredients: [...formData.ingredients.filter(i => i.trim()), ingredientInput.trim()],
      });
      setIngredientInput('');
    }
  };

  const removeIngredient = (index: number) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    });
  };

  const addInstruction = () => {
    if (instructionInput.trim()) {
      setFormData({
        ...formData,
        instructions: [...formData.instructions.filter(i => i.trim()), instructionInput.trim()],
      });
      setInstructionInput('');
    }
  };

  const removeInstruction = (index: number) => {
    setFormData({
      ...formData,
      instructions: formData.instructions.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <ChefHat className="h-8 w-8" />
            Recipe Manager
          </h1>
          <p className="text-muted-foreground">
            Simpan dan kelola resep masakan favorit Anda
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari resep..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={filterCategory || ''}
              onChange={(e) => setFilterCategory(e.target.value || null)}
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </Select>
            <Select
              value={filterDifficulty || ''}
              onChange={(e) => setFilterDifficulty(e.target.value || null)}
            >
              <option value="">Semua Level</option>
              {difficulties.map((diff) => (
                <option key={diff} value={diff}>{diff}</option>
              ))}
            </Select>
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Resep
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Resep' : 'Tambah Resep Baru'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Judul Resep</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Kategori</Label>
                    <Select
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="prepTime">Prep Time (menit)</Label>
                    <Input
                      id="prepTime"
                      type="text"
                      inputMode="numeric"
                      value={formData.prepTime === 0 ? '' : formData.prepTime}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, prepTime: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cookTime">Cook Time (menit)</Label>
                    <Input
                      id="cookTime"
                      type="text"
                      inputMode="numeric"
                      value={formData.cookTime === 0 ? '' : formData.cookTime}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, cookTime: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="servings">Servings</Label>
                    <Input
                      id="servings"
                      type="text"
                      inputMode="numeric"
                      value={formData.servings === 0 ? '' : formData.servings}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, servings: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select
                      id="difficulty"
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                      required
                    >
                      {difficulties.map((diff) => (
                        <option key={diff} value={diff}>{diff}</option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Bahan-bahan</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={ingredientInput}
                      onChange={(e) => setIngredientInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addIngredient();
                        }
                      }}
                      placeholder="Tambahkan bahan (Enter)"
                    />
                    <Button type="button" onClick={addIngredient}>Tambah</Button>
                  </div>
                  <div className="space-y-2 mt-2">
                    {formData.ingredients.filter(i => i.trim()).map((ing, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="flex-1 text-sm">{ing}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeIngredient(idx)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Cara Membuat</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={instructionInput}
                      onChange={(e) => setInstructionInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addInstruction();
                        }
                      }}
                      placeholder="Tambahkan langkah (Enter)"
                    />
                    <Button type="button" onClick={addInstruction}>Tambah</Button>
                  </div>
                  <div className="space-y-2 mt-2">
                    {formData.instructions.filter(i => i.trim()).map((inst, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-sm font-medium">{idx + 1}.</span>
                        <span className="flex-1 text-sm">{inst}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeInstruction(idx)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit">{editingId ? 'Update' : 'Simpan'}</Button>
                  <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRecipes.map((recipe) => (
            <Card key={recipe.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle>{recipe.title}</CardTitle>
                    <CardDescription>{recipe.category}</CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(recipe)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteRecipe(recipe.id)}
                      className="h-8 w-8 p-0 text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{recipe.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{recipe.prepTime + recipe.cookTime} menit</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{recipe.servings} porsi</span>
                  </div>
                  <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                    {recipe.difficulty}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Bahan ({recipe.ingredients.length}):</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {recipe.ingredients.slice(0, 3).map((ing, idx) => (
                      <li key={idx}>• {ing}</li>
                    ))}
                    {recipe.ingredients.length > 3 && (
                      <li>... dan {recipe.ingredients.length - 3} lainnya</li>
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRecipes.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <ChefHat className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada resep yang disimpan</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

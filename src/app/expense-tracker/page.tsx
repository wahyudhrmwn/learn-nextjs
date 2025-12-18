'use client';

import { useState } from 'react';
import { useExpenseTrackerStore } from '@/store/expenseTrackerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DateInput } from '@/components/ui/date-input';
import { Select } from '@/components/ui/select';
import { format, startOfMonth, addMonths, subMonths } from 'date-fns';
import { DollarSign, Plus, Trash2, Edit, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react';

const categories = [
  'Makanan & Minuman',
  'Transportasi',
  'Belanja',
  'Hiburan',
  'Kesehatan',
  'Pendidikan',
  'Tagihan',
  'Lainnya',
];

export default function ExpenseTrackerPage() {
  const {
    expenses,
    selectedMonth,
    filterCategory,
    searchQuery,
    addExpense,
    updateExpense,
    deleteExpense,
    setSelectedMonth,
    setFilterCategory,
    setSearchQuery,
    getFilteredExpenses,
    getCategoryStats,
    getTotalExpenses,
  } = useExpenseTrackerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    amount: 0,
    category: categories[0],
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');

  const filteredExpenses = getFilteredExpenses();
  const categoryStats = getCategoryStats();
  const totalExpenses = getTotalExpenses();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateExpense(editingId, {
        ...formData,
        date: new Date(formData.date),
      });
      setEditingId(null);
    } else {
      addExpense({
        ...formData,
        date: new Date(formData.date),
      });
    }
    setFormData({
      title: '',
      amount: 0,
      category: categories[0],
      date: format(new Date(), 'yyyy-MM-dd'),
      description: '',
      tags: [],
    });
    setIsAdding(false);
  };

  const handleEdit = (expense: any) => {
    setFormData({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: format(new Date(expense.date), 'yyyy-MM-dd'),
      description: expense.description,
      tags: expense.tags,
    });
    setEditingId(expense.id);
    setIsAdding(true);
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <DollarSign className="h-8 w-8" />
            Expense Tracker
          </h1>
          <p className="text-muted-foreground">
            Lacak pengeluaran Anda dengan detail kategori dan analisis
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Bulan Ini</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rp {totalExpenses.toLocaleString('id-ID')}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Transaksi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredExpenses.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.keys(categoryStats).length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Rata-rata/Hari</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rp {Math.round(totalExpenses / 30).toLocaleString('id-ID')}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Date Navigation */}
        <Card className="mb-4">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedMonth(subMonths(selectedMonth, 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setSelectedMonth(new Date())}>
                  Bulan Ini
                </Button>
                <Button variant="outline" size="sm" onClick={() => setSelectedMonth(addMonths(selectedMonth, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <span className="ml-2 text-sm font-semibold">
                  {format(selectedMonth, 'MMMM yyyy')}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Input
                  placeholder="Cari pengeluaran..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 sm:w-64"
                />
                <Button onClick={() => setIsAdding(true)} className="gap-2 whitespace-nowrap">
                  <Plus className="h-4 w-4" />
                  Tambah
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filterCategory === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterCategory(null)}
                className="text-xs sm:text-sm"
              >
                Semua
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={filterCategory === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                  className="text-xs sm:text-sm"
                >
                  {cat}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Judul</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="amount">Jumlah (Rp)</Label>
                    <Input
                      id="amount"
                      type="text"
                      inputMode="numeric"
                      value={formData.amount === 0 ? '' : formData.amount}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, amount: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                  <div>
                    <DateInput
                      label="Tanggal"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Expenses List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredExpenses.length > 0 ? (
              filteredExpenses.map((expense) => (
                <Card key={expense.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="mb-1 text-lg">{expense.title}</CardTitle>
                        <CardDescription className="text-sm">
                          {format(new Date(expense.date), 'EEEE, d MMMM yyyy')}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(expense)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteExpense(expense.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                      <div className="text-2xl font-bold text-primary">
                        Rp {expense.amount.toLocaleString('id-ID')}
                      </div>
                      <span className="px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-full inline-block w-fit">
                        {expense.category}
                      </span>
                    </div>
                    {expense.description && (
                      <p className="text-sm text-muted-foreground pt-3 border-t">
                        {expense.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="h-full min-h-[400px] flex">
                <CardContent className="py-8 flex-1 flex flex-col items-center justify-center text-center">
                  <DollarSign className="h-10 w-10 mb-3 text-muted-foreground/50" />
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Belum ada pengeluaran untuk bulan ini
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    Klik tombol "Tambah" untuk menambahkan pengeluaran pertama Anda
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Statistics Sidebar */}
          <div className="lg:sticky lg:top-4">
            <Card className="h-full min-h-[400px] flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-4 w-4" />
                  Statistik Kategori
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 flex-1 flex flex-col">
                {Object.keys(categoryStats).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(categoryStats)
                      .sort(([, a], [, b]) => b.total - a.total)
                      .map(([category, stats]) => {
                        const percentage = totalExpenses > 0 ? (stats.total / totalExpenses) * 100 : 0;
                        return (
                          <div key={category} className="space-y-1.5">
                            <div className="flex justify-between items-center text-sm">
                              <span className="font-medium truncate flex-1 pr-2">{category}</span>
                              <span className="font-semibold text-primary shrink-0 text-xs">
                                Rp {stats.total.toLocaleString('id-ID')}
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-primary h-full rounded-full transition-all duration-300"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>{stats.count} transaksi</span>
                              <span className="font-medium">{percentage.toFixed(1)}%</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <TrendingUp className="h-8 w-8 mb-2 text-muted-foreground/50" />
                    <p className="text-xs text-muted-foreground">
                      Belum ada statistik
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


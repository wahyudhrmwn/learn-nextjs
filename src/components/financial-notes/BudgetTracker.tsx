'use client';

import { useState } from 'react';
import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CustomSelect, CustomSelectOption } from '@/components/ui/custom-select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit, Target } from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';

export default function BudgetTracker() {
  const {
    budgets,
    categories,
    getBudgetStatus,
    addBudget,
    updateBudget,
    deleteBudget,
    currency,
  } = useFinancialNotesStore();

  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    period: 'monthly' as 'monthly' | 'yearly',
  });

  const budgetStatus = getBudgetStatus();
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const budgetData = {
      category: formData.category,
      amount: parseFloat(formData.amount),
      period: formData.period,
      startDate: startOfMonth(new Date()),
      endDate: formData.period === 'monthly' ? endOfMonth(new Date()) : undefined,
      currency: currency,
    };

    if (editingBudget) {
      updateBudget(editingBudget, budgetData);
      setEditingBudget(null);
    } else {
      addBudget(budgetData);
    }

    setFormData({ category: '', amount: '', period: 'monthly' });
    setShowForm(false);
  };

  const handleEdit = (budget: any) => {
    setEditingBudget(budget.id);
    setFormData({
      category: budget.category,
      amount: budget.amount.toString(),
      period: budget.period,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus budget ini?')) {
      deleteBudget(id);
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-orange-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Budget Tracker
            </CardTitle>
            <CardDescription>Kelola dan pantau budget Anda</CardDescription>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Budget
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Kategori</label>
                  <CustomSelect
                    value={formData.category}
                    onChange={(value) => setFormData({ ...formData, category: value })}
                    placeholder="Pilih kategori"
                    required
                  >
                    {expenseCategories.map((cat) => (
                      <CustomSelectOption key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </CustomSelectOption>
                    ))}
                  </CustomSelect>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Jumlah Budget</label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={formData.amount === '' || formData.amount === '0' ? '' : formData.amount}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d*\.?\d*$/.test(value)) {
                        setFormData({ ...formData, amount: value });
                      }
                    }}
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Periode</label>
                  <CustomSelect
                    value={formData.period}
                    onChange={(value) => setFormData({ ...formData, period: value as any })}
                  >
                    <CustomSelectOption value="monthly">Bulanan</CustomSelectOption>
                    <CustomSelectOption value="yearly">Tahunan</CustomSelectOption>
                  </CustomSelect>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    {editingBudget ? 'Update' : 'Tambah'} Budget
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingBudget(null);
                      setFormData({ category: '', amount: '', period: 'monthly' });
                    }}
                  >
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {budgets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Belum ada budget yang ditetapkan</p>
          </div>
        ) : (
          <div className="space-y-4">
            {budgets.map((budget) => {
              const category = categories.find(c => c.id === budget.category);
              const status = budgetStatus[budget.category];
              
              if (!status) return null;

              const percentage = Math.min(status.percentage, 100);
              const isOverBudget = status.spent > status.budget;

              return (
                <Card key={budget.id} className="border-l-4 border-l-primary">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{category?.icon || '💰'}</span>
                        <div>
                          <h4 className="font-semibold">{category?.name || budget.category}</h4>
                          <p className="text-sm text-muted-foreground">
                            {format(budget.startDate, 'dd MMM yyyy', { locale: id })} -{' '}
                            {budget.endDate ? format(budget.endDate, 'dd MMM yyyy', { locale: id }) : 'Sekarang'}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(budget)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(budget.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Budget</span>
                        <span className="font-medium">{formatCurrency(status.budget)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Terpakai</span>
                        <span className={`font-medium ${isOverBudget ? 'text-red-600' : ''}`}>
                          {formatCurrency(status.spent)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Sisa</span>
                        <span className={`font-medium ${status.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {formatCurrency(status.remaining)}
                        </span>
                      </div>
                      
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Progress</span>
                          <span className="font-medium">{percentage.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${getProgressColor(percentage)}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>

                      {isOverBudget && (
                        <Badge variant="destructive" className="mt-2">
                          Budget Melebihi Limit!
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}


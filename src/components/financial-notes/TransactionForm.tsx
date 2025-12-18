'use client';

import { useState, useEffect } from 'react';
import { useFinancialNotesStore, type Transaction } from '@/store/financialNotesStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Save } from 'lucide-react';
import { format } from 'date-fns';

interface TransactionFormProps {
  transaction?: Transaction | null;
  onClose: () => void;
  onSave: () => void;
}

export default function TransactionForm({ transaction, onClose, onSave }: TransactionFormProps) {
  const { categories, addTransaction, updateTransaction } = useFinancialNotesStore();
  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    category: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    tags: '',
    currency: 'IDR',
    recurring: {
      enabled: false,
      frequency: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
      endDate: '',
    },
  });

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type,
        amount: transaction.amount.toString(),
        category: transaction.category,
        description: transaction.description,
        date: format(new Date(transaction.date), 'yyyy-MM-dd'),
        tags: transaction.tags.join(', '),
        currency: transaction.currency,
        recurring: {
          enabled: transaction.recurring?.enabled || false,
          frequency: transaction.recurring?.frequency || 'monthly',
          endDate: transaction.recurring?.endDate ? format(new Date(transaction.recurring.endDate), 'yyyy-MM-dd') : '',
        },
      });
    }
  }, [transaction]);

  const filteredCategories = categories.filter(cat => cat.type === formData.type);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const transactionData = {
      type: formData.type,
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
      date: new Date(formData.date),
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      currency: formData.currency,
      recurring: formData.recurring.enabled ? {
        enabled: true,
        frequency: formData.recurring.frequency,
        endDate: formData.recurring.endDate ? new Date(formData.recurring.endDate) : undefined,
      } : undefined,
    };

    if (transaction) {
      updateTransaction(transaction.id, transactionData);
    } else {
      addTransaction(transactionData);
    }

    onSave();
    onClose();
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{transaction ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}</CardTitle>
            <CardDescription>
              {transaction ? 'Ubah detail transaksi' : 'Catat pemasukan atau pengeluaran Anda'}
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={formData.type === 'income' ? 'default' : 'outline'}
              onClick={() => setFormData({ ...formData, type: 'income', category: '' })}
              className="flex-1"
            >
              💰 Pemasukan
            </Button>
            <Button
              type="button"
              variant={formData.type === 'expense' ? 'default' : 'outline'}
              onClick={() => setFormData({ ...formData, type: 'expense', category: '' })}
              className="flex-1"
            >
              💸 Pengeluaran
            </Button>
          </div>

          {/* Amount */}
          <div>
            <label className="text-sm font-medium mb-1 block">Jumlah</label>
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

          {/* Category */}
          <div>
            <label className="text-sm font-medium mb-1 block">Kategori</label>
            <Select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
            >
              <option value="">Pilih kategori</option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </Select>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium mb-1 block">Deskripsi</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tambahkan deskripsi transaksi..."
              rows={3}
            />
          </div>

          {/* Date */}
          <div>
            <DateInput
              label="Tanggal"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          {/* Tags */}
          <div>
            <label className="text-sm font-medium mb-1 block">Tags (pisahkan dengan koma)</label>
            <Input
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="rutin, kebutuhan, penting"
            />
          </div>

          {/* Currency */}
          <div>
            <label className="text-sm font-medium mb-1 block">Mata Uang</label>
            <Select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            >
              <option value="IDR">IDR - Rupiah</option>
              <option value="USD">USD - Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="SGD">SGD - Singapore Dollar</option>
            </Select>
          </div>

          {/* Recurring Transaction */}
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.recurring.enabled}
                onChange={(e) => setFormData({
                  ...formData,
                  recurring: { ...formData.recurring, enabled: e.target.checked }
                })}
                className="rounded"
              />
              <span className="text-sm font-medium">Transaksi Berulang</span>
            </label>
            
            {formData.recurring.enabled && (
              <div className="ml-6 space-y-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Frekuensi</label>
                  <Select
                    value={formData.recurring.frequency}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurring: { ...formData.recurring, frequency: e.target.value as any }
                    })}
                  >
                    <option value="daily">Harian</option>
                    <option value="weekly">Mingguan</option>
                    <option value="monthly">Bulanan</option>
                    <option value="yearly">Tahunan</option>
                  </Select>
                </div>
                <div>
                  <DateInput
                    label="Tanggal Berakhir (Opsional)"
                    value={formData.recurring.endDate}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurring: { ...formData.recurring, endDate: e.target.value }
                    })}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Batal
            </Button>
            <Button type="submit" className="flex-1">
              <Save className="h-4 w-4 mr-2" />
              Simpan
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}


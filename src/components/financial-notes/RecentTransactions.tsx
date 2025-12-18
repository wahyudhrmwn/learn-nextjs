'use client';

import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2 } from 'lucide-react';
import { format, isToday } from 'date-fns';
import { id } from 'date-fns/locale';

export default function RecentTransactions() {
  const {
    transactions,
    categories,
    setEditingTransaction,
    deleteTransaction,
    currency,
  } = useFinancialNotesStore();

  // Filter hanya transaksi hari ini
  const todayTransactions = transactions.filter(txn => {
    const txnDate = new Date(txn.date);
    return isToday(txnDate);
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatCurrency = (amount: number, curr: string = currency) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: curr,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getCategory = (categoryId: string) => {
    return categories.find(c => c.id === categoryId);
  };

  const handleEdit = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
      setEditingTransaction(transaction);
    }
  };

  const handleDelete = (transactionId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
      deleteTransaction(transactionId);
    }
  };

  if (todayTransactions.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>Tidak ada transaksi hari ini</p>
        <p className="text-sm mt-1">Transaksi yang Anda tambahkan hari ini akan muncul di sini</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todayTransactions.map((transaction) => {
        const category = getCategory(transaction.category);
        return (
          <div key={transaction.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <span className="text-2xl">{category?.icon || '💰'}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold">{category?.name || transaction.category}</p>
                    <Badge variant={transaction.type === 'income' ? 'default' : 'destructive'} className="text-xs">
                      {transaction.type === 'income' ? 'Masuk' : 'Keluar'}
                    </Badge>
                  </div>
                  {transaction.description && (
                    <p className="text-sm text-muted-foreground mb-1">
                      {transaction.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{format(new Date(transaction.date), 'HH:mm', { locale: id })}</span>
                    {transaction.tags.length > 0 && (
                      <>
                        <span>•</span>
                        <div className="flex gap-1">
                          {transaction.tags.map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </>
                    )}
                    {transaction.recurring?.enabled && (
                      <>
                        <span>•</span>
                        <Badge variant="secondary" className="text-xs">
                          🔄 {transaction.recurring.frequency}
                        </Badge>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right mr-4">
                  <p className={`text-lg font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount, transaction.currency)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(transaction.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(transaction.id)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}


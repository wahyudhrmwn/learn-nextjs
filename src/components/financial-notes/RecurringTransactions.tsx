'use client';

import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Calendar, X } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function RecurringTransactions() {
  const {
    transactions,
    categories,
    processRecurringTransactions,
    deleteTransaction,
    currency,
  } = useFinancialNotesStore();

  const recurringTransactions = transactions.filter(txn => txn.recurring?.enabled);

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

  const getFrequencyLabel = (frequency: string) => {
    const labels: Record<string, string> = {
      daily: 'Harian',
      weekly: 'Mingguan',
      monthly: 'Bulanan',
      yearly: 'Tahunan',
    };
    return labels[frequency] || frequency;
  };

  const handleProcess = () => {
    processRecurringTransactions();
    alert('Transaksi berulang telah diproses!');
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi berulang ini?')) {
      deleteTransaction(id);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Transaksi Berulang
            </CardTitle>
            <CardDescription>Kelola transaksi yang berulang secara otomatis</CardDescription>
          </div>
          <Button onClick={handleProcess} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Proses Sekarang
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recurringTransactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <RefreshCw className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Belum ada transaksi berulang</p>
            <p className="text-sm mt-1">Tambahkan transaksi dengan opsi "Transaksi Berulang"</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recurringTransactions.map((transaction) => {
              const category = getCategory(transaction.category);
              return (
                <Card key={transaction.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="text-2xl">{category?.icon || '💰'}</span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{category?.name || transaction.category}</h4>
                            <Badge variant={transaction.type === 'income' ? 'default' : 'destructive'}>
                              {transaction.type === 'income' ? 'Masuk' : 'Keluar'}
                            </Badge>
                            <Badge variant="secondary">
                              🔄 {getFrequencyLabel(transaction.recurring?.frequency || 'monthly')}
                            </Badge>
                          </div>
                          {transaction.description && (
                            <p className="text-sm text-muted-foreground mb-2">
                              {transaction.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                Mulai: {format(new Date(transaction.date), 'dd MMM yyyy', { locale: id })}
                              </span>
                            </div>
                            {transaction.recurring?.endDate && (
                              <div className="flex items-center gap-1">
                                <X className="h-3 w-3" />
                                <span>
                                  Berakhir: {format(new Date(transaction.recurring.endDate), 'dd MMM yyyy', { locale: id })}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className={`text-lg font-bold mt-2 ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                            {transaction.type === 'income' ? '+' : '-'}
                            {formatCurrency(transaction.amount, transaction.currency)}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(transaction.id)}
                        className="text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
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


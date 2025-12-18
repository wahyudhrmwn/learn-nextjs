'use client';

import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet, ArrowUpDown } from 'lucide-react';
import { startOfMonth, endOfMonth } from 'date-fns';

export default function FinancialStats() {
  const { getTotalIncome, getTotalExpense, getBalance, currency } = useFinancialNotesStore();
  
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const dateRange = { start: monthStart, end: monthEnd };

  const totalIncome = getTotalIncome(dateRange);
  const totalExpense = getTotalExpense(dateRange);
  const balance = getBalance(dateRange);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = [
    {
      title: 'Total Pemasukan',
      value: formatCurrency(totalIncome),
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950',
    },
    {
      title: 'Total Pengeluaran',
      value: formatCurrency(totalExpense),
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-950',
    },
    {
      title: 'Saldo',
      value: formatCurrency(balance),
      icon: Wallet,
      color: balance >= 0 ? 'text-blue-600' : 'text-orange-600',
      bgColor: balance >= 0 ? 'bg-blue-50 dark:bg-blue-950' : 'bg-orange-50 dark:bg-orange-950',
    },
    {
      title: 'Rasio',
      value: totalExpense > 0 ? `${Math.round((totalExpense / totalIncome) * 100)}%` : '0%',
      icon: ArrowUpDown,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
      description: 'Pengeluaran / Pemasukan',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.description && (
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}


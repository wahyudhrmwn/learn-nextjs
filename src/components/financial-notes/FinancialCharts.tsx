'use client';

import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, BarChart, Line, LineChart, Pie, PieChart, Cell, XAxis, YAxis, CartesianGrid, Legend, Tooltip } from 'recharts';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function FinancialCharts() {
  const { getTransactionsByMonth, getTransactionsByCategory, categories, currency } = useFinancialNotesStore();
  
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const dateRange = { start: monthStart, end: monthEnd };

  // Data untuk chart bulanan (6 bulan terakhir)
  const monthlyData = getTransactionsByMonth();
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const month = subMonths(now, 5 - i);
    const key = format(month, 'yyyy-MM');
    const income = monthlyData[key]?.income || 0;
    const expense = monthlyData[key]?.expense || 0;
    return {
      month: format(month, 'MMM yyyy', { locale: id }),
      income,
      expense,
    };
  });

  // Debug: Log data untuk memastikan data ada
  // console.log('Monthly Data:', monthlyData);
  // console.log('Last 6 Months:', last6Months);

  // Data untuk pie chart kategori pengeluaran
  const expenseByCategory = getTransactionsByCategory('expense', dateRange);
  const incomeByCategory = getTransactionsByCategory('income', dateRange);
  
  // Helper untuk mendapatkan nama kategori
  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? `${category.icon} ${category.name}` : categoryId;
  };

  const expenseChartData = Object.entries(expenseByCategory)
    .map(([categoryId, amount]) => {
      const category = categories.find(c => c.id === categoryId);
      return {
        categoryId,
        name: category ? category.name : categoryId,
        icon: category?.icon || '💰',
        value: amount,
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const incomeChartData = Object.entries(incomeByCategory)
    .map(([categoryId, amount]) => {
      const category = categories.find(c => c.id === categoryId);
      return {
        categoryId,
        name: category ? category.name : categoryId,
        icon: category?.icon || '💰',
        value: amount,
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const COLORS = ['#ef4444', '#f59e0b', '#ec4899', '#14b8a6', '#a855f7', '#f97316', '#06b6d4', '#64748b'];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      notation: 'compact',
    }).format(amount);
  };

  const formatCurrencyFull = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Custom tooltip untuk pie chart pengeluaran
  const CustomExpensePieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const total = expenseChartData.reduce((sum, item) => sum + item.value, 0);
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : '0';
      return (
        <div className="rounded-lg border bg-background p-2 shadow-md">
          <div className="flex items-center gap-2">
            <span className="text-lg">{data.payload.icon}</span>
            <div>
              <p className="font-semibold">{data.payload.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatCurrencyFull(data.value)}
              </p>
              <p className="text-xs text-muted-foreground">
                {percentage}% dari total
              </p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip untuk pie chart pemasukan
  const CustomIncomePieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const total = incomeChartData.reduce((sum, item) => sum + item.value, 0);
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : '0';
      return (
        <div className="rounded-lg border bg-background p-2 shadow-md">
          <div className="flex items-center gap-2">
            <span className="text-lg">{data.payload.icon}</span>
            <div>
              <p className="font-semibold">{data.payload.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatCurrencyFull(data.value)}
              </p>
              <p className="text-xs text-muted-foreground">
                {percentage}% dari total
              </p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const chartConfig = {
    income: {
      label: 'Pemasukan',
      color: '#10b981',
    },
    expense: {
      label: 'Pengeluaran',
      color: '#ef4444',
    },
  };

  // Custom tooltip untuk bar dan line chart
  const CustomBarLineTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-3 shadow-md">
          <p className="font-semibold mb-2">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm text-muted-foreground">{entry.name}</span>
                </div>
                <span className="font-semibold">{formatCurrencyFull(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Monthly Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Trend Bulanan</CardTitle>
          <CardDescription>Pemasukan dan pengeluaran 6 bulan terakhir</CardDescription>
        </CardHeader>
        <CardContent>
          {last6Months.length > 0 && last6Months.some(d => d.income > 0 || d.expense > 0) ? (
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={last6Months} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  tickFormatter={formatCurrency}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<CustomBarLineTooltip />} />
                <Legend />
                <Bar dataKey="income" fill="#10b981" name="Pemasukan" />
                <Bar dataKey="expense" fill="#ef4444" name="Pengeluaran" />
              </BarChart>
            </ChartContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              Tidak ada data untuk ditampilkan
            </div>
          )}
        </CardContent>
      </Card>

      {/* Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Grafik Garis</CardTitle>
          <CardDescription>Perbandingan pemasukan dan pengeluaran</CardDescription>
        </CardHeader>
        <CardContent>
          {last6Months.length > 0 && last6Months.some(d => d.income > 0 || d.expense > 0) ? (
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <LineChart data={last6Months} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  tickFormatter={formatCurrency}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<CustomBarLineTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#10b981" name="Pemasukan" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="expense" stroke="#ef4444" name="Pengeluaran" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ChartContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              Tidak ada data untuk ditampilkan
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense by Category Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Pengeluaran per Kategori</CardTitle>
          <CardDescription>Top 5 kategori pengeluaran bulan ini</CardDescription>
        </CardHeader>
        <CardContent>
          {expenseChartData.length > 0 ? (
            <div className="space-y-4">
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <PieChart>
                  <Pie
                    data={expenseChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expenseChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomExpensePieTooltip />} />
                </PieChart>
              </ChartContainer>
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 text-sm">
                {expenseChartData.map((entry, index) => (
                  <div key={entry.categoryId} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="flex-1 truncate">{entry.icon} {entry.name}</span>
                    <span className="font-medium">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              Tidak ada data pengeluaran
            </div>
          )}
        </CardContent>
      </Card>

      {/* Income by Category Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Pemasukan per Kategori</CardTitle>
          <CardDescription>Top 5 kategori pemasukan bulan ini</CardDescription>
        </CardHeader>
        <CardContent>
          {incomeChartData.length > 0 ? (
            <div className="space-y-4">
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <PieChart>
                  <Pie
                    data={incomeChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {incomeChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomIncomePieTooltip />} />
                </PieChart>
              </ChartContainer>
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 text-sm">
                {incomeChartData.map((entry, index) => (
                  <div key={entry.categoryId} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="flex-1 truncate">{entry.icon} {entry.name}</span>
                    <span className="font-medium">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              Tidak ada data pemasukan
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


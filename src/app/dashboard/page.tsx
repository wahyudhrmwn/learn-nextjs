'use client';

import { useState, useMemo } from 'react';
import { useTodoStore } from '@/store/todoStore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, CheckCircle2, Clock } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
} from '@/components/ui/chart';

type FilterType = 'all' | 'today' | 'week' | 'month';

export default function DashboardPage() {
  const { todos, generateDummyData, hasDummyData } = useTodoStore();
  const [filter, setFilter] = useState<FilterType>('all');

  // Filter data berdasarkan periode
  const filteredTodos = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    return todos.filter((todo) => {
      const todoDate = new Date(todo.createdAt);
      
      switch (filter) {
        case 'today':
          return todoDate >= today;
        case 'week':
          return todoDate >= weekAgo;
        case 'month':
          return todoDate >= monthAgo;
        default:
          return true;
      }
    });
  }, [todos, filter]);

  // Statistik
  const stats = useMemo(() => {
    const total = filteredTodos.length;
    const completed = filteredTodos.filter((t) => t.completed).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Data untuk chart (per hari dalam periode) - format untuk recharts
    const chartDataRaw = getChartData(filteredTodos, filter);
    
    // Tentukan apakah perlu format singkat (hanya tanggal) berdasarkan jumlah data
    const useShortFormat = chartDataRaw.length > 7;
    
    const chartData = chartDataRaw.map((item) => ({
      date: item.date,
      dateShort: item.dateShort, // Hanya tanggal untuk label X-axis
      dateFull: item.dateFull, // Tanggal lengkap untuk tooltip
      aktif: item.created,
      selesai: item.completed,
    }));

    return {
      total,
      completed,
      active,
      completionRate,
      chartData,
      useShortFormat,
    };
  }, [filteredTodos, filter]);

  // Chart config untuk recharts - warna disamakan dengan StatusDistribution
  const chartConfig = {
    aktif: {
      label: "Aktif",
      color: "#1a1a1a", // Dark grey untuk aktif (sama dengan bg-primary)
    },
    selesai: {
      label: "Selesai",
      color: "#666666", // Lighter grey untuk selesai (sama dengan bg-primary/60)
    },
  } satisfies ChartConfig;

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
            <BarChart3 className="h-8 w-8" />
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Analitik dan statistik dari todo list Anda
          </p>
        </div>

        {/* Filter dan Generate Dummy Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Filter Periode</CardTitle>
              <CardDescription>Pilih periode untuk melihat statistik</CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
                className="w-full"
              >
                <option value="all">Semua Waktu</option>
                <option value="today">Hari Ini</option>
                <option value="week">7 Hari Terakhir</option>
                <option value="month">Bulan Ini</option>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data Dummy</CardTitle>
              <CardDescription>
                Generate data dummy untuk 30 hari terakhir
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hasDummyData ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    ✓ Data dummy sudah di-generate
                  </p>
                  <Button
                    onClick={generateDummyData}
                    variant="outline"
                    className="w-full"
                  >
                    Generate Ulang Data Dummy
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={generateDummyData}
                  className="w-full"
                >
                  Generate Data Dummy
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Statistik Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Todo</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                {filter === 'all' ? 'Semua waktu' : `Periode ${filter}`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktif</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
              <p className="text-xs text-muted-foreground">
                Belum selesai
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Selesai</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completed}</div>
              <p className="text-xs text-muted-foreground">
                Sudah diselesaikan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tingkat Penyelesaian</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completionRate}%</div>
              <p className="text-xs text-muted-foreground">
                Dari total todo
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Grafik Todo per Hari</CardTitle>
            <CardDescription>
              Visualisasi jumlah todo yang dibuat dan diselesaikan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <BarChart accessibilityLayer data={stats.chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey={stats.useShortFormat ? "dateShort" : "date"}
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => {
                    // Jika format singkat, pastikan hanya angka
                    if (stats.useShortFormat) {
                      return value.replace(/\s+\w+$/, ''); // Hapus bulan jika ada
                    }
                    return value;
                  }}
                />
                <ChartTooltip 
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    
                    // Ambil tanggal lengkap dari payload jika ada
                    const fullDate = payload[0]?.payload?.dateFull || label;
                    
                    return (
                      <div className="rounded-lg border bg-popover p-3 shadow-md">
                        <div className="mb-2 font-semibold">{fullDate}</div>
                        <div className="space-y-2">
                          {payload.map((item, index) => {
                            const key = item.dataKey as string;
                            const config = chartConfig[key as keyof typeof chartConfig];
                            const color = config?.color || item.color || '#000';
                            
                            return (
                              <div key={index} className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                  <div
                                    className="h-3 w-3 rounded-full"
                                    style={{ backgroundColor: color }}
                                  />
                                  <span className="text-sm text-muted-foreground">
                                    {config?.label || item.name}
                                  </span>
                                </div>
                                <span className="font-semibold tabular-nums">
                                  {item.value?.toLocaleString()}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }}
                />
                <ChartLegend 
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  content={(props: any) => <ChartLegendContent {...props} />} 
                />
                <Bar
                  dataKey="aktif"
                  stackId="a"
                  fill={chartConfig.aktif.color}
                  radius={[0, 0, 4, 4]}
                />
                <Bar
                  dataKey="selesai"
                  stackId="a"
                  fill={chartConfig.selesai.color}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="flex-col items-start gap-2 text-sm">
            <div className="flex gap-2 leading-none font-medium">
              {stats.completionRate > 0 ? (
                <>
                  Tingkat penyelesaian {stats.completionRate}%{' '}
                  <TrendingUp className="h-4 w-4" />
                </>
              ) : (
                'Belum ada data yang selesai'
              )}
            </div>
            <div className="text-muted-foreground leading-none">
              Menampilkan data todo untuk periode yang dipilih
            </div>
          </CardFooter>
        </Card>

        {/* Detail Statistik */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Distribusi Status</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusDistribution 
                total={stats.total}
                active={stats.active}
                completed={stats.completed}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ringkasan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Todo</span>
                  <Badge variant="default">{stats.total}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Todo Aktif</span>
                  <Badge variant="secondary">{stats.active}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Todo Selesai</span>
                  <Badge variant="default">{stats.completed}</Badge>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-sm font-medium">Tingkat Penyelesaian</span>
                  <Badge variant="outline">{stats.completionRate}%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Komponen Distribusi Status
function StatusDistribution({ 
  total, 
  active, 
  completed 
}: { 
  total: number; 
  active: number; 
  completed: number;
}) {
  const activePercentage = total > 0 ? (active / total) * 100 : 0;
  const completedPercentage = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Aktif</span>
          <span className="font-medium">{active} ({Math.round(activePercentage)}%)</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-3">
          <div
            className="bg-primary h-3 rounded-full transition-all"
            style={{ width: `${activePercentage}%` }}
          />
        </div>
      </div>
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Selesai</span>
          <span className="font-medium">{completed} ({Math.round(completedPercentage)}%)</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-3">
          <div
            className="bg-primary/60 h-3 rounded-full transition-all"
            style={{ width: `${completedPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// Helper function untuk mendapatkan data chart
function getChartData(
  todos: Array<{ createdAt: Date; completed: boolean }>,
  filter: FilterType
): Array<{ 
  date: string; 
  dateShort: string; 
  dateFull: string; 
  created: number; 
  completed: number 
}> {
  const now = new Date();
  let days: number;
  let startDate: Date;

  switch (filter) {
    case 'today':
      days = 1;
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      days = 7;
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 6);
      break;
    case 'month':
      days = 30;
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 29);
      break;
    default:
      days = 7;
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 6);
  }

  const data: Array<{ 
    date: string; 
    dateShort: string; 
    dateFull: string; 
    created: number; 
    completed: number 
  }> = [];

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    // Format lengkap untuk tooltip (dengan bulan)
    const dateFull = date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long',
      year: 'numeric'
    });
    
    // Format dengan bulan singkat untuk label (jika data sedikit)
    const dateWithMonth = date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'short' 
    });
    
    // Format hanya tanggal (untuk data banyak)
    const dateShort = date.getDate().toString();

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const created = todos.filter((todo) => {
      const todoDate = new Date(todo.createdAt);
      return todoDate >= dayStart && todoDate <= dayEnd;
    }).length;

    const completed = todos.filter((todo) => {
      if (!todo.completed) return false;
      const todoDate = new Date(todo.createdAt);
      return todoDate >= dayStart && todoDate <= dayEnd;
    }).length;

    data.push({ 
      date: dateWithMonth, // Format dengan bulan untuk label default
      dateShort, // Hanya tanggal untuk data banyak
      dateFull, // Format lengkap untuk tooltip
      created, 
      completed 
    });
  }

  return data;
}


'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAnalyticsStore } from '@/store/analyticsStore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Target,
  Download,
  RefreshCw,
  Settings,
  BarChart3,
  Calendar,
  Zap,
} from 'lucide-react';

export default function AnalyticsPage() {
  const {
    filteredData,
    categoryData,
    performanceMetrics,
    timeRange,
    selectedMetrics,
    chartType,
    isLoading,
    autoRefresh,
    refreshInterval,
    setTimeRange,
    setSelectedMetrics,
    setChartType,
    setAutoRefresh,
    setRefreshInterval,
    generateDummyData,
    refreshData,
    getTotalRevenue,
    getTotalOrders,
    getTotalUsers,
    getAverageConversion,
    getGrowthRate,
    getTopCategories,
  } = useAnalyticsStore();

  const [isExporting, setIsExporting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [topCategoriesMetric, setTopCategoriesMetric] = useState<'revenue' | 'orders' | 'users' | 'products' | 'conversion' | 'avgOrderValue'>('revenue');

  // Auto refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refreshData();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, refreshData]);

  // Generate data on mount if empty
  useEffect(() => {
    // Generate data jika filteredData atau categoryData kosong
    if (filteredData.length === 0 || categoryData.length === 0) {
      generateDummyData();
    }
  }, [filteredData.length, categoryData.length, generateDummyData]);

  // Stats calculations
  const stats = useMemo(() => {
    const revenue = getTotalRevenue();
    const orders = getTotalOrders();
    const users = getTotalUsers();
    const conversion = getAverageConversion();
    const growth = getGrowthRate();

    return {
      revenue,
      orders,
      users,
      conversion,
      growth,
      avgOrderValue: orders > 0 ? revenue / orders : 0,
    };
  }, [filteredData, getTotalRevenue, getTotalOrders, getTotalUsers, getAverageConversion, getGrowthRate]);

  // Chart data preparation
  const chartData = useMemo(() => {
    return filteredData.map((point) => ({
      date: new Date(point.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      dateFull: point.date,
      revenue: point.revenue,
      orders: point.orders,
      users: point.users,
      products: point.products,
      conversion: point.conversion,
    }));
  }, [filteredData]);

  const topCategories = useMemo(() => {
    if (categoryData.length === 0) {
      return [];
    }
    return getTopCategories(5, topCategoriesMetric);
  }, [getTopCategories, topCategoriesMetric, categoryData.length]);
  
  // Hitung total semua kategori untuk persentase berdasarkan metric yang dipilih
  const totalCategoryValue = useMemo(() => {
    return topCategories.reduce((sum, category) => sum + category.value, 0);
  }, [topCategories]);
  
  // Mapping metric ke label dan unit
  const metricConfig = {
    revenue: { label: 'Revenue', unit: 'IDR', format: 'currency' as const },
    orders: { label: 'Orders', unit: '', format: 'number' as const },
    users: { label: 'Users', unit: '', format: 'number' as const },
    products: { label: 'Products', unit: '', format: 'number' as const },
    conversion: { label: 'Conversion', unit: '%', format: 'decimal' as const },
    avgOrderValue: { label: 'Avg Order Value', unit: 'IDR', format: 'currency' as const },
  };

  // Chart config
  const chartConfig: ChartConfig & { avgOrderValue?: { label: string; color: string } } = {
    revenue: {
      label: 'Revenue',
      color: '#3b82f6',
    },
    orders: {
      label: 'Orders',
      color: '#10b981',
    },
    users: {
      label: 'Users',
      color: '#f59e0b',
    },
    products: {
      label: 'Products',
      color: '#8b5cf6',
    },
    conversion: {
      label: 'Conversion',
      color: '#ec4899',
    },
    avgOrderValue: {
      label: 'Avg Order Value',
      color: '#6366f1', // Indigo color untuk Avg Order Value
    },
  };

  // Prepare pie/donut data berdasarkan selectedMetrics
  const pieData = useMemo(() => {
    if (selectedMetrics.length === 0) {
      return [];
    }
    return selectedMetrics.map((metric) => {
      const metricConfig = chartConfig[metric as keyof typeof chartConfig];
      const total = chartData.reduce((sum, item) => {
        const value = item[metric as keyof typeof item] as number;
        return sum + (value || 0);
      }, 0);
      return {
        name: metricConfig?.label || metric,
        value: total,
        color: metricConfig?.color || '#000',
      };
    });
  }, [selectedMetrics, chartData, chartConfig]);

  // Export functions
  const handleExportCSV = useCallback(() => {
    setIsExporting(true);
    
    const headers = ['Date', 'Revenue', 'Orders', 'Users', 'Products', 'Conversion (%)'];
    const rows = filteredData.map((point) => [
      point.date,
      point.revenue,
      point.orders,
      point.users,
      point.products,
      point.conversion.toFixed(2),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `analytics-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setIsExporting(false), 1000);
  }, [filteredData]);

  const handleExportJSON = useCallback(() => {
    setIsExporting(true);
    
    const data = {
      exportDate: new Date().toISOString(),
      timeRange,
      stats,
      data: filteredData,
      categories: categoryData,
      metrics: performanceMetrics,
    };

    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `analytics-${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setIsExporting(false), 1000);
  }, [filteredData, categoryData, performanceMetrics, timeRange, stats]);

  // Render chart berdasarkan type
  const renderChart = () => {
    // Jika tidak ada metric yang dipilih, jangan tampilkan chart
    if (selectedMetrics.length === 0) {
      return null;
    }
    
    const data = chartData;
    const metrics = selectedMetrics;

    switch (chartType) {
      case 'line':
        return (
          <ChartContainer config={chartConfig} className="w-full h-full">
            <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                angle={-45}
                textAnchor="end"
                height={45}
                interval="preserveStartEnd"
                tick={{ fontSize: 11 }}
              />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {metrics.map((metric) => {
                const metricConfig = chartConfig[metric as keyof typeof chartConfig];
                const color = metricConfig?.color || '#000';
                return (
                  <Line
                    key={metric}
                    type="monotone"
                    dataKey={metric}
                    stroke={color}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    name={metricConfig?.label || metric}
                  />
                );
              })}
            </LineChart>
          </ChartContainer>
        );

      case 'area':
        return (
          <ChartContainer config={chartConfig} className="w-full h-full">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                angle={-45}
                textAnchor="end"
                height={45}
                interval="preserveStartEnd"
                tick={{ fontSize: 11 }}
              />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {metrics.map((metric, index) => {
                const metricConfig = chartConfig[metric as keyof typeof chartConfig];
                const color = metricConfig?.color || '#000';
                // Untuk multiple metrics, gunakan opacity lebih rendah dan stroke lebih tebal
                // Setiap metric akan terlihat dengan warna yang berbeda
                const opacity = metrics.length > 1 ? 0.2 : 0.6;
                const strokeWidth = metrics.length > 1 ? 3 : 2;
                return (
                  <Area
                    key={metric}
                    type="monotone"
                    dataKey={metric}
                    stroke={color}
                    fill={color}
                    fillOpacity={opacity}
                    strokeWidth={strokeWidth}
                    name={metricConfig?.label || metric}
                    isAnimationActive={true}
                  />
                );
              })}
            </AreaChart>
          </ChartContainer>
        );

      case 'bar':
        return (
          <ChartContainer config={chartConfig} className="w-full h-full">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                angle={-45}
                textAnchor="end"
                height={45}
                interval="preserveStartEnd"
                tick={{ fontSize: 11 }}
              />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {metrics.map((metric) => {
                const metricConfig = chartConfig[metric as keyof typeof chartConfig];
                const color = metricConfig?.color || '#000';
                return (
                  <Bar
                    key={metric}
                    dataKey={metric}
                    fill={color}
                    radius={[4, 4, 0, 0]}
                    name={metricConfig?.label || metric}
                  />
                );
              })}
            </BarChart>
          </ChartContainer>
        );

      case 'pie':
      case 'donut':
        return (
          <ChartContainer config={chartConfig} className="w-full h-full">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={chartType === 'donut' ? 80 : 100}
                innerRadius={chartType === 'donut' ? 40 : 0}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ChartContainer>
        );

      case 'radar':
        // Untuk radar chart, kita perlu membuat data dengan struktur khusus
        // Setiap metric akan menjadi satu axis, jadi kita perlu membuat array dengan satu entry per metric
        const radarChartData = metrics.map((metric) => {
          const metricConfig = chartConfig[metric as keyof typeof chartConfig];
          const values = data.map((item) => {
            const value = item[metric as keyof typeof item] as number;
            return value || 0;
          });
          const avgValue = values.length > 0 
            ? values.reduce((sum, val) => sum + val, 0) / values.length 
            : 0;
          const maxValue = values.length > 0 ? Math.max(...values) : 100;
          const normalizedValue = maxValue > 0 ? (avgValue / maxValue) * 100 : 0;
          
          // Buat object dengan semua metrics sebagai properties
          const dataPoint: Record<string, string | number> = {
            label: metricConfig?.label || metric,
            fullMark: 100,
          };
          
          // Set nilai untuk metric ini, dan 0 untuk metric lain
          metrics.forEach((m) => {
            if (m === metric) {
              dataPoint[m] = normalizedValue;
            } else {
              dataPoint[m] = 0;
            }
          });
          
          return dataPoint;
        });
        
        return (
          <ChartContainer config={chartConfig} className="w-full h-full">
            <RadarChart data={radarChartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="label" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              {metrics.map((metric) => {
                const metricConfig = chartConfig[metric as keyof typeof chartConfig];
                const color = metricConfig?.color || '#000';
                return (
                  <Radar
                    key={metric}
                    name={metricConfig?.label || metric}
                    dataKey={metric}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.6}
                  />
                );
              })}
              <ChartTooltip content={<ChartTooltipContent />} />
            </RadarChart>
          </ChartContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
              <BarChart3 className="h-8 w-8" />
              Advanced Analytics & Reporting
            </h1>
            <p className="text-muted-foreground">
              Dashboard analitik dengan visualisasi data real-time dan export functionality
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            <Button
              variant="outline"
              onClick={refreshData}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <div className="relative">
              <Button
                variant="outline"
                onClick={handleExportCSV}
                disabled={isExporting || filteredData.length === 0}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Auto Refresh</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(e) => setAutoRefresh(e.target.checked)}
                      className="h-4 w-4"
                    />
                    <span className="text-sm text-muted-foreground">
                      {autoRefresh ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Refresh Interval (seconds)</label>
                  <Select
                    value={refreshInterval.toString()}
                    onChange={(e) => setRefreshInterval(Number(e.target.value))}
                  >
                    <option value="10">10s</option>
                    <option value="30">30s</option>
                    <option value="60">60s</option>
                    <option value="300">5m</option>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Chart Type</label>
                  <Select
                    value={chartType}
                    onChange={(e) => setChartType(e.target.value as any)}
                  >
                    <option value="line">Line</option>
                    <option value="area">Area</option>
                    <option value="bar">Bar</option>
                    <option value="pie">Pie</option>
                    <option value="donut">Donut</option>
                    <option value="radar">Radar</option>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  minimumFractionDigits: 0,
                }).format(stats.revenue)}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                {stats.growth >= 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                )}
                <span className={stats.growth >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {Math.abs(stats.growth).toFixed(1)}% dari periode sebelumnya
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.orders.toLocaleString('id-ID')}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Avg Order Value: {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  minimumFractionDigits: 0,
                }).format(stats.avgOrderValue)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.users.toLocaleString('id-ID')}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Conversion Rate: {stats.conversion.toFixed(2)}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.conversion.toFixed(2)}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                Rata-rata dari {filteredData.length} hari
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Filter & Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Time Range</label>
                <Select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as any)}
                >
                  <option value="today">Hari Ini</option>
                  <option value="week">7 Hari Terakhir</option>
                  <option value="month">30 Hari Terakhir</option>
                  <option value="quarter">3 Bulan Terakhir</option>
                  <option value="year">1 Tahun Terakhir</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Selected Metrics</label>
                <div className="flex flex-wrap gap-2">
                  {['revenue', 'orders', 'users', 'products', 'conversion'].map((metric) => (
                    <Badge
                      key={metric}
                      variant={selectedMetrics.includes(metric) ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => {
                        if (selectedMetrics.includes(metric)) {
                          setSelectedMetrics(selectedMetrics.filter((m) => m !== metric));
                        } else {
                          setSelectedMetrics([...selectedMetrics, metric]);
                        }
                      }}
                    >
                      {chartConfig[metric as keyof typeof chartConfig]?.label || metric}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Chart */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Analytics Chart</CardTitle>
            <CardDescription>
              Visualisasi data dengan chart type: {chartType}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96 gap-4">
                <p className="text-muted-foreground">Belum ada data</p>
                <Button onClick={generateDummyData}>Generate Data Dummy</Button>
              </div>
            ) : selectedMetrics.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96 gap-4">
                <p className="text-muted-foreground">Pilih minimal satu metric untuk menampilkan chart</p>
                <p className="text-sm text-muted-foreground">Gunakan filter di atas untuk memilih metric yang ingin ditampilkan</p>
              </div>
            ) : (
              <div className="w-full h-96 overflow-hidden">
                <div className="w-full h-full">
                  {renderChart()}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Metrics & Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>Target vs Actual Performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceMetrics.map((metric, index) => {
                  const percentage = (metric.value / metric.target) * 100;
                  // Map label ke metric key untuk Top Categories
                  const metricKeyMap: Record<string, 'revenue' | 'orders' | 'users' | 'products' | 'conversion' | 'avgOrderValue' | null> = {
                    'Revenue': 'revenue',
                    'Orders': 'orders',
                    'Users': 'users',
                    'Conversion': 'conversion',
                    'Avg Order Value': 'avgOrderValue',
                  };
                  const metricKey = metricKeyMap[metric.label] || null;
                  
                  // Semua metrics sekarang tersedia
                  const availableMetrics = ['revenue', 'orders', 'users', 'products', 'conversion', 'avgOrderValue'];
                  const isClickable = metricKey !== null && availableMetrics.includes(metricKey);
                  const isSelected = metricKey !== null && topCategoriesMetric === metricKey;
                  
                  // Get color dari chartConfig, fallback ke primary jika tidak ada
                  const metricColor = metricKey && (chartConfig as any)[metricKey]
                    ? (chartConfig as any)[metricKey].color
                    : '#3b82f6'; // Default blue
                  
                  return (
                    <div 
                      key={`metric-${metric.label}-${index}`}
                      className={`transition-all duration-200 rounded-lg p-3 -m-2 ${
                        isClickable 
                          ? `cursor-pointer ${
                              isSelected 
                                ? 'bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-l-4 border-primary shadow-md' 
                                : 'hover:bg-muted/30 hover:border-l-4 hover:border-muted'
                            }`
                          : 'opacity-60 cursor-not-allowed'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isClickable && metricKey !== null) {
                          setTopCategoriesMetric(metricKey);
                        }
                      }}
                      title={isClickable ? `Klik untuk melihat Top Categories berdasarkan ${metric.label}` : 'Metric ini tidak tersedia untuk Top Categories'}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm transition-all ${
                            isSelected 
                              ? 'font-bold text-primary' 
                              : 'font-medium text-muted-foreground'
                          }`}>
                            {metric.label}
                          </span>
                          {isSelected && (
                            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                              ✓
                            </span>
                          )}
                        </div>
                        <span className={`text-sm transition-all ${
                          isSelected 
                            ? 'font-semibold text-foreground' 
                            : 'font-medium text-muted-foreground'
                        }`}>
                          {metric.value.toLocaleString('id-ID')} {metric.unit} / {metric.target.toLocaleString('id-ID')} {metric.unit}
                        </span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${Math.min(percentage, 100)}%`,
                            backgroundColor: metricColor,
                            opacity: isSelected ? 1 : 0.7,
                            boxShadow: isSelected ? `0 0 8px ${metricColor}40` : 'none',
                          }}
                        />
                      </div>
                      <div className={`text-xs mt-1.5 transition-all ${
                        isSelected 
                          ? 'font-semibold text-primary' 
                          : 'text-muted-foreground'
                      }`}>
                        {percentage.toFixed(1)}% dari target
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Categories</CardTitle>
              <CardDescription>
                Kategori dengan {metricConfig[topCategoriesMetric].label.toLowerCase()} tertinggi berdasarkan {metricConfig[topCategoriesMetric].label.toLowerCase()} per kategori
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : topCategories.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 gap-2">
                  <p className="text-muted-foreground text-sm">Belum ada data kategori</p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={generateDummyData}
                  >
                    Generate Data Kategori
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {(() => {
                    const currentMetric = metricConfig[topCategoriesMetric];
                    
                    // Format value berdasarkan metric
                    const formatValue = (value: number) => {
                      switch (currentMetric.format) {
                        case 'currency':
                          return new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            minimumFractionDigits: 0,
                          }).format(value);
                        case 'decimal':
                          return `${value.toFixed(2)}${currentMetric.unit}`;
                        case 'number':
                          return `${value.toLocaleString('id-ID')}${currentMetric.unit ? ` ${currentMetric.unit}` : ''}`;
                        default:
                          return value.toString();
                      }
                    };
                    
                    return topCategories.map((category, index) => {
                      const percentage = totalCategoryValue > 0 
                        ? (category.value / totalCategoryValue) * 100 
                        : 0;
                      const rank = index + 1;
                    
                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-bold">
                              {rank}
                            </div>
                            <span className="text-sm font-medium">{category.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold block">
                              {formatValue(category.value)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {percentage.toFixed(1)}% dari total
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all bg-primary"
                            style={{ 
                              width: `${percentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  }).concat(
                    <div key="total" className="pt-2 border-t">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total {currentMetric.label} Kategori</span>
                        <span className="font-semibold">
                          {formatValue(totalCategoryValue)}
                        </span>
                      </div>
                    </div>
                  );
                  })()}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Export Options */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Export Data</CardTitle>
            <CardDescription>Download data dalam berbagai format</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Button
                onClick={handleExportCSV}
                disabled={isExporting || filteredData.length === 0}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button
                onClick={handleExportJSON}
                disabled={isExporting || filteredData.length === 0}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


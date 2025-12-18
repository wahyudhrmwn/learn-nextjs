'use client';

import { useState } from 'react';
import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X, Filter, Search } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export default function TransactionFilters() {
  const { categories, filters, setFilters, resetFilters, currency } = useFinancialNotesStore();
  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = (key: string, value: any) => {
    setFilters({ [key]: value });
  };

  const handleDateRangeChange = (type: 'start' | 'end', value: string) => {
    const currentRange = filters.dateRange || {
      start: startOfMonth(subMonths(new Date(), 1)),
      end: endOfMonth(new Date()),
    };
    
    setFilters({
      dateRange: {
        ...currentRange,
        [type]: new Date(value),
      },
    });
  };

  const quickDateRanges = [
    { label: 'Hari Ini', start: new Date(), end: new Date() },
    { label: 'Minggu Ini', start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), end: new Date() },
    { label: 'Bulan Ini', start: startOfMonth(new Date()), end: endOfMonth(new Date()) },
    { label: 'Bulan Lalu', start: startOfMonth(subMonths(new Date(), 1)), end: endOfMonth(subMonths(new Date(), 1)) },
    { label: '3 Bulan Terakhir', start: subMonths(new Date(), 3), end: new Date() },
    { label: '6 Bulan Terakhir', start: subMonths(new Date(), 6), end: new Date() },
  ];

  const applyQuickRange = (range: { start: Date; end: Date }) => {
    setFilters({ dateRange: range });
  };

  const hasActiveFilters = 
    filters.type !== 'all' ||
    filters.category ||
    filters.searchQuery ||
    filters.dateRange ||
    filters.minAmount ||
    filters.maxAmount ||
    filters.currency !== currency;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter & Pencarian
          </CardTitle>
          <div className="flex gap-2">
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                <X className="h-4 w-4 mr-1" />
                Reset
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Sembunyikan' : 'Tampilkan'}
            </Button>
          </div>
        </div>
      </CardHeader>
      {showFilters && (
        <CardContent className="space-y-4">
          {/* Search */}
          <div>
            <label className="text-sm font-medium mb-1 block flex items-center gap-2">
              <Search className="h-4 w-4" />
              Cari
            </label>
            <Input
              placeholder="Cari transaksi..."
              value={filters.searchQuery || ''}
              onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
            />
          </div>

          {/* Type Filter */}
          <div>
            <label className="text-sm font-medium mb-1 block">Tipe Transaksi</label>
            <Select
              value={filters.type || 'all'}
              onChange={(e) => handleFilterChange('type', e.target.value === 'all' ? undefined : e.target.value)}
            >
              <option value="all">Semua</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </Select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-sm font-medium mb-1 block">Kategori</label>
            <Select
              value={filters.category || ''}
              onChange={(e) => handleFilterChange('category', e.target.value || undefined)}
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </Select>
          </div>

          {/* Quick Date Ranges */}
          <div>
            <label className="text-sm font-medium mb-2 block">Rentang Waktu Cepat</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {quickDateRanges.map((range, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => applyQuickRange(range)}
                  className="text-xs"
                >
                  {range.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <DateInput
                label="Tanggal Mulai"
                value={filters.dateRange?.start ? format(filters.dateRange.start, 'yyyy-MM-dd') : ''}
                onChange={(e) => handleDateRangeChange('start', e.target.value)}
              />
            </div>
            <div>
              <DateInput
                label="Tanggal Akhir"
                value={filters.dateRange?.end ? format(filters.dateRange.end, 'yyyy-MM-dd') : ''}
                onChange={(e) => handleDateRangeChange('end', e.target.value)}
              />
            </div>
          </div>

          {/* Amount Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Jumlah Minimum</label>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={filters.minAmount === 0 ? '' : (filters.minAmount || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d*\.?\d*$/.test(value)) {
                    handleFilterChange('minAmount', value === '' ? undefined : parseFloat(value));
                  }
                }}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Jumlah Maksimum</label>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="Tidak terbatas"
                value={filters.maxAmount === 0 ? '' : (filters.maxAmount || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d*\.?\d*$/.test(value)) {
                    handleFilterChange('maxAmount', value === '' ? undefined : parseFloat(value));
                  }
                }}
              />
            </div>
          </div>

          {/* Currency Filter */}
          <div>
            <label className="text-sm font-medium mb-1 block">Mata Uang</label>
            <Select
              value={filters.currency || currency}
              onChange={(e) => handleFilterChange('currency', e.target.value || undefined)}
            >
              <option value="">Semua Mata Uang</option>
              <option value="IDR">IDR - Rupiah</option>
              <option value="USD">USD - Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="SGD">SGD - Singapore Dollar</option>
            </Select>
          </div>
        </CardContent>
      )}
    </Card>
  );
}


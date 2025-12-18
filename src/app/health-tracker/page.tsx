'use client';

import { useState } from 'react';
import { useHealthTrackerStore } from '@/store/healthTrackerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { format, startOfWeek, addDays } from 'date-fns';
import { Heart, Plus, Trash2, Edit, ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';

const healthTypes = [
  { value: 'weight', label: 'Berat Badan', unit: 'kg', icon: '⚖️' },
  { value: 'steps', label: 'Langkah', unit: 'langkah', icon: '👣' },
  { value: 'water', label: 'Air', unit: 'gelas', icon: '💧' },
  { value: 'sleep', label: 'Tidur', unit: 'jam', icon: '😴' },
  { value: 'exercise', label: 'Olahraga', unit: 'menit', icon: '🏃' },
  { value: 'calories', label: 'Kalori', unit: 'kcal', icon: '🔥' },
];

export default function HealthTrackerPage() {
  const {
    records,
    selectedDate,
    selectedWeek,
    filterType,
    addRecord,
    updateRecord,
    deleteRecord,
    setSelectedDate,
    setSelectedWeek,
    setFilterType,
    getRecordsByDate,
    getRecordsByType,
    getWeekRecords,
    getStats,
  } = useHealthTrackerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    type: 'weight' as const,
    value: 0,
    unit: '',
    notes: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  const stats = getStats();
  const weekRecords = getWeekRecords();
  const recordsForDate = getRecordsByDate(selectedDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedType = healthTypes.find((t) => t.value === formData.type);
    if (editingId) {
      updateRecord(editingId, {
        ...formData,
        unit: formData.unit || selectedType?.unit || '',
        date: new Date(formData.date),
      });
      setEditingId(null);
    } else {
      addRecord({
        ...formData,
        unit: formData.unit || selectedType?.unit || '',
        date: new Date(formData.date),
      });
    }
    setFormData({
      type: 'weight',
      value: 0,
      unit: '',
      notes: '',
      date: format(new Date(), 'yyyy-MM-dd'),
    });
    setIsAdding(false);
  };

  const handleEdit = (record: any) => {
    setFormData({
      type: record.type,
      value: record.value,
      unit: record.unit,
      notes: record.notes,
      date: format(new Date(record.date), 'yyyy-MM-dd'),
    });
    setEditingId(record.id);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setFormData({
      type: 'weight',
      value: 0,
      unit: '',
      notes: '',
      date: format(new Date(), 'yyyy-MM-dd'),
    });
    setEditingId(null);
    setIsAdding(false);
  };

  const previousWeek = () => {
    setSelectedWeek(addDays(selectedWeek, -7));
  };

  const nextWeek = () => {
    setSelectedWeek(addDays(selectedWeek, 7));
  };

  const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Heart className="h-8 w-8" />
            Health Tracker
          </h1>
          <p className="text-muted-foreground">
            Lacak kesehatan dan kebugaran Anda setiap hari
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Berat Badan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.weight.current || 0} kg</div>
              {stats.weight.change !== 0 && (
                <div className={`text-sm flex items-center gap-1 mt-1 ${
                  stats.weight.change > 0 ? 'text-red-500' : 'text-green-500'
                }`}>
                  {stats.weight.change > 0 ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {Math.abs(stats.weight.change).toFixed(1)} kg
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Langkah (Rata-rata)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.steps.average.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground mt-1">Total: {stats.steps.total.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Air (Rata-rata)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.water.average} gelas</div>
              <div className="text-sm text-muted-foreground mt-1">Total: {stats.water.total} gelas</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tidur (Rata-rata)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.sleep.average} jam</div>
              <div className="text-sm text-muted-foreground mt-1">Total: {stats.sleep.total} jam</div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={previousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSelectedWeek(new Date())}>
              Minggu Ini
            </Button>
            <Button variant="outline" size="sm" onClick={nextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="ml-4 text-sm font-medium">
              {format(weekStart, 'd MMM')} - {format(addDays(weekStart, 6), 'd MMM yyyy')}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant={filterType === null ? 'default' : 'outline'}
              onClick={() => setFilterType(null)}
            >
              Semua
            </Button>
            {healthTypes.map((type) => (
              <Button
                key={type.value}
                variant={filterType === type.value ? 'default' : 'outline'}
                onClick={() => setFilterType(filterType === type.value ? null : type.value)}
              >
                {type.icon} {type.label}
              </Button>
            ))}
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2 md:ml-auto">
            <Plus className="h-4 w-4" />
            Tambah Data
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Data Kesehatan' : 'Tambah Data Kesehatan'}</CardTitle>
              <CardDescription>
                {editingId ? 'Ubah data kesehatan' : 'Catat data kesehatan Anda'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="type">Jenis</Label>
                  <Select
                    id="type"
                    value={formData.type}
                    onChange={(e) => {
                      const type = e.target.value as typeof formData.type;
                      const selectedType = healthTypes.find((t) => t.value === type);
                      setFormData({
                        ...formData,
                        type,
                        unit: selectedType?.unit || '',
                      });
                    }}
                    required
                  >
                    {healthTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="value">Nilai</Label>
                  <Input
                    id="value"
                    type="text"
                    inputMode="decimal"
                    value={formData.value === 0 ? '' : formData.value}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d*\.?\d*$/.test(value)) {
                        setFormData({ ...formData, value: value === '' ? 0 : Number(value) });
                      }
                    }}
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="kg, langkah, gelas, dll"
                  />
                </div>
                <div>
                  <DateInput
                    label="Tanggal"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Catatan</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Catatan tambahan (opsional)"
                    rows={3}
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">{editingId ? 'Update' : 'Simpan'}</Button>
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {(filterType ? getRecordsByType(filterType) : weekRecords)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((record) => {
              const typeInfo = healthTypes.find((t) => t.value === record.type);
              return (
                <Card key={record.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">{typeInfo?.icon}</span>
                          <CardTitle>{typeInfo?.label}</CardTitle>
                        </div>
                        <CardDescription>
                          {format(new Date(record.date), 'EEEE, d MMMM yyyy')}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(record)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteRecord(record.id)}
                          className="h-8 w-8 p-0 text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold mb-2">
                      {record.value} {record.unit}
                    </div>
                    {record.notes && (
                      <p className="text-sm text-muted-foreground">{record.notes}</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
        </div>

        {weekRecords.length === 0 && !filterType && (
          <Card className="text-center py-12">
            <CardContent>
              <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada data kesehatan untuk minggu ini</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


'use client';

import { useState } from 'react';
import { useTimeTrackerStore } from '@/store/timeTrackerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { Clock, Play, Square, Plus, Trash2, Edit, TrendingUp } from 'lucide-react';

export default function TimeTrackerPage() {
  const {
    entries,
    activeEntry,
    selectedDate,
    filterCategory,
    filterTag,
    startTracking,
    stopTracking,
    addEntry,
    updateEntry,
    deleteEntry,
    setSelectedDate,
    setFilterCategory,
    setFilterTag,
    getEntriesByDate,
    getFilteredEntries,
    getTotalTime,
    getCategoryStats,
    getTagStats,
  } = useTimeTrackerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    task: '',
    category: '',
    description: '',
    tags: [] as string[],
    duration: 0,
  });
  const [tagInput, setTagInput] = useState('');

  const filteredEntries = getFilteredEntries();
  const entriesForDate = getEntriesByDate(selectedDate);
  const totalTime = getTotalTime(selectedDate);
  const categoryStats = getCategoryStats();
  const tagStats = getTagStats();
  const allCategories = Array.from(new Set(entries.map((e) => e.category))).filter(Boolean);
  const allTags = Array.from(new Set(entries.flatMap((e) => e.tags))).filter(Boolean);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}j ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateEntry(editingId, {
        ...formData,
        tags: formData.tags,
      });
      setEditingId(null);
    } else {
      addEntry({
        ...formData,
        startTime: new Date(),
        endTime: new Date(),
        tags: formData.tags,
      });
    }
    setFormData({
      task: '',
      category: '',
      description: '',
      tags: [],
      duration: 0,
    });
    setIsAdding(false);
  };

  const handleEdit = (entry: any) => {
    setFormData({
      task: entry.task,
      category: entry.category,
      description: entry.description,
      tags: entry.tags,
      duration: entry.duration,
    });
    setEditingId(entry.id);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setFormData({
      task: '',
      category: '',
      description: '',
      tags: [],
      duration: 0,
    });
    setEditingId(null);
    setIsAdding(false);
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
  };

  const handleStartTracking = () => {
    if (formData.task.trim()) {
      startTracking(formData.task, formData.category, formData.description, formData.tags);
      setFormData({
        task: '',
        category: '',
        description: '',
        tags: [],
        duration: 0,
      });
      setIsAdding(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Clock className="h-8 w-8" />
            Time Tracker
          </h1>
          <p className="text-muted-foreground">
            Lacak waktu yang Anda habiskan untuk berbagai aktivitas
          </p>
        </div>

        {/* Active Timer */}
        {activeEntry && (
          <Card className="mb-6 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
                Sedang Melacak
              </CardTitle>
              <CardDescription>{activeEntry.task}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">
                    {format(new Date(activeEntry.startTime), 'HH:mm')} - Sekarang
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Kategori: {activeEntry.category || 'Tidak ada'}
                  </div>
                </div>
                <Button onClick={stopTracking} variant="destructive" className="gap-2">
                  <Square className="h-4 w-4" />
                  Stop
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Hari Ini</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatDuration(totalTime)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Entri</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{entries.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allCategories.length}</div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <DateInput
              value={format(selectedDate, 'yyyy-MM-dd')}
              onChange={(e) => setSelectedDate(new Date(e.target.value))}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={filterCategory === null ? 'default' : 'outline'}
              onClick={() => setFilterCategory(null)}
            >
              Semua Kategori
            </Button>
            {allCategories.map((cat) => (
              <Button
                key={cat}
                variant={filterCategory === cat ? 'default' : 'outline'}
                onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Entry
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Entry' : 'Tambah Entry Baru'}</CardTitle>
              <CardDescription>
                {editingId ? 'Ubah entry waktu' : 'Tambahkan atau mulai tracking waktu'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="task">Task / Aktivitas</Label>
                  <Input
                    id="task"
                    value={formData.task}
                    onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                    placeholder="Nama aktivitas"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Kategori</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Contoh: Work, Study, Exercise"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Deskripsi aktivitas (opsional)"
                    rows={3}
                  />
                </div>
                {editingId && (
                  <div>
                    <Label htmlFor="duration">Durasi (menit)</Label>
                    <Input
                      id="duration"
                      type="text"
                      inputMode="numeric"
                      value={formData.duration === 0 ? '' : formData.duration}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, duration: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                )}
                <div>
                  <Label htmlFor="tags">Tags</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="tags"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                      placeholder="Tambahkan tag (Enter)"
                    />
                    <Button type="button" onClick={addTag}>
                      Tambah
                    </Button>
                  </div>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded text-sm"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="hover:text-destructive"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!editingId && !activeEntry && (
                    <Button type="button" onClick={handleStartTracking} className="gap-2">
                      <Play className="h-4 w-4" />
                      Mulai Tracking
                    </Button>
                  )}
                  {editingId && (
                    <Button type="submit">Update</Button>
                  )}
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {filteredEntries.map((entry) => (
            <Card key={entry.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle>{entry.task}</CardTitle>
                    <CardDescription>
                      {format(new Date(entry.startTime), 'EEEE, d MMMM yyyy HH:mm')}
                      {entry.endTime && ` - ${format(new Date(entry.endTime), 'HH:mm')}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(entry)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteEntry(entry.id)}
                      className="h-8 w-8 p-0 text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-2xl font-bold">{formatDuration(entry.duration)}</div>
                  {entry.category && (
                    <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                      {entry.category}
                    </span>
                  )}
                </div>
                {entry.description && (
                  <p className="text-sm text-muted-foreground mb-2">{entry.description}</p>
                )}
                {entry.tags.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-muted rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredEntries.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {filterCategory || filterTag ? 'Tidak ada entry yang ditemukan' : 'Belum ada entry waktu'}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Category Stats */}
        {Object.keys(categoryStats).length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Statistik Kategori
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(categoryStats)
                  .sort(([, a], [, b]) => b - a)
                  .map(([category, minutes]) => (
                    <div key={category} className="flex items-center justify-between">
                      <span>{category}</span>
                      <span className="font-semibold">{formatDuration(minutes)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


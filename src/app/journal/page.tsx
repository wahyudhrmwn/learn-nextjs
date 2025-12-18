'use client';

import { useState } from 'react';
import { useJournalStore } from '@/store/journalStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { BookOpen, Plus, Trash2, Edit, Search, Calendar, Tag } from 'lucide-react';

const moods = [
  { emoji: '😊', label: 'Senang' },
  { emoji: '😢', label: 'Sedih' },
  { emoji: '😡', label: 'Marah' },
  { emoji: '😴', label: 'Lelah' },
  { emoji: '😍', label: 'Cinta' },
  { emoji: '🤔', label: 'Berpikir' },
  { emoji: '😌', label: 'Tenang' },
  { emoji: '😎', label: 'Percaya Diri' },
];

export default function JournalPage() {
  const {
    entries,
    selectedDate,
    searchQuery,
    selectedMood,
    selectedTag,
    addEntry,
    updateEntry,
    deleteEntry,
    setSelectedDate,
    setSearchQuery,
    setSelectedMood,
    setSelectedTag,
    getEntryByDate,
    getFilteredEntries,
    getAllTags,
    getMoodStats,
  } = useJournalStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    mood: moods[0].emoji,
    tags: [] as string[],
    date: format(new Date(), 'yyyy-MM-dd'),
  });
  const [tagInput, setTagInput] = useState('');

  const filteredEntries = getFilteredEntries();
  const allTags = getAllTags();
  const moodStats = getMoodStats();
  const entryForDate = selectedDate ? getEntryByDate(selectedDate) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateEntry(editingId, {
        ...formData,
        date: new Date(formData.date),
      });
      setEditingId(null);
    } else {
      addEntry({
        ...formData,
        date: new Date(formData.date),
      });
    }
    setFormData({
      title: '',
      content: '',
      mood: moods[0].emoji,
      tags: [],
      date: format(new Date(), 'yyyy-MM-dd'),
    });
    setIsAdding(false);
  };

  const handleEdit = (entry: any) => {
    setFormData({
      title: entry.title,
      content: entry.content,
      mood: entry.mood,
      tags: entry.tags,
      date: format(new Date(entry.date), 'yyyy-MM-dd'),
    });
    setEditingId(entry.id);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      content: '',
      mood: moods[0].emoji,
      tags: [],
      date: format(new Date(), 'yyyy-MM-dd'),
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

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <BookOpen className="h-8 w-8" />
            Journal
          </h1>
          <p className="text-muted-foreground">
            Tulis jurnal harian Anda untuk merefleksikan hari dan perasaan
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari jurnal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={() => setIsAdding(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Tulis Jurnal
              </Button>
            </div>

            {isAdding && (
              <Card>
                <CardHeader>
                  <CardTitle>{editingId ? 'Edit Jurnal' : 'Jurnal Baru'}</CardTitle>
                  <CardDescription>
                    {editingId ? 'Ubah jurnal Anda' : 'Bagikan pikiran dan perasaan Anda hari ini'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <DateInput
                        label="Tanggal"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="title">Judul</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Judul jurnal Anda"
                        required
                      />
                    </div>
                    <div>
                      <Label>Mood</Label>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {moods.map((mood) => (
                          <button
                            key={mood.emoji}
                            type="button"
                            onClick={() => setFormData({ ...formData, mood: mood.emoji })}
                            className={`text-2xl p-2 rounded-lg border-2 transition-all ${
                              formData.mood === mood.emoji
                                ? 'border-primary bg-primary/10'
                                : 'border-muted hover:border-primary/50'
                            }`}
                            title={mood.label}
                          >
                            {mood.emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="content">Isi Jurnal</Label>
                      <Textarea
                        id="content"
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        placeholder="Tulis jurnal Anda di sini..."
                        rows={8}
                        required
                      />
                    </div>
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
              {filteredEntries.map((entry) => (
                <Card key={entry.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{entry.mood}</span>
                          <CardTitle>{entry.title}</CardTitle>
                        </div>
                        <CardDescription>
                          {format(new Date(entry.date), 'EEEE, d MMMM yyyy', { locale: undefined })}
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
                    <p className="whitespace-pre-wrap mb-4">{entry.content}</p>
                    {entry.tags.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded text-sm"
                          >
                            <Tag className="h-3 w-3" />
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
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    {searchQuery || selectedMood || selectedTag
                      ? 'Tidak ada jurnal yang ditemukan'
                      : 'Belum ada jurnal'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Filter
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm mb-2 block">Mood</Label>
                  <div className="space-y-2">
                    <Button
                      variant={selectedMood === null ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedMood(null)}
                      className="w-full justify-start"
                    >
                      Semua
                    </Button>
                    {moods.map((mood) => (
                      <Button
                        key={mood.emoji}
                        variant={selectedMood === mood.emoji ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedMood(selectedMood === mood.emoji ? null : mood.emoji)}
                        className="w-full justify-start"
                      >
                        <span className="mr-2">{mood.emoji}</span>
                        {mood.label}
                      </Button>
                    ))}
                  </div>
                </div>
                {allTags.length > 0 && (
                  <div>
                    <Label className="text-sm mb-2 block">Tags</Label>
                    <div className="space-y-2">
                      <Button
                        variant={selectedTag === null ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedTag(null)}
                        className="w-full justify-start"
                      >
                        Semua
                      </Button>
                      {allTags.map((tag) => (
                        <Button
                          key={tag}
                          variant={selectedTag === tag ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                          className="w-full justify-start"
                        >
                          <Tag className="h-3 w-3 mr-2" />
                          {tag}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {Object.keys(moodStats).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Statistik Mood</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(moodStats)
                      .sort(([, a], [, b]) => b - a)
                      .map(([mood, count]) => (
                        <div key={mood} className="flex items-center justify-between">
                          <span className="text-2xl">{mood}</span>
                          <span className="text-sm text-muted-foreground">{count} kali</span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


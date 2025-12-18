'use client';

import { useState } from 'react';
import { useQuickNotesStore } from '@/store/quickNotesStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { StickyNote, Plus, Trash2, Pin, PinOff, Search, X } from 'lucide-react';

const defaultColors = [
  { name: 'Kuning', value: '#fef3c7' },
  { name: 'Biru', value: '#dbeafe' },
  { name: 'Hijau', value: '#d1fae5' },
  { name: 'Pink', value: '#fce7f3' },
  { name: 'Ungu', value: '#e9d5ff' },
  { name: 'Oranye', value: '#fed7aa' },
];

export default function QuickNotesPage() {
  const {
    notes,
    searchQuery,
    filterColor,
    showPinnedOnly,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    setSearchQuery,
    setFilterColor,
    setShowPinnedOnly,
    getFilteredNotes,
  } = useQuickNotesStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    content: '',
    color: defaultColors[0].value,
  });

  const filteredNotes = getFilteredNotes();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateNote(editingId, formData.content);
      setEditingId(null);
    } else {
      addNote(formData.content, formData.color);
    }
    setFormData({ content: '', color: defaultColors[0].value });
    setIsAdding(false);
  };

  const handleEdit = (note: any) => {
    setFormData({ content: note.content, color: note.color });
    setEditingId(note.id);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setFormData({ content: '', color: defaultColors[0].value });
    setEditingId(null);
    setIsAdding(false);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <StickyNote className="h-8 w-8" />
            Quick Notes
          </h1>
          <p className="text-muted-foreground">
            Catatan cepat dan mudah untuk ide, reminder, atau apapun yang perlu diingat
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari catatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={showPinnedOnly ? 'default' : 'outline'}
              onClick={() => setShowPinnedOnly(!showPinnedOnly)}
            >
              {showPinnedOnly ? <PinOff className="h-4 w-4 mr-2" /> : <Pin className="h-4 w-4 mr-2" />}
              Pinned Only
            </Button>
            <Button onClick={() => setIsAdding(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Note
            </Button>
          </div>
        </div>

        {filterColor && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Filter warna:</span>
            <div className="flex items-center gap-2">
              <div
                className="h-6 w-6 rounded-full border-2"
                style={{ backgroundColor: filterColor }}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilterColor(null)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {isAdding && (
          <Card className="mb-6" style={{ backgroundColor: formData.color }}>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Tulis catatan Anda di sini..."
                  rows={6}
                  className="resize-none bg-transparent border-0 focus-visible:ring-0"
                  required
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {defaultColors.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, color: color.value })}
                        className={`h-8 w-8 rounded-full border-2 transition-all ${
                          formData.color === color.value
                            ? 'border-foreground scale-110'
                            : 'border-muted hover:border-foreground/50'
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" variant="default">
                      {editingId ? 'Update' : 'Simpan'}
                    </Button>
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      Batal
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredNotes.map((note) => (
            <Card
              key={note.id}
              className="relative group cursor-pointer hover:shadow-lg transition-all"
              style={{ backgroundColor: note.color }}
              onClick={() => handleEdit(note)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  {note.pinned && (
                    <Pin className="h-4 w-4 text-muted-foreground" />
                  )}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePin(note.id);
                      }}
                      className="h-6 w-6 p-0"
                    >
                      {note.pinned ? (
                        <PinOff className="h-3 w-3" />
                      ) : (
                        <Pin className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(note.id);
                      }}
                      className="h-6 w-6 p-0 text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap break-words">{note.content}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(note.updatedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredNotes.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <StickyNote className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchQuery || filterColor || showPinnedOnly
                  ? 'Tidak ada catatan yang ditemukan'
                  : 'Belum ada catatan'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


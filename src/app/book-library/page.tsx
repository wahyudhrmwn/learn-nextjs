'use client';

import { useState } from 'react';
import { useBookLibraryStore } from '@/store/bookLibraryStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { BookOpen, Plus, Trash2, Edit, Search, Star, TrendingUp } from 'lucide-react';

const genres = ['Fiction', 'Non-Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Romance', 'Thriller', 'Biography', 'History', 'Self-Help', 'Business', 'Technology', 'Other'];
const statuses = [
  { value: 'want-to-read', label: 'Ingin Dibaca' },
  { value: 'reading', label: 'Sedang Dibaca' },
  { value: 'completed', label: 'Selesai' },
  { value: 'dropped', label: 'Ditinggalkan' },
];

export default function BookLibraryPage() {
  const {
    books,
    searchQuery,
    filterStatus,
    filterGenre,
    addBook,
    updateBook,
    deleteBook,
    setSearchQuery,
    setFilterStatus,
    setFilterGenre,
    getFilteredBooks,
    getStats,
  } = useBookLibraryStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: genres[0],
    status: 'want-to-read' as const,
    rating: 0,
    review: '',
    pages: 0,
    currentPage: 0,
    tags: [] as string[],
    coverUrl: '',
    startDate: null as Date | null,
    finishDate: null as Date | null,
  });

  const filteredBooks = getFilteredBooks();
  const stats = getStats();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateBook(editingId, formData);
      setEditingId(null);
    } else {
      addBook(formData);
    }
    setFormData({
      title: '',
      author: '',
      isbn: '',
      genre: genres[0],
      status: 'want-to-read',
      rating: 0,
      review: '',
      pages: 0,
      currentPage: 0,
      tags: [],
      coverUrl: '',
      startDate: null,
      finishDate: null,
    });
    setIsAdding(false);
  };

  const handleEdit = (book: any) => {
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      genre: book.genre,
      status: book.status,
      rating: book.rating,
      review: book.review,
      pages: book.pages,
      currentPage: book.currentPage,
      tags: book.tags,
      coverUrl: book.coverUrl,
      startDate: book.startDate ? new Date(book.startDate) : null,
      finishDate: book.finishDate ? new Date(book.finishDate) : null,
    });
    setEditingId(book.id);
    setIsAdding(true);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <BookOpen className="h-8 w-8" />
            Book Library
          </h1>
          <p className="text-muted-foreground">
            Kelola koleksi buku yang Anda baca dengan rating dan review
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Buku</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Selesai</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completed}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Rating Rata-rata</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Halaman</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPages}</div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari buku..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={filterStatus || ''}
              onChange={(e) => setFilterStatus(e.target.value || null)}
            >
              <option value="">Semua Status</option>
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
            <Select
              value={filterGenre || ''}
              onChange={(e) => setFilterGenre(e.target.value || null)}
            >
              <option value="">Semua Genre</option>
              {genres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </Select>
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Buku
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Buku' : 'Tambah Buku Baru'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Judul</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="author">Penulis</Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="isbn">ISBN</Label>
                    <Input
                      id="isbn"
                      value={formData.isbn}
                      onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="genre">Genre</Label>
                    <Select
                      id="genre"
                      value={formData.genre}
                      onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                      required
                    >
                      {genres.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select
                      id="status"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      required
                    >
                      {statuses.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="pages">Total Halaman</Label>
                    <Input
                      id="pages"
                      type="text"
                      inputMode="numeric"
                      value={formData.pages === 0 ? '' : formData.pages}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, pages: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="currentPage">Halaman Saat Ini</Label>
                    <Input
                      id="currentPage"
                      type="text"
                      inputMode="numeric"
                      value={formData.currentPage === 0 ? '' : formData.currentPage}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, currentPage: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rating">Rating (0-5)</Label>
                    <Input
                      id="rating"
                      type="text"
                      inputMode="decimal"
                      value={formData.rating === 0 ? '' : formData.rating}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d*\.?\d*$/.test(value)) {
                          const numValue = value === '' ? 0 : Number(value);
                          if (numValue >= 0 && numValue <= 5) {
                            setFormData({ ...formData, rating: numValue });
                          }
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="review">Review</Label>
                  <Textarea
                    id="review"
                    value={formData.review}
                    onChange={(e) => setFormData({ ...formData, review: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">{editingId ? 'Update' : 'Simpan'}</Button>
                  <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => (
            <Card key={book.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle>{book.title}</CardTitle>
                    <CardDescription>{book.author}</CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(book)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteBook(book.id)}
                      className="h-8 w-8 p-0 text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                    {book.genre}
                  </span>
                  <span className="px-2 py-1 text-xs bg-muted rounded">
                    {statuses.find(s => s.value === book.status)?.label}
                  </span>
                </div>
                {book.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{book.rating}/5</span>
                  </div>
                )}
                {book.pages > 0 && (
                  <div className="text-sm text-muted-foreground">
                    {book.currentPage}/{book.pages} halaman
                    {book.currentPage > 0 && (
                      <span className="ml-2">
                        ({Math.round((book.currentPage / book.pages) * 100)}%)
                      </span>
                    )}
                  </div>
                )}
                {book.review && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{book.review}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada buku yang ditambahkan</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

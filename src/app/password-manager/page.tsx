'use client';

import { useState } from 'react';
import { usePasswordManagerStore } from '@/store/passwordManagerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Lock, Eye, EyeOff, Copy, Plus, Search, Edit, Trash2, ExternalLink } from 'lucide-react';

export default function PasswordManagerPage() {
  const {
    passwords,
    searchQuery,
    showPassword,
    editingId,
    addPassword,
    updatePassword,
    deletePassword,
    toggleShowPassword,
    setSearchQuery,
    setEditingId,
    getFilteredPasswords,
    copyToClipboard,
  } = usePasswordManagerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    username: '',
    password: '',
    url: '',
    notes: '',
  });

  const filteredPasswords = getFilteredPasswords();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updatePassword(editingId, formData);
      setEditingId(null);
    } else {
      addPassword(formData);
    }
    setFormData({ title: '', username: '', password: '', url: '', notes: '' });
    setIsAdding(false);
  };

  const handleEdit = (password: any) => {
    setFormData({
      title: password.title,
      username: password.username,
      password: password.password,
      url: password.url,
      notes: password.notes,
    });
    setEditingId(password.id);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setFormData({ title: '', username: '', password: '', url: '', notes: '' });
    setEditingId(null);
    setIsAdding(false);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Lock className="h-8 w-8" />
            Password Manager
          </h1>
          <p className="text-muted-foreground">
            Kelola semua password Anda dengan aman di satu tempat
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari password..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Password
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Password' : 'Tambah Password Baru'}</CardTitle>
              <CardDescription>
                {editingId ? 'Ubah informasi password' : 'Simpan password baru Anda'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Judul / Nama</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Contoh: Gmail, Facebook, dll"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="username">Username / Email</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="username@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Masukkan password"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="url">URL / Website</Label>
                  <Input
                    id="url"
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder="https://example.com"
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPasswords.map((password) => (
            <Card key={password.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{password.title}</CardTitle>
                    <CardDescription className="mt-1">{password.username}</CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(password)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deletePassword(password.id)}
                      className="h-8 w-8 p-0 text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Password</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input
                      type={showPassword[password.id] ? 'text' : 'password'}
                      value={password.password}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleShowPassword(password.id)}
                      className="h-9 w-9 p-0"
                    >
                      {showPassword[password.id] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(password.password)}
                      className="h-9 w-9 p-0"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {password.url && (
                  <div>
                    <Label className="text-xs text-muted-foreground">URL</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input value={password.url} readOnly className="text-sm" />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(password.url, '_blank')}
                        className="h-9 w-9 p-0"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
                {password.notes && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Catatan</Label>
                    <p className="text-sm mt-1 text-muted-foreground">{password.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPasswords.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Lock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchQuery ? 'Tidak ada password yang ditemukan' : 'Belum ada password yang disimpan'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


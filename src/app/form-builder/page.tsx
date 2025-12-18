'use client';

import { useState } from 'react';
import { useFormBuilderStore, type Form } from '@/store/formBuilderStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Copy, 
  Eye, 
  BarChart3, 
  FileText,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Download
} from 'lucide-react';
import Link from 'next/link';

export default function FormBuilderPage() {
  const {
    forms,
    searchQuery,
    showPublishedOnly,
    setSearchQuery,
    setShowPublishedOnly,
    resetFilters,
    getFilteredForms,
    deleteForm,
    duplicateForm,
    generateDummyData,
  } = useFormBuilderStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFormTitle, setNewFormTitle] = useState('');
  const [newFormDescription, setNewFormDescription] = useState('');

  const filteredForms = getFilteredForms();

  const handleCreateForm = () => {
    if (!newFormTitle.trim()) return;

    useFormBuilderStore.getState().addForm({
      title: newFormTitle,
      description: newFormDescription || undefined,
      fields: [],
      settings: {
        allowMultipleSubmissions: true,
        requireAuthentication: false,
        submitButtonText: 'Submit',
        successMessage: 'Terima kasih! Form Anda telah berhasil dikirim.',
      },
      createdBy: 'current-user',
      isPublished: false,
    });

    setNewFormTitle('');
    setNewFormDescription('');
    setShowCreateModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus form ini?')) {
      deleteForm(id);
    }
  };

  const handleDuplicate = (id: string) => {
    duplicateForm(id);
  };

  const handleExport = (formId: string) => {
    const csv = useFormBuilderStore.getState().exportSubmissions(formId, 'csv');
    if (csv) {
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `form-submissions-${formId}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Form Builder</h1>
              <p className="text-muted-foreground">
                Buat dan kelola form dengan drag & drop builder yang powerful
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => generateDummyData()}
              >
                Generate Dummy Data
              </Button>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Buat Form Baru
              </Button>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari form..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPublishedOnly}
                  onChange={(e) => setShowPublishedOnly(e.target.checked)}
                  className="rounded"
                />
                Hanya yang Published
              </label>
              {(searchQuery || showPublishedOnly) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Forms Grid */}
        {filteredForms.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Belum ada form</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || showPublishedOnly
                  ? 'Tidak ada form yang sesuai dengan filter Anda'
                  : 'Mulai dengan membuat form baru atau generate dummy data'}
              </p>
              {!searchQuery && !showPublishedOnly && (
                <Button onClick={() => setShowCreateModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Buat Form Pertama
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredForms.map((form) => (
              <Card key={form.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{form.title}</CardTitle>
                        {form.isPublished ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" title="Published" />
                        ) : (
                          <XCircle className="h-4 w-4 text-gray-400" title="Draft" />
                        )}
                      </div>
                      {form.description && (
                        <CardDescription className="line-clamp-2">
                          {form.description}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        <span>{form.fields.length} Field</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BarChart3 className="h-4 w-4" />
                        <span>
                          {useFormBuilderStore.getState().getSubmissionsByFormId(form.id).length} Submission
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/form-builder/${form.id}/edit`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      </Link>
                      <Link href={`/form-builder/${form.id}/preview`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/form-builder/${form.id}/submissions`}>
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/form-builder/${form.id}/analytics`}>
                        <Button variant="outline" size="sm">
                          <BarChart3 className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDuplicate(form.id)}
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExport(form.id)}
                        title="Export CSV"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(form.id)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Last Updated */}
                    <p className="text-xs text-muted-foreground">
                      Updated: {new Date(form.updatedAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Buat Form Baru</CardTitle>
                <CardDescription>
                  Masukkan informasi dasar untuk form Anda
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Judul Form *
                  </label>
                  <Input
                    placeholder="Contoh: Contact Form"
                    value={newFormTitle}
                    onChange={(e) => setNewFormTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateForm();
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Deskripsi (Opsional)
                  </label>
                  <Input
                    placeholder="Deskripsi singkat tentang form ini"
                    value={newFormDescription}
                    onChange={(e) => setNewFormDescription(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateForm();
                    }}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowCreateModal(false);
                      setNewFormTitle('');
                      setNewFormDescription('');
                    }}
                  >
                    Batal
                  </Button>
                  <Button onClick={handleCreateForm}>
                    Buat Form
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}


'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormBuilderStore } from '@/store/formBuilderStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function SubmissionsPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;
  
  const { getFormById, getSubmissionsByFormId, deleteSubmission, deleteSubmissionsByFormId, exportSubmissions } = useFormBuilderStore();
  
  const form = getFormById(formId);
  const submissions = getSubmissionsByFormId(formId);

  useEffect(() => {
    if (!form) {
      router.push('/form-builder');
    }
  }, [form, router]);

  if (!form) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <p>Form tidak ditemukan</p>
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    const data = exportSubmissions(formId, format);
    if (data) {
      const blob = new Blob([data], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `form-submissions-${formId}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleDeleteAll = () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua submission?')) {
      deleteSubmissionsByFormId(formId);
    }
  };

  const sortedFields = [...form.fields].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Link href={`/form-builder/${formId}/edit`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Editor
            </Button>
          </Link>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{form.title} - Submissions</h1>
              <p className="text-muted-foreground">
                Total: {submissions.length} submission
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleExport('csv')}
                disabled={submissions.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button
                variant="outline"
                onClick={() => handleExport('json')}
                disabled={submissions.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export JSON
              </Button>
              {submissions.length > 0 && (
                <Button
                  variant="destructive"
                  onClick={handleDeleteAll}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Hapus Semua
                </Button>
              )}
            </div>
          </div>
        </div>

        {submissions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Belum ada submission untuk form ini.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <Card key={submission.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        Submission #{submission.id.split('-').pop()}
                      </CardTitle>
                      <CardDescription>
                        {new Date(submission.submittedAt).toLocaleString('id-ID', {
                          dateStyle: 'full',
                          timeStyle: 'medium',
                        })}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (confirm('Hapus submission ini?')) {
                          deleteSubmission(submission.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {sortedFields.map((field) => {
                      const value = submission.data[field.name];
                      return (
                        <div key={field.id} className="border-b pb-2 last:border-0">
                          <div className="text-sm font-medium text-muted-foreground mb-1">
                            {field.label}
                          </div>
                          <div className="text-sm">
                            {value === null || value === undefined ? (
                              <span className="text-muted-foreground italic">Tidak diisi</span>
                            ) : field.type === 'signature' && typeof value === 'string' && value.startsWith('data:image') ? (
                              <div className="mt-2">
                                <img 
                                  src={value} 
                                  alt="Signature" 
                                  className="max-w-full h-auto border rounded-md"
                                  style={{ maxHeight: '200px' }}
                                />
                              </div>
                            ) : field.type === 'image' && typeof value === 'string' ? (
                              <div className="mt-2">
                                <span className="text-muted-foreground">{value}</span>
                              </div>
                            ) : Array.isArray(value) ? (
                              <span>{value.join(', ')}</span>
                            ) : typeof value === 'boolean' ? (
                              <span>{value ? 'Ya' : 'Tidak'}</span>
                            ) : typeof value === 'object' && value !== null ? (
                              <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                                {JSON.stringify(value, null, 2)}
                              </pre>
                            ) : (
                              <span>{String(value)}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


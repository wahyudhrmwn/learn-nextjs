'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormBuilderStore } from '@/store/formBuilderStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BarChart3, TrendingUp, Users, Calendar } from 'lucide-react';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AnalyticsPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;
  
  const { getFormById, getFormAnalytics } = useFormBuilderStore();
  
  const form = getFormById(formId);
  const analytics = getFormAnalytics(formId);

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
          <h1 className="text-3xl font-bold mb-2">{form.title} - Analytics</h1>
          <p className="text-muted-foreground">
            Statistik dan analisis untuk form ini
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Submissions</p>
                  <p className="text-3xl font-bold">{analytics.totalSubmissions}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Fields</p>
                  <p className="text-3xl font-bold">{form.fields.length}</p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Form Status</p>
                  <p className="text-3xl font-bold">
                    {form.isPublished ? 'Published' : 'Draft'}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submissions Over Time */}
        {analytics.submissionsByDate.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Submissions Over Time</CardTitle>
              <CardDescription>
                Grafik jumlah submission per hari
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.submissionsByDate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Field Analytics */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Field Analytics</h2>
          
          {sortedFields.map((field) => {
            const fieldData = analytics.fieldResponses[field.name];
            if (!fieldData) return null;

            return (
              <Card key={field.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{field.label}</CardTitle>
                  <CardDescription>{field.type}</CardDescription>
                </CardHeader>
                <CardContent>
                  {field.type === 'select' || field.type === 'radio' ? (
                    <div>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={Object.entries(fieldData).map(([key, value]) => ({ name: key, count: value }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : field.type === 'multiselect' ? (
                    <div>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={Object.entries(fieldData).map(([key, value]) => ({ name: key, count: value }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#82ca9d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : field.type === 'rating' || field.type === 'number' ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Average</p>
                          <p className="text-2xl font-bold">{fieldData.average?.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Min</p>
                          <p className="text-2xl font-bold">{fieldData.min}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Max</p>
                          <p className="text-2xl font-bold">{fieldData.max}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Total Responses: {fieldData.total}
                      </p>
                      {fieldData.sample && fieldData.sample.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-2">Sample Responses:</p>
                          <div className="space-y-1">
                            {fieldData.sample.map((sample: any, idx: number) => (
                              <div key={idx} className="text-sm p-2 bg-muted rounded">
                                {String(sample)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {analytics.totalSubmissions === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                Belum ada data untuk dianalisis. Mulai dengan mengisi form ini.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


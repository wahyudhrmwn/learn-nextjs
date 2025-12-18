'use client';

import { useState } from 'react';
import { useGoalTrackerStore } from '@/store/goalTrackerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { Target, Plus, Trash2, Edit, CheckCircle2, Circle, Pause, TrendingUp } from 'lucide-react';

export default function GoalTrackerPage() {
  const {
    goals,
    milestones,
    filterStatus,
    addGoal,
    updateGoal,
    deleteGoal,
    updateProgress,
    addMilestone,
    toggleMilestone,
    deleteMilestone,
    setFilterStatus,
    getFilteredGoals,
    getGoalMilestones,
  } = useGoalTrackerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetDate: '',
    progress: 0,
    target: 100,
    unit: '',
    category: '',
  });

  const filteredGoals = getFilteredGoals();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addGoal({
      ...formData,
      targetDate: formData.targetDate ? new Date(formData.targetDate) : null,
      progress: Number(formData.progress),
      target: Number(formData.target),
    });
    setFormData({
      title: '',
      description: '',
      targetDate: '',
      progress: 0,
      target: 100,
      unit: '',
      category: '',
    });
    setIsAdding(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'paused':
        return <Pause className="h-5 w-5 text-yellow-500" />;
      default:
        return <Circle className="h-5 w-5 text-blue-500" />;
    }
  };

  const getProgressPercentage = (progress: number, target: number) => {
    return Math.min((progress / target) * 100, 100);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Target className="h-8 w-8" />
            Goal Tracker
          </h1>
          <p className="text-muted-foreground">
            Tetapkan dan lacak tujuan Anda dengan milestones yang jelas
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex gap-2">
            <Button
              variant={filterStatus === 'all' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('all')}
            >
              Semua
            </Button>
            <Button
              variant={filterStatus === 'active' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('active')}
            >
              Aktif
            </Button>
            <Button
              variant={filterStatus === 'completed' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('completed')}
            >
              Selesai
            </Button>
            <Button
              variant={filterStatus === 'paused' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('paused')}
            >
              Dijeda
            </Button>
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2 md:ml-auto">
            <Plus className="h-4 w-4" />
            Tambah Goal
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Tambah Goal Baru</CardTitle>
              <CardDescription>Buat goal baru dengan target yang jelas</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Judul Goal</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Contoh: Menurunkan berat badan 10kg"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Deskripsi detail goal Anda"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="target">Target</Label>
                    <Input
                      id="target"
                      type="text"
                      inputMode="numeric"
                      value={formData.target === 0 ? '' : formData.target}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, target: value === '' ? 0 : Number(value) });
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
                      placeholder="kg, km, jam, dll"
                    />
                  </div>
                </div>
                <div>
                  <DateInput
                    label="Target Tanggal (Opsional)"
                    value={formData.targetDate}
                    onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="category">Kategori</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Kesehatan, Karir, Finansial, dll"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">Simpan</Button>
                  <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGoals.map((goal) => {
            const goalMilestones = getGoalMilestones(goal.id);
            const progressPercent = getProgressPercentage(goal.progress, goal.target);
            const isSelected = selectedGoal === goal.id;

            return (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(goal.status)}
                        <CardTitle>{goal.title}</CardTitle>
                      </div>
                      <CardDescription>{goal.description}</CardDescription>
                      {goal.category && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                          {goal.category}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateGoal(goal.id, { status: goal.status === 'paused' ? 'active' : 'paused' })}
                        className="h-8 w-8 p-0"
                      >
                        <Pause className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteGoal(goal.id)}
                        className="h-8 w-8 p-0 text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>
                        {goal.progress} / {goal.target} {goal.unit}
                      </span>
                      <span className="font-semibold">{Math.round(progressPercent)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={goal.progress === 0 ? '' : goal.progress}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          const numValue = value === '' ? 0 : Number(value);
                          if (numValue <= goal.target) {
                            updateProgress(goal.id, numValue);
                          }
                        }
                      }}
                      placeholder="0"
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateProgress(goal.id, goal.progress + 1)}
                    >
                      <TrendingUp className="h-4 w-4" />
                    </Button>
                  </div>

                  {goal.targetDate && (
                    <div className="text-sm text-muted-foreground">
                      Target: {format(new Date(goal.targetDate), 'd MMM yyyy')}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm">Milestones</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const title = prompt('Nama milestone:');
                          if (title) addMilestone(goal.id, title);
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {goalMilestones.map((milestone) => (
                        <div key={milestone.id} className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleMilestone(milestone.id)}
                            className="h-6 w-6 p-0"
                          >
                            {milestone.completed ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </Button>
                          <span className={`flex-1 text-sm ${milestone.completed ? 'line-through text-muted-foreground' : ''}`}>
                            {milestone.title}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteMilestone(milestone.id)}
                            className="h-6 w-6 p-0 text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      {goalMilestones.length === 0 && (
                        <p className="text-sm text-muted-foreground">Belum ada milestones</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredGoals.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                {filterStatus === 'all' ? 'Belum ada goal yang dibuat' : `Tidak ada goal dengan status ${filterStatus}`}
              </p>
              {filterStatus === 'all' && (
                <Button onClick={() => setIsAdding(true)}>Tambah Goal Pertama</Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


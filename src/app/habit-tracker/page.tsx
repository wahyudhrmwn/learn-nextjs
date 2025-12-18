'use client';

import { useState } from 'react';
import { useHabitTrackerStore } from '@/store/habitTrackerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { Plus, Trash2, ChevronLeft, ChevronRight, Flame } from 'lucide-react';

const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const defaultIcons = ['💪', '📚', '🏃', '💧', '🧘', '🍎', '📝', '🎯'];

export default function HabitTrackerPage() {
  const {
    habits,
    selectedWeek,
    addHabit,
    deleteHabit,
    toggleHabitLog,
    setSelectedWeek,
    isHabitCompleted,
    getHabitStreak,
    getWeekDates,
    getHabitStats,
  } = useHabitTrackerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    color: defaultColors[0],
    icon: defaultIcons[0],
  });

  const weekDates = getWeekDates();
  const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim()) {
      addHabit(formData.name, formData.color, formData.icon);
      setFormData({ name: '', color: defaultColors[0], icon: defaultIcons[0] });
      setIsAdding(false);
    }
  };

  const previousWeek = () => {
    setSelectedWeek(addDays(selectedWeek, -7));
  };

  const nextWeek = () => {
    setSelectedWeek(addDays(selectedWeek, 7));
  };

  const goToToday = () => {
    setSelectedWeek(new Date());
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Habit Tracker</h1>
          <p className="text-muted-foreground">
            Lacak kebiasaan harian Anda dan bangun streak yang konsisten
          </p>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={previousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Hari Ini
            </Button>
            <Button variant="outline" size="sm" onClick={nextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="ml-4 text-sm font-medium">
              {format(weekStart, 'd MMM')} - {format(addDays(weekStart, 6), 'd MMM yyyy')}
            </span>
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Habit
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Tambah Habit Baru</CardTitle>
              <CardDescription>Buat habit baru untuk dilacak setiap hari</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddHabit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Nama Habit</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Contoh: Olahraga, Membaca, dll"
                    required
                  />
                </div>
                <div>
                  <Label>Icon</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {defaultIcons.map((icon) => (
                      <Button
                        key={icon}
                        type="button"
                        variant={formData.icon === icon ? 'default' : 'outline'}
                        onClick={() => setFormData({ ...formData, icon })}
                        className="text-2xl h-12 w-12"
                      >
                        {icon}
                      </Button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Warna</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {defaultColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`h-10 w-10 rounded-full border-2 ${
                          formData.color === color ? 'border-foreground scale-110' : 'border-muted'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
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

        <div className="space-y-4">
          {habits.map((habit) => {
            const stats = getHabitStats(habit.id);
            const streak = getHabitStreak(habit.id);
            return (
              <Card key={habit.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${habit.color}20` }}
                      >
                        {habit.icon}
                      </div>
                      <div>
                        <CardTitle>{habit.name}</CardTitle>
                        <div className="flex items-center gap-4 mt-1">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Flame className="h-4 w-4 text-orange-500" />
                            <span>{streak} hari streak</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {stats.completed}/{stats.total} ({stats.percentage}%)
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteHabit(habit.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-2">
                    {weekDates.map((date) => {
                      const completed = isHabitCompleted(habit.id, date);
                      const isToday = isSameDay(date, new Date());
                      return (
                        <button
                          key={date.toString()}
                          onClick={() => toggleHabitLog(habit.id, date)}
                          className={`aspect-square rounded-lg border-2 transition-all ${
                            completed
                              ? 'bg-primary border-primary text-primary-foreground'
                              : 'border-muted hover:border-primary/50'
                          } ${isToday ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                          style={completed ? { backgroundColor: habit.color, borderColor: habit.color } : {}}
                        >
                          <div className="text-xs font-medium">{format(date, 'd')}</div>
                          <div className="text-xs">{format(date, 'EEE')}</div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {habits.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-muted-foreground mb-4">Belum ada habit yang ditambahkan</p>
              <Button onClick={() => setIsAdding(true)}>Tambah Habit Pertama</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


'use client';

import { useState } from 'react';
import { useTravelPlannerStore } from '@/store/travelPlannerStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DateInput } from '@/components/ui/date-input';
import { Select } from '@/components/ui/select';
import { format } from 'date-fns';
import { Plane, Plus, Trash2, Edit, Calendar, MapPin, DollarSign, Activity } from 'lucide-react';

const statuses = [
  { value: 'planning', label: 'Rencana', color: 'bg-blue-500' },
  { value: 'upcoming', label: 'Akan Datang', color: 'bg-yellow-500' },
  { value: 'ongoing', label: 'Berlangsung', color: 'bg-green-500' },
  { value: 'completed', label: 'Selesai', color: 'bg-gray-500' },
  { value: 'cancelled', label: 'Dibatalkan', color: 'bg-red-500' },
];

export default function TravelPlannerPage() {
  const {
    trips,
    selectedTrip,
    filterStatus,
    addTrip,
    updateTrip,
    deleteTrip,
    addActivity,
    updateActivity,
    deleteActivity,
    addAccommodation,
    updateAccommodation,
    deleteAccommodation,
    addExpense,
    updateExpense,
    deleteExpense,
    setSelectedTrip,
    setFilterStatus,
    getFilteredTrips,
    getTripById,
    getTripTotalExpenses,
  } = useTravelPlannerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'trip' | 'activities' | 'accommodations' | 'expenses'>('trip');
  const [formData, setFormData] = useState({
    title: '',
    destination: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    budget: 0,
    description: '',
    status: 'planning' as const,
    notes: '',
  });

  const filteredTrips = getFilteredTrips();
  const currentTrip = selectedTrip ? getTripById(selectedTrip) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateTrip(editingId, {
        ...formData,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
      });
      setEditingId(null);
    } else {
      addTrip({
        ...formData,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
      });
    }
    setFormData({
      title: '',
      destination: '',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(new Date(), 'yyyy-MM-dd'),
      budget: 0,
      description: '',
      status: 'planning',
      notes: '',
    });
    setIsAdding(false);
  };

  const handleEdit = (trip: any) => {
    setFormData({
      title: trip.title,
      destination: trip.destination,
      startDate: format(new Date(trip.startDate), 'yyyy-MM-dd'),
      endDate: format(new Date(trip.endDate), 'yyyy-MM-dd'),
      budget: trip.budget,
      description: trip.description,
      status: trip.status,
      notes: trip.notes,
    });
    setEditingId(trip.id);
    setIsAdding(true);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Plane className="h-8 w-8" />
            Travel Planner
          </h1>
          <p className="text-muted-foreground">
            Rencanakan perjalanan Anda dengan detail aktivitas dan akomodasi
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex gap-2">
            <Button
              variant={filterStatus === null ? 'default' : 'outline'}
              onClick={() => setFilterStatus(null)}
            >
              Semua
            </Button>
            {statuses.map((s) => (
              <Button
                key={s.value}
                variant={filterStatus === s.value ? 'default' : 'outline'}
                onClick={() => setFilterStatus(filterStatus === s.value ? null : s.value)}
              >
                {s.label}
              </Button>
            ))}
          </div>
          <Button onClick={() => setIsAdding(true)} className="gap-2 md:ml-auto">
            <Plus className="h-4 w-4" />
            Tambah Trip
          </Button>
        </div>

        {isAdding && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Trip' : 'Tambah Trip Baru'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Judul Trip</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="destination">Destinasi</Label>
                    <Input
                      id="destination"
                      value={formData.destination}
                      onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <DateInput
                      label="Tanggal Mulai"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <DateInput
                      label="Tanggal Selesai"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="budget">Budget (Rp)</Label>
                    <Input
                      id="budget"
                      type="text"
                      inputMode="numeric"
                      value={formData.budget === 0 ? '' : formData.budget}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setFormData({ ...formData, budget: value === '' ? 0 : Number(value) });
                        }
                      }}
                      placeholder="0"
                    />
                  </div>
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
                <div>
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTrips.map((trip) => {
            const totalExpenses = getTripTotalExpenses(trip.id);
            const statusInfo = statuses.find(s => s.value === trip.status);
            return (
              <Card key={trip.id} className={selectedTrip === trip.id ? 'ring-2 ring-primary' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle>{trip.title}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="h-4 w-4" />
                        {trip.destination}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedTrip(selectedTrip === trip.id ? null : trip.id);
                          setActiveTab('trip');
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTrip(trip.id)}
                        className="h-8 w-8 p-0 text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {format(new Date(trip.startDate), 'd MMM')} - {format(new Date(trip.endDate), 'd MMM yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded text-white ${statusInfo?.color}`}>
                      {statusInfo?.label}
                    </span>
                    {trip.budget > 0 && (
                      <span className="text-sm text-muted-foreground">
                        Budget: Rp {trip.budget.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>
                  {totalExpenses > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="h-4 w-4" />
                      <span>Total Expenses: Rp {totalExpenses.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="flex gap-2 text-sm text-muted-foreground">
                    <span>{trip.activities.length} Aktivitas</span>
                    <span>•</span>
                    <span>{trip.accommodations.length} Akomodasi</span>
                    <span>•</span>
                    <span>{trip.expenses.length} Pengeluaran</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {currentTrip && (
          <Card className="mt-6">
            <CardHeader>
              <div className="flex items-center gap-2 mb-4">
                <Button
                  variant={activeTab === 'trip' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('trip')}
                  size="sm"
                >
                  Detail Trip
                </Button>
                <Button
                  variant={activeTab === 'activities' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('activities')}
                  size="sm"
                >
                  Aktivitas ({currentTrip.activities.length})
                </Button>
                <Button
                  variant={activeTab === 'accommodations' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('accommodations')}
                  size="sm"
                >
                  Akomodasi ({currentTrip.accommodations.length})
                </Button>
                <Button
                  variant={activeTab === 'expenses' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('expenses')}
                  size="sm"
                >
                  Pengeluaran ({currentTrip.expenses.length})
                </Button>
              </div>
              <CardTitle>{currentTrip.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {activeTab === 'trip' && (
                <div className="space-y-4">
                  <p className="text-muted-foreground">{currentTrip.description}</p>
                  {currentTrip.notes && (
                    <div>
                      <Label>Catatan</Label>
                      <p className="text-sm text-muted-foreground mt-1">{currentTrip.notes}</p>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'activities' && (
                <div className="space-y-2">
                  {currentTrip.activities.map((activity) => (
                    <Card key={activity.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{activity.title}</p>
                            <p className="text-sm text-muted-foreground">{activity.location}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(activity.date), 'd MMM yyyy')} - {activity.time}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteActivity(currentTrip.id, activity.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => {
                      const title = prompt('Nama aktivitas:');
                      if (title) {
                        addActivity(currentTrip.id, {
                          title,
                          date: new Date(),
                          time: '09:00',
                          location: '',
                          description: '',
                          cost: 0,
                          category: '',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Aktivitas
                  </Button>
                </div>
              )}
              {activeTab === 'accommodations' && (
                <div className="space-y-2">
                  {currentTrip.accommodations.map((acc) => (
                    <Card key={acc.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{acc.name}</p>
                            <p className="text-sm text-muted-foreground">{acc.address}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(acc.checkIn), 'd MMM')} - {format(new Date(acc.checkOut), 'd MMM yyyy')}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteAccommodation(currentTrip.id, acc.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => {
                      const name = prompt('Nama akomodasi:');
                      if (name) {
                        addAccommodation(currentTrip.id, {
                          name,
                          type: 'hotel',
                          checkIn: new Date(),
                          checkOut: new Date(),
                          address: '',
                          cost: 0,
                          bookingReference: '',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Akomodasi
                  </Button>
                </div>
              )}
              {activeTab === 'expenses' && (
                <div className="space-y-2">
                  {currentTrip.expenses.map((expense) => (
                    <Card key={expense.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{expense.title}</p>
                            <p className="text-sm text-muted-foreground">
                              Rp {expense.amount.toLocaleString('id-ID')} • {expense.category}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteExpense(currentTrip.id, expense.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => {
                      const title = prompt('Nama pengeluaran:');
                      const amount = prompt('Jumlah:');
                      if (title && amount) {
                        addExpense(currentTrip.id, {
                          title,
                          amount: Number(amount),
                          category: '',
                          date: new Date(),
                          description: '',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Pengeluaran
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {filteredTrips.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Plane className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada trip yang direncanakan</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

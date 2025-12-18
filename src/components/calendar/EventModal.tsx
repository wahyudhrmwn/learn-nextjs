'use client';

import { useState, useEffect } from 'react';
import { CalendarEvent, EventCategory, RecurringPattern, useCalendarStore } from '@/store/calendarStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateInput } from '@/components/ui/date-input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Bell,
  Repeat,
  Tag,
} from 'lucide-react';

interface EventModalProps {
  event: CalendarEvent | null;
  isOpen: boolean;
  onClose: () => void;
  initialDate?: Date;
}

export default function EventModal({ event, isOpen, onClose, initialDate }: EventModalProps) {
  const { categories, addEvent, updateEvent, getCategoryById } = useCalendarStore();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [location, setLocation] = useState('');
  const [attendees, setAttendees] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const [recurringEnabled, setRecurringEnabled] = useState(false);
  const [recurringType, setRecurringType] = useState<RecurringPattern['type']>('weekly');
  const [recurringInterval, setRecurringInterval] = useState(1);
  const [recurringEndDate, setRecurringEndDate] = useState('');

  useEffect(() => {
    if (event) {
      // Edit mode
      setTitle(event.title);
      setDescription(event.description || '');
      
      const start = new Date(event.startDate);
      const end = new Date(event.endDate);
      
      setStartDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      setEndDate(end.toISOString().split('T')[0]);
      setEndTime(end.toTimeString().slice(0, 5));
      setAllDay(event.allDay);
      setCategoryId(event.categoryId);
      setLocation(event.location || '');
      setAttendees(event.attendees?.join(', ') || '');
      setReminderEnabled(event.reminder?.enabled || false);
      setReminderMinutes(event.reminder?.minutesBefore || 15);
      setRecurringEnabled(!!event.recurring && event.recurring.type !== 'none');
      setRecurringType(event.recurring?.type || 'weekly');
      setRecurringInterval(event.recurring?.interval || 1);
      if (event.recurring?.endDate) {
        setRecurringEndDate(new Date(event.recurring.endDate).toISOString().split('T')[0]);
      }
    } else {
      // Create mode
      const date = initialDate || new Date();
      const start = new Date(date);
      start.setHours(9, 0, 0, 0);
      const end = new Date(start);
      end.setHours(10, 0, 0, 0);
      
      setTitle('');
      setDescription('');
      setStartDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      setEndDate(end.toISOString().split('T')[0]);
      setEndTime(end.toTimeString().slice(0, 5));
      setAllDay(false);
      setCategoryId(categories[0]?.id || '');
      setLocation('');
      setAttendees('');
      setReminderEnabled(false);
      setReminderMinutes(15);
      setRecurringEnabled(false);
      setRecurringType('weekly');
      setRecurringInterval(1);
      setRecurringEndDate('');
    }
  }, [event, initialDate, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const start = new Date(`${startDate}T${allDay ? '00:00' : startTime}`);
    const end = new Date(`${endDate}T${allDay ? '23:59' : endTime}`);
    
    if (end < start) {
      alert('End date/time harus setelah start date/time');
      return;
    }

    const category = getCategoryById(categoryId);
    const recurring: RecurringPattern | undefined = recurringEnabled
      ? {
          type: recurringType,
          interval: recurringInterval,
          endDate: recurringEndDate ? new Date(recurringEndDate) : undefined,
        }
      : undefined;

    const eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'> = {
      title,
      description,
      startDate: start,
      endDate: end,
      allDay,
      categoryId,
      location: location || undefined,
      attendees: attendees ? attendees.split(',').map(a => a.trim()).filter(Boolean) : undefined,
      reminder: reminderEnabled
        ? {
            enabled: true,
            minutesBefore: reminderMinutes,
          }
        : undefined,
      recurring,
      color: category?.color,
    };

    if (event) {
      updateEvent(event.id, eventData);
    } else {
      addEvent(eventData);
    }

    onClose();
  };

  const selectedCategory = getCategoryById(categoryId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>{event ? 'Edit Event' : 'Create New Event'}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="text-sm font-medium mb-1 block">Title *</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event title"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Event description"
                rows={3}
              />
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <DateInput
                  label="Start Date *"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <DateInput
                  label="End Date *"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            {!allDay && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Start Time *
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    End Time *
                  </label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {/* All Day */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="allDay"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
              />
              <label htmlFor="allDay" className="text-sm font-medium cursor-pointer">
                All Day Event
              </label>
            </div>

            {/* Category */}
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Category *
              </label>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
              {selectedCategory && (
                <div className="mt-2 flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: selectedCategory.color }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {selectedCategory.name}
                  </span>
                </div>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Location
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Event location"
              />
            </div>

            {/* Attendees */}
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-2">
                <Users className="h-4 w-4" />
                Attendees (comma separated)
              </label>
              <Input
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                placeholder="john@example.com, jane@example.com"
              />
            </div>

            {/* Reminder */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="reminder"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                />
                <label htmlFor="reminder" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Set Reminder
                </label>
              </div>
              {reminderEnabled && (
                <div>
                  <Select
                    value={reminderMinutes.toString()}
                    onChange={(e) => setReminderMinutes(Number(e.target.value))}
                  >
                    <option value="0">At time of event</option>
                    <option value="5">5 minutes before</option>
                    <option value="15">15 minutes before</option>
                    <option value="30">30 minutes before</option>
                    <option value="60">1 hour before</option>
                    <option value="1440">1 day before</option>
                  </Select>
                </div>
              )}
            </div>

            {/* Recurring */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="recurring"
                  checked={recurringEnabled}
                  onChange={(e) => setRecurringEnabled(e.target.checked)}
                />
                <label htmlFor="recurring" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                  <Repeat className="h-4 w-4" />
                  Repeat Event
                </label>
              </div>
              {recurringEnabled && (
                <div className="grid grid-cols-2 gap-4 pl-6">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Repeat Type</label>
                    <Select
                      value={recurringType}
                      onChange={(e) => setRecurringType(e.target.value as RecurringPattern['type'])}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Interval</label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={recurringInterval === 0 ? '' : recurringInterval}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          const numValue = value === '' ? 0 : Number(value);
                          if (numValue >= 1) {
                            setRecurringInterval(numValue);
                          }
                        }
                      }}
                      placeholder="1"
                    />
                  </div>
                  <div className="col-span-2">
                    <DateInput
                      label="End Date (optional)"
                      value={recurringEndDate}
                      onChange={(e) => setRecurringEndDate(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {event ? 'Update Event' : 'Create Event'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}


'use client';

import { useState, useMemo } from 'react';
import { CalendarEvent, useCalendarStore } from '@/store/calendarStore';
import EventCard from './EventCard';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarViewProps {
  view: 'month' | 'week' | 'day';
  onEventClick: (event: CalendarEvent) => void;
  onDateClick: (date: Date) => void;
}

export default function CalendarView({ view, onEventClick, onDateClick }: CalendarViewProps) {
  const { 
    currentDate, 
    getFilteredEventsByDate,
    searchQuery,
    selectedCategoryIds,
    showCompleted,
    events,
  } = useCalendarStore();
  
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  // Get days in month
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, [currentDate]);

  // Get week days
  const weekDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const date = currentDate.getDate();
    const dayOfWeek = currentDate.getDay();
    
    const startOfWeek = new Date(year, month, date - dayOfWeek);
    const days: Date[] = [];
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    
    return days;
  }, [currentDate]);

  // Get day events (filtered)
  const dayEvents = useMemo(() => {
    return getFilteredEventsByDate(currentDate);
  }, [currentDate, getFilteredEventsByDate, searchQuery, selectedCategoryIds, showCompleted, events]);

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isCurrentMonth = (date: Date | null) => {
    if (!date) return false;
    return date.getMonth() === currentDate.getMonth();
  };

  const getDateEvents = (date: Date | null) => {
    if (!date) return [];
    return getFilteredEventsByDate(date);
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (view === 'day') {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold">
            {currentDate.toLocaleDateString('id-ID', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </h2>
        </div>
        
        <div className="space-y-2">
          {dayEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No events for this day
            </div>
          ) : (
            dayEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => onEventClick(event)}
              />
            ))
          )}
        </div>
      </div>
    );
  }

  if (view === 'week') {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h2 className="text-xl font-bold">
            {weekDays[0].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
          </h2>
        </div>
        
        <div className="grid grid-cols-7 gap-2">
          {dayNames.map((dayName) => (
            <div key={dayName} className="text-center font-medium text-sm py-2">
              {dayName}
            </div>
          ))}
          
          {weekDays.map((date, index) => {
            const dateEvents = getDateEvents(date);
            const today = isToday(date);
            
            return (
              <div
                key={index}
                className={cn(
                  'border rounded-lg p-2 min-h-[120px] space-y-1',
                  today && 'bg-primary/10 border-primary',
                  !today && 'bg-card'
                )}
              >
                <div
                  className={cn(
                    'text-sm font-medium mb-1',
                    today && 'text-primary'
                  )}
                >
                  {date.getDate()}
                </div>
                <div className="space-y-1">
                  {dateEvents.slice(0, 3).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onClick={() => onEventClick(event)}
                      compact
                    />
                  ))}
                  {dateEvents.length > 3 && (
                    <div className="text-xs text-muted-foreground text-center">
                      +{dateEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Month view
  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {dayNames.map((dayName) => (
          <div key={dayName} className="text-center font-medium text-sm py-2">
            {dayName}
          </div>
        ))}
        
        {monthDays.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="min-h-[100px]" />;
          }
          
          const dateEvents = getDateEvents(date);
          const today = isToday(date);
          const currentMonth = isCurrentMonth(date);
          
          return (
            <div
              key={date.toISOString()}
              className={cn(
                'border rounded-lg p-1 min-h-[100px] space-y-1 transition-colors',
                today && 'bg-primary/10 border-primary',
                !today && currentMonth && 'bg-card',
                !currentMonth && 'bg-muted/30 opacity-50',
                hoveredDate?.toDateString() === date.toDateString() && 'ring-2 ring-primary'
              )}
              onMouseEnter={() => setHoveredDate(date)}
              onMouseLeave={() => setHoveredDate(null)}
              onClick={() => onDateClick(date)}
            >
              <div
                className={cn(
                  'text-sm font-medium mb-1',
                  today && 'text-primary font-bold'
                )}
              >
                {date.getDate()}
              </div>
              <div className="space-y-0.5">
                {dateEvents.slice(0, 2).map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onClick={(e) => {
                      e?.stopPropagation();
                      onEventClick(event);
                    }}
                    compact
                  />
                ))}
                {dateEvents.length > 2 && (
                  <div className="text-xs text-muted-foreground text-center px-1">
                    +{dateEvents.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


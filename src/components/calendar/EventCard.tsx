'use client';

import { CalendarEvent, useCalendarStore } from '@/store/calendarStore';
import { Card } from '@/components/ui/card';
import { Clock, MapPin, Repeat } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EventCardProps {
  event: CalendarEvent;
  onClick?: () => void;
  compact?: boolean;
}

export default function EventCard({ event, onClick, compact = false }: EventCardProps) {
  const { getCategoryById } = useCalendarStore();
  const category = getCategoryById(event.categoryId);

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
    });
  };

  const isMultiDay = () => {
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);
    return start.toDateString() !== end.toDateString();
  };

  return (
    <Card
      className={cn(
        'p-2 cursor-pointer hover:shadow-md transition-shadow border-l-4',
        compact && 'p-1.5 text-xs'
      )}
      style={{ borderLeftColor: category?.color || '#gray' }}
      onClick={onClick}
    >
      <div className="space-y-1">
        <div className="font-medium line-clamp-1" style={{ color: category?.color }}>
          {event.title}
        </div>
        
        {!compact && event.description && (
          <div className="text-sm text-muted-foreground line-clamp-2">
            {event.description}
          </div>
        )}

        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          {event.allDay ? (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>All Day</span>
              {isMultiDay() && (
                <span>
                  {formatDate(event.startDate)} - {formatDate(event.endDate)}
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>
                {formatTime(event.startDate)} - {formatTime(event.endDate)}
              </span>
            </div>
          )}

          {event.location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              <span className="line-clamp-1">{event.location}</span>
            </div>
          )}

          {event.recurring && event.recurring.type !== 'none' && (
            <div className="flex items-center gap-1">
              <Repeat className="h-3 w-3" />
              <span className="capitalize">
                {event.recurring.type} ({event.recurring.interval})
              </span>
            </div>
          )}
        </div>

        {category && (
          <div className="flex items-center gap-1 mt-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: category.color }}
            />
            <span className="text-xs text-muted-foreground">{category.name}</span>
          </div>
        )}
      </div>
    </Card>
  );
}


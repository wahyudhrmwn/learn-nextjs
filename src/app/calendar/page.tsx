'use client';

import { useState } from 'react';
import { useCalendarStore, CalendarEvent } from '@/store/calendarStore';
import CalendarView from '@/components/calendar/CalendarView';
import EventModal from '@/components/calendar/EventModal';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Calendar as CalendarIcon,
  Plus,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Grid3x3,
  List,
  Download,
  Settings,
  Bell,
  Tag,
} from 'lucide-react';

export default function CalendarPage() {
  const {
    currentView,
    currentDate,
    selectedEvent,
    searchQuery,
    selectedCategoryIds,
    showCompleted,
    categories,
    getFilteredEvents,
    setCurrentView,
    setCurrentDate,
    goToToday,
    goToPrevious,
    goToNext,
    setSelectedEvent,
    setSearchQuery,
    setSelectedCategoryIds,
    toggleCategoryFilter,
    setShowCompleted,
    resetFilters,
    deleteEvent,
    generateDummyData,
  } = useCalendarStore();

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedDateForNewEvent, setSelectedDateForNewEvent] = useState<Date | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const filteredEvents = getFilteredEvents();

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsEventModalOpen(true);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDateForNewEvent(date);
    setSelectedEvent(null);
    setIsEventModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEventModalOpen(false);
    setSelectedEvent(null);
    setSelectedDateForNewEvent(undefined);
  };

  const handleDeleteEvent = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus event ini?')) {
      deleteEvent(id);
      handleCloseModal();
    }
  };

  const formatCurrentDate = () => {
    if (currentView === 'month') {
      return currentDate.toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
      });
    } else if (currentView === 'week') {
      const weekStart = new Date(currentDate);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      return `${weekStart.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${weekEnd.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    } else {
      return currentDate.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <CalendarIcon className="h-8 w-8" />
              Calendar & Events
            </h1>
            <p className="text-muted-foreground mt-1">
              Kelola jadwal dan event Anda dengan mudah
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <Button variant="outline" onClick={generateDummyData}>
              Generate Dummy Data
            </Button>
            <Button onClick={() => {
              setSelectedDateForNewEvent(undefined);
              setSelectedEvent(null);
              setIsEventModalOpen(true);
            }}>
              <Plus className="h-4 w-4 mr-2" />
              New Event
            </Button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Filters</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Search */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search events..."
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => {
                      const isSelected = selectedCategoryIds.includes(category.id);
                      return (
                        <Badge
                          key={category.id}
                          variant={isSelected ? 'default' : 'outline'}
                          className="cursor-pointer"
                          style={isSelected ? { backgroundColor: category.color, borderColor: category.color } : {}}
                          onClick={() => toggleCategoryFilter(category.id)}
                        >
                          <div
                            className="w-2 h-2 rounded-full mr-1"
                            style={{ backgroundColor: category.color }}
                          />
                          {category.name}
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                {/* Show Completed */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="showCompleted"
                    checked={showCompleted}
                    onChange={(e) => setShowCompleted(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="showCompleted" className="text-sm font-medium cursor-pointer">
                    Show Past Events
                  </label>
                </div>

                {/* Reset Filters */}
                <Button variant="outline" onClick={resetFilters} className="w-full">
                  Reset Filters
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* View Controls */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              {/* View Toggle */}
              <div className="flex items-center gap-2">
                <Button
                  variant={currentView === 'month' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('month')}
                >
                  <Grid3x3 className="h-4 w-4 mr-2" />
                  Month
                </Button>
                <Button
                  variant={currentView === 'week' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('week')}
                >
                  <CalendarDays className="h-4 w-4 mr-2" />
                  Week
                </Button>
                <Button
                  variant={currentView === 'day' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('day')}
                >
                  <List className="h-4 w-4 mr-2" />
                  Day
                </Button>
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={goToPrevious}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={goToToday}>
                  Today
                </Button>
                <Button variant="outline" size="icon" onClick={goToNext}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <div className="px-4 py-2 bg-muted rounded-md min-w-[200px] text-center font-medium">
                  {formatCurrentDate()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar View */}
        <Card>
          <CardContent className="pt-6">
            <CalendarView
              view={currentView}
              onEventClick={handleEventClick}
              onDateClick={handleDateClick}
            />
          </CardContent>
        </Card>

        {/* Upcoming Events List */}
        {filteredEvents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {filteredEvents.slice(0, 10).map((event) => {
                  const category = categories.find(c => c.id === event.categoryId);
                  return (
                    <div
                      key={event.id}
                      className="flex items-center gap-4 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => handleEventClick(event)}
                    >
                      <div
                        className="w-1 h-12 rounded"
                        style={{ backgroundColor: category?.color || '#gray' }}
                      />
                      <div className="flex-1">
                        <div className="font-medium">{event.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(event.startDate).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: event.allDay ? undefined : '2-digit',
                            minute: event.allDay ? undefined : '2-digit',
                          })}
                        </div>
                        {event.location && (
                          <div className="text-xs text-muted-foreground mt-1">
                            📍 {event.location}
                          </div>
                        )}
                      </div>
                      {category && (
                        <Badge
                          variant="outline"
                          style={{ borderColor: category.color, color: category.color }}
                        >
                          {category.name}
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Event Modal */}
        <EventModal
          event={selectedEvent}
          isOpen={isEventModalOpen}
          onClose={handleCloseModal}
          initialDate={selectedDateForNewEvent}
        />
      </div>
    </div>
  );
}


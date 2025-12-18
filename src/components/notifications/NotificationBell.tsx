'use client';

import { useState, useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NotificationBell() {
  const { togglePanel, getUnreadCount } = useNotificationStore();
  const [count, setCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCount(getUnreadCount());
    
    // Subscribe to store changes
    const unsubscribe = useNotificationStore.subscribe(
      (state) => state.notifications,
      () => {
        setCount(getUnreadCount());
      }
    );

    return unsubscribe;
  }, [getUnreadCount]);
  
  if (!mounted) {
    return (
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          className="relative"
        >
          <Bell className="h-5 w-5" />
        </Button>
      </div>
    );
  }
  
  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={togglePanel}
        className="relative"
      >
        <Bell className="h-5 w-5" />
        {count > 0 && (
          <Badge
            variant="destructive"
            className={cn(
              'absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs',
              count > 99 && 'px-1 w-auto min-w-[20px]'
            )}
          >
            {count > 99 ? '99+' : count}
          </Badge>
        )}
      </Button>
    </div>
  );
}


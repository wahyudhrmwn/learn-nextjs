'use client';

import { useChatStore } from '@/store/chatStore';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, MessageCircle, Users } from 'lucide-react';
import { cn, getInitials, getAvatarColor } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';

export default function ChatRoomList() {
  const { rooms, activeRoomId, setActiveRoom, searchQuery, setSearchQuery } = useChatStore();
  
  // Filter rooms based on search query
  const filteredRooms = rooms.filter((room) =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari chat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
      
      {/* Room List */}
      <div className="flex-1 overflow-y-auto">
        {filteredRooms.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Tidak ada chat ditemukan</p>
          </div>
        ) : (
          <div className="p-2">
            {filteredRooms.map((room) => {
              const isActive = activeRoomId === room.id;
              const lastMessage = room.lastMessage;
              const timeAgo = lastMessage
                ? formatDistanceToNow(lastMessage.timestamp, { addSuffix: true, locale: id })
                : '';
              
              return (
                <Card
                  key={room.id}
                  className={cn(
                    'p-4 mb-2 cursor-pointer transition-colors hover:bg-accent',
                    isActive && 'bg-primary text-primary-foreground'
                  )}
                  onClick={() => setActiveRoom(room.id)}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      {room.type === 'group' ? (
                        <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                          <Users className="h-6 w-6" />
                        </div>
                      ) : (
                        <div className={cn(
                          'h-12 w-12 rounded-full flex items-center justify-center text-white font-semibold text-sm',
                          getAvatarColor(room.name)
                        )}>
                          {getInitials(room.name)}
                        </div>
                      )}
                      {room.type === 'direct' && room.participants[0]?.isOnline && (
                        <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={cn(
                          'font-semibold truncate',
                          isActive && 'text-primary-foreground'
                        )}>
                          {room.name}
                        </h3>
                        {timeAgo && (
                          <span className={cn(
                            'text-xs text-muted-foreground whitespace-nowrap ml-2',
                            isActive && 'text-primary-foreground/80'
                          )}>
                            {timeAgo}
                          </span>
                        )}
                      </div>
                      
                      {lastMessage && (
                        <div className="flex items-center justify-between gap-2">
                          <p className={cn(
                            'text-sm truncate text-muted-foreground',
                            isActive && 'text-primary-foreground/80'
                          )}>
                            {lastMessage.userName}: {lastMessage.content}
                          </p>
                          {room.unreadCount > 0 && (
                            <Badge
                              variant={isActive ? 'secondary' : 'default'}
                              className="flex-shrink-0"
                            >
                              {room.unreadCount}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


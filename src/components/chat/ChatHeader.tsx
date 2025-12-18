'use client';

import { useChatStore } from '@/store/chatStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, MoreVertical, Phone, Video } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn, getInitials, getAvatarColor } from '@/lib/utils';

export default function ChatHeader() {
  const { activeRoomId, getRoomById, currentUser } = useChatStore();
  
  if (!activeRoomId) {
    return (
      <Card className="p-4 m-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Chat</h2>
            <p className="text-sm text-muted-foreground">Pilih chat untuk memulai</p>
          </div>
        </div>
      </Card>
    );
  }
  
  const room = getRoomById(activeRoomId);
  if (!room) return null;
  
  const otherUser = room.type === 'direct' ? room.participants[0] : null;
  const isOnline = otherUser?.isOnline || false;
  
  return (
    <Card className="p-4 m-4 mb-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="relative">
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
            {room.type === 'direct' && isOnline && (
              <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-background" />
            )}
          </div>
          
          {/* Info */}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">{room.name}</h2>
              {room.type === 'group' && (
                <Badge variant="secondary" className="text-xs">
                  {room.participants.length} anggota
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {room.type === 'direct' 
                ? (isOnline ? 'Online' : 'Offline')
                : `${room.participants.length} peserta`
              }
            </p>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2">
          {room.type === 'direct' && (
            <>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Video className="h-4 w-4" />
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}


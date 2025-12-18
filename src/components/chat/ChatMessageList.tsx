'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chatStore';
import { Card } from '@/components/ui/card';
import { format, isToday, isYesterday } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn, getInitials, getAvatarColor } from '@/lib/utils';
import { FileText, Image as ImageIcon } from 'lucide-react';

export default function ChatMessageList() {
  const { activeRoomId, messages, currentUser, isTyping, getMessagesByRoomId } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const roomMessages = activeRoomId ? getMessagesByRoomId(activeRoomId) : [];
  const typingUsers = activeRoomId ? (isTyping[activeRoomId] || []) : [];
  
  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages, typingUsers]);
  
  // Group messages by date
  const groupedMessages = roomMessages.reduce((acc, message) => {
    const dateKey = format(message.timestamp, 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(message);
    return acc;
  }, {} as Record<string, typeof roomMessages>);
  
  const formatDateHeader = (date: Date) => {
    if (isToday(date)) {
      return 'Hari Ini';
    }
    if (isYesterday(date)) {
      return 'Kemarin';
    }
    return format(date, 'EEEE, d MMMM yyyy', { locale: id });
  };
  
  if (!activeRoomId) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg mb-2">Pilih chat untuk memulai percakapan</p>
          <p className="text-sm">Pilih salah satu chat dari daftar di sebelah kiri</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {Object.entries(groupedMessages).map(([dateKey, dateMessages]) => (
        <div key={dateKey}>
          {/* Date Header */}
          <div className="flex items-center justify-center my-4">
            <div className="px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground">
              {formatDateHeader(new Date(dateKey))}
            </div>
          </div>
          
          {/* Messages */}
          {dateMessages.map((message) => {
            const isOwnMessage = message.userId === currentUser.id;
            
            return (
              <div
                key={message.id}
                className={cn(
                  'flex mb-4',
                  isOwnMessage ? 'justify-end' : 'justify-start'
                )}
              >
                <div className={cn(
                  'flex gap-2 max-w-[70%]',
                  isOwnMessage && 'flex-row-reverse'
                )}>
                  {/* Avatar */}
                  {!isOwnMessage && (
                    <div className="flex-shrink-0">
                      <div className={cn(
                        'h-8 w-8 rounded-full flex items-center justify-center text-white font-semibold text-xs',
                        getAvatarColor(message.userName)
                      )}>
                        {getInitials(message.userName)}
                      </div>
                    </div>
                  )}
                  
                  {/* Message Content */}
                  <div className={cn(
                    'flex flex-col',
                    isOwnMessage ? 'items-end' : 'items-start'
                  )}>
                    {!isOwnMessage && (
                      <span className="text-xs text-muted-foreground mb-1 px-2">
                        {message.userName}
                      </span>
                    )}
                    
                    <Card className={cn(
                      'p-3',
                      isOwnMessage
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-card'
                    )}>
                      {message.type === 'text' && (
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                      )}
                      
                      {message.type === 'image' && message.fileUrl && (
                        <div className="space-y-2">
                          <img
                            src={message.fileUrl}
                            alt="Shared image"
                            className="max-w-full rounded-lg"
                          />
                          {message.content && (
                            <p className="text-sm whitespace-pre-wrap break-words">
                              {message.content}
                            </p>
                          )}
                        </div>
                      )}
                      
                      {message.type === 'file' && message.fileName && (
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <a
                            href={message.fileUrl}
                            download={message.fileName}
                            className="text-sm underline hover:no-underline"
                          >
                            {message.fileName}
                          </a>
                        </div>
                      )}
                      
                      {message.type === 'system' && (
                        <p className="text-xs text-muted-foreground italic">
                          {message.content}
                        </p>
                      )}
                    </Card>
                    
                    <span className="text-xs text-muted-foreground mt-1 px-2">
                      {format(message.timestamp, 'HH:mm')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
      
      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex gap-1">
            <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span>Mengetik...</span>
        </div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  );
}


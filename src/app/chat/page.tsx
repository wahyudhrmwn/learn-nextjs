'use client';

import { useChatStore } from '@/store/chatStore';
import ChatRoomList from '@/components/chat/ChatRoomList';
import ChatHeader from '@/components/chat/ChatHeader';
import ChatMessageList from '@/components/chat/ChatMessageList';
import ChatInput from '@/components/chat/ChatInput';
import { MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function ChatPage() {
  const { getUnreadCount } = useChatStore();
  const unreadCount = getUnreadCount();
  
  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
                <MessageCircle className="h-8 w-8" />
                Chat
              </h1>
              <p className="text-muted-foreground">
                Chat real-time dengan tim Anda
              </p>
            </div>
            {unreadCount > 0 && (
              <Card className="px-4 py-2">
                <p className="text-sm font-medium">
                  {unreadCount} pesan belum dibaca
                </p>
              </Card>
            )}
          </div>
        </div>
        
        {/* Chat Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-200px)]">
          {/* Room List */}
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col">
              <ChatRoomList />
            </Card>
          </div>
          
          {/* Chat Area */}
          <div className="lg:col-span-2 flex flex-col">
            <Card className="h-full flex flex-col">
              <ChatHeader />
              <div className="flex-1 overflow-hidden flex flex-col">
                <ChatMessageList />
              </div>
              <ChatInput />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


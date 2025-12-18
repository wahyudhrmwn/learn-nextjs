'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { useChatStore } from '@/store/chatStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Send, Paperclip, Image as ImageIcon, Smile } from 'lucide-react';

export default function ChatInput() {
  const { activeRoomId, sendMessage, currentUser, setTyping } = useChatStore();
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const handleSend = () => {
    if (!activeRoomId || !inputValue.trim()) return;
    
    sendMessage(activeRoomId, inputValue.trim());
    setInputValue('');
    setIsTyping(false);
    if (activeRoomId) {
      setTyping(activeRoomId, currentUser.id, false);
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };
  
  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleInputChange = (value: string) => {
    setInputValue(value);
    
    if (!activeRoomId) return;
    
    // Set typing indicator
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      setTyping(activeRoomId, currentUser.id, true);
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Remove typing indicator after 3 seconds of no typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (activeRoomId) {
        setTyping(activeRoomId, currentUser.id, false);
      }
    }, 3000);
  };
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeRoomId) return;
    
    // Simulate file upload
    const fileUrl = URL.createObjectURL(file);
    sendMessage(activeRoomId, `Mengirim file: ${file.name}`, 'file', fileUrl, file.name);
    
    // Reset input
    e.target.value = '';
  };
  
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeRoomId) return;
    
    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar');
      return;
    }
    
    // Simulate image upload
    const imageUrl = URL.createObjectURL(file);
    sendMessage(activeRoomId, '', 'image', imageUrl);
    
    // Reset input
    e.target.value = '';
  };
  
  if (!activeRoomId) {
    return (
      <Card className="p-4 m-4">
        <p className="text-sm text-muted-foreground text-center">
          Pilih chat untuk mengirim pesan
        </p>
      </Card>
    );
  }
  
  return (
    <Card className="p-4 m-4">
      <div className="flex items-end gap-2">
        {/* File Upload Buttons */}
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => imageInputRef.current?.click()}
            className="h-9 w-9"
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 w-9"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Hidden Inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {/* Text Input */}
        <div className="flex-1">
          <Input
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ketik pesan..."
            className="min-h-[40px]"
          />
        </div>
        
        {/* Send Button */}
        <Button
          onClick={handleSend}
          disabled={!inputValue.trim()}
          size="icon"
          className="h-9 w-9"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}


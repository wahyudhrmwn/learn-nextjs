import { create } from 'zustand';

// Interface untuk User
export interface ChatUser {
  id: string;
  name: string;
  avatar: string;
  isOnline: boolean;
  lastSeen?: Date;
}

// Interface untuk Message
export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  type: 'text' | 'image' | 'file' | 'system';
  fileUrl?: string;
  fileName?: string;
}

// Interface untuk Chat Room
export interface ChatRoom {
  id: string;
  name: string;
  type: 'direct' | 'group';
  participants: ChatUser[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  createdAt: Date;
}

// Interface untuk State
interface ChatState {
  // Current user
  currentUser: ChatUser;
  
  // Rooms
  rooms: ChatRoom[];
  activeRoomId: string | null;
  
  // Messages
  messages: Record<string, ChatMessage[]>; // roomId -> messages[]
  
  // Users
  users: ChatUser[];
  
  // UI State
  isTyping: Record<string, string[]>; // roomId -> userIds[]
  searchQuery: string;
  
  // Actions
  setCurrentUser: (user: ChatUser) => void;
  setActiveRoom: (roomId: string) => void;
  addRoom: (room: ChatRoom) => void;
  addMessage: (roomId: string, message: ChatMessage) => void;
  sendMessage: (roomId: string, content: string, type?: ChatMessage['type'], fileUrl?: string, fileName?: string) => void;
  setTyping: (roomId: string, userId: string, isTyping: boolean) => void;
  markAsRead: (roomId: string) => void;
  setSearchQuery: (query: string) => void;
  toggleUserOnline: (userId: string) => void;
  getRoomById: (roomId: string) => ChatRoom | undefined;
  getMessagesByRoomId: (roomId: string) => ChatMessage[];
  getUnreadCount: () => number;
}

// Generate dummy users
const generateDummyUsers = (): ChatUser[] => {
  const names = [
    'Ahmad Rizki', 'Siti Nurhaliza', 'Budi Santoso', 'Dewi Lestari',
    'Eko Prasetyo', 'Fitri Handayani', 'Gunawan Wijaya', 'Hani Kartika',
    'Indra Permana', 'Jihan Safitri', 'Kurniawan', 'Lina Marlina'
  ];
  
  return names.map((name, index) => ({
    id: `user-${index + 1}`,
    name,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    isOnline: Math.random() > 0.4,
    lastSeen: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
  }));
};

// Generate dummy rooms
const generateDummyRooms = (users: ChatUser[]): ChatRoom[] => {
  const rooms: ChatRoom[] = [];
  
  // Direct messages
  for (let i = 0; i < 5; i++) {
    const user = users[i + 1];
    if (user) {
      rooms.push({
        id: `room-${i + 1}`,
        name: user.name,
        type: 'direct',
        participants: [user],
        unreadCount: Math.floor(Math.random() * 5),
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      });
    }
  }
  
  // Group chats
  rooms.push({
    id: 'room-group-1',
    name: 'Tim Development',
    type: 'group',
    participants: users.slice(0, 5),
    unreadCount: 3,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  });
  
  rooms.push({
    id: 'room-group-2',
    name: 'Project Discussion',
    type: 'group',
    participants: users.slice(2, 7),
    unreadCount: 0,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  });
  
  return rooms;
};

// Generate dummy messages
const generateDummyMessages = (rooms: ChatRoom[], users: ChatUser[]): Record<string, ChatMessage[]> => {
  const messages: Record<string, ChatMessage[]> = {};
  
  const sampleMessages = [
    'Halo, bagaimana kabarnya?',
    'Apakah meeting masih berjalan?',
    'Saya sudah selesai dengan task yang diberikan',
    'Bisa tolong review code saya?',
    'Terima kasih atas bantuannya!',
    'Apakah ada update untuk project ini?',
    'Saya akan mengirim file-nya sebentar lagi',
    'Meeting dijadwalkan jam 2 siang',
    'Code review sudah selesai',
    'Apakah ada yang perlu dibahas?',
  ];
  
  rooms.forEach((room) => {
    const roomMessages: ChatMessage[] = [];
    const roomUsers = room.type === 'direct' 
      ? [room.participants[0], users[0]] 
      : room.participants;
    
    // Generate 5-15 messages per room
    const messageCount = Math.floor(Math.random() * 10) + 5;
    
    for (let i = 0; i < messageCount; i++) {
      const user = roomUsers[Math.floor(Math.random() * roomUsers.length)];
      const content = sampleMessages[Math.floor(Math.random() * sampleMessages.length)];
      const timestamp = new Date(Date.now() - (messageCount - i) * 60 * 60 * 1000);
      
      roomMessages.push({
        id: `msg-${room.id}-${i}`,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        content,
        timestamp,
        isRead: Math.random() > 0.3,
        type: 'text',
      });
    }
    
    // Sort by timestamp
    roomMessages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    // Set last message
    if (roomMessages.length > 0) {
      room.lastMessage = roomMessages[roomMessages.length - 1];
    }
    
    messages[room.id] = roomMessages;
  });
  
  return messages;
};

export const useChatStore = create<ChatState>((set, get) => {
  // Initialize dummy data
  const users = generateDummyUsers();
  const currentUser = users[0];
  const rooms = generateDummyRooms(users);
  const messages = generateDummyMessages(rooms, users);
  
  return {
    // Initial state
    currentUser,
    rooms,
    activeRoomId: null,
    messages,
    users,
    isTyping: {},
    searchQuery: '',
    
    // Set current user
    setCurrentUser: (user) => set({ currentUser: user }),
    
    // Set active room
    setActiveRoom: (roomId) => {
      set({ activeRoomId: roomId });
      // Mark messages as read when opening room
      get().markAsRead(roomId);
    },
    
    // Add room
    addRoom: (room) => set((state) => ({
      rooms: [...state.rooms, room],
      messages: { ...state.messages, [room.id]: [] },
    })),
    
    // Add message
    addMessage: (roomId, message) => set((state) => {
      const roomMessages = state.messages[roomId] || [];
      return {
        messages: {
          ...state.messages,
          [roomId]: [...roomMessages, message],
        },
        rooms: state.rooms.map((room) =>
          room.id === roomId
            ? { ...room, lastMessage: message, unreadCount: room.unreadCount + 1 }
            : room
        ),
      };
    }),
    
    // Send message
    sendMessage: (roomId, content, type = 'text', fileUrl, fileName) => {
      const state = get();
      const { currentUser } = state;
      
      const message: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        content,
        timestamp: new Date(),
        isRead: false,
        type,
        fileUrl,
        fileName,
      };
      
      get().addMessage(roomId, message);
      
      // Simulate typing indicator removal
      setTimeout(() => {
        get().setTyping(roomId, currentUser.id, false);
      }, 100);
    },
    
    // Set typing indicator
    setTyping: (roomId, userId, isTyping) => set((state) => {
      const typingUsers = state.isTyping[roomId] || [];
      const newTypingUsers = isTyping
        ? [...typingUsers.filter((id) => id !== userId), userId]
        : typingUsers.filter((id) => id !== userId);
      
      return {
        isTyping: {
          ...state.isTyping,
          [roomId]: newTypingUsers,
        },
      };
    }),
    
    // Mark messages as read
    markAsRead: (roomId) => set((state) => {
      const roomMessages = state.messages[roomId] || [];
      const updatedMessages = roomMessages.map((msg) => ({
        ...msg,
        isRead: true,
      }));
      
      return {
        messages: {
          ...state.messages,
          [roomId]: updatedMessages,
        },
        rooms: state.rooms.map((room) =>
          room.id === roomId ? { ...room, unreadCount: 0 } : room
        ),
      };
    }),
    
    // Set search query
    setSearchQuery: (query) => set({ searchQuery: query }),
    
    // Toggle user online status
    toggleUserOnline: (userId) => set((state) => ({
      users: state.users.map((user) =>
        user.id === userId ? { ...user, isOnline: !user.isOnline } : user
      ),
    })),
    
    // Get room by ID
    getRoomById: (roomId) => {
      return get().rooms.find((room) => room.id === roomId);
    },
    
    // Get messages by room ID
    getMessagesByRoomId: (roomId) => {
      return get().messages[roomId] || [];
    },
    
    // Get total unread count
    getUnreadCount: () => {
      return get().rooms.reduce((total, room) => total + room.unreadCount, 0);
    },
  };
});


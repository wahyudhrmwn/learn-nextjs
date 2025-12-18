import { create } from 'zustand';

// Interface untuk Notification
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  isRead: boolean;
  actionUrl?: string;
  actionLabel?: string;
  icon?: string;
}

// Interface untuk State
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isOpen: boolean;
  
  // Actions
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  togglePanel: () => void;
  setPanelOpen: (isOpen: boolean) => void;
  getUnreadCount: () => number;
}

// Helper untuk generate notification ID
const generateId = () => `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Generate dummy notifications
const generateDummyNotifications = (): Notification[] => {
  const notifications: Notification[] = [];
  const types: Notification['type'][] = ['info', 'success', 'warning', 'error'];
  const titles = [
    'Task Selesai',
    'Pesan Baru',
    'Meeting Dimulai',
    'File Diupload',
    'Komentar Baru',
    'Update Sistem',
    'Reminder',
    'Approval Diperlukan',
  ];
  const messages = [
    'Task "Membuat Dashboard" telah selesai',
    'Anda memiliki 3 pesan baru di chat',
    'Meeting tim development dimulai dalam 5 menit',
    'File "laporan.pdf" berhasil diupload',
    'Ada komentar baru pada task Anda',
    'Sistem akan diupdate pada pukul 22:00',
    'Jangan lupa submit laporan mingguan',
    'Dokumen memerlukan approval Anda',
  ];
  
  const now = new Date();
  
  for (let i = 0; i < 10; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const titleIndex = Math.floor(Math.random() * titles.length);
    
    notifications.push({
      id: generateId(),
      title: titles[titleIndex],
      message: messages[titleIndex],
      type,
      timestamp: new Date(now.getTime() - i * 60 * 60 * 1000), // Spread over last 10 hours
      isRead: Math.random() > 0.4,
    });
  }
  
  return notifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export const useNotificationStore = create<NotificationState>((set, get) => ({
  // Initial state
  notifications: generateDummyNotifications(),
  unreadCount: 0,
  isOpen: false,
  
  // Add notification
  addNotification: (notificationData) => {
    const notification: Notification = {
      id: generateId(),
      timestamp: new Date(),
      isRead: false,
      ...notificationData,
    };
    
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
    
    // Auto remove after 5 seconds (optional)
    setTimeout(() => {
      get().removeNotification(notification.id);
    }, 5000);
  },
  
  // Mark as read
  markAsRead: (id) => set((state) => {
    const updatedNotifications = state.notifications.map((notif) =>
      notif.id === id ? { ...notif, isRead: true } : notif
    );
    
    return {
      notifications: updatedNotifications,
      unreadCount: Math.max(0, state.unreadCount - 1),
    };
  }),
  
  // Mark all as read
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map((notif) => ({ ...notif, isRead: true })),
    unreadCount: 0,
  })),
  
  // Remove notification
  removeNotification: (id) => set((state) => {
    const notification = state.notifications.find((n) => n.id === id);
    const wasUnread = notification && !notification.isRead;
    
    return {
      notifications: state.notifications.filter((n) => n.id !== id),
      unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    };
  }),
  
  // Clear all
  clearAll: () => set({
    notifications: [],
    unreadCount: 0,
  }),
  
  // Toggle panel
  togglePanel: () => set((state) => ({ isOpen: !state.isOpen })),
  
  // Set panel open
  setPanelOpen: (isOpen) => set({ isOpen }),
  
  // Get unread count
  getUnreadCount: () => {
    return get().notifications.filter((n) => !n.isRead).length;
  },
}));


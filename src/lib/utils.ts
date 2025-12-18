import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Helper function untuk generate initial dari nama
export function getInitials(name: string): string {
  if (!name) return '';
  
  const words = name.trim().split(/\s+/);
  if (words.length === 0) return '';
  
  if (words.length === 1) {
    // Jika hanya satu kata, ambil 2 huruf pertama
    return name.substring(0, 2).toUpperCase();
  }
  
  // Jika lebih dari satu kata, ambil huruf pertama dari 2 kata pertama
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

// Helper function untuk generate warna background dari nama (consistent)
export function getAvatarColor(name: string): string {
  if (!name) return 'bg-primary/20';
  
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
    'bg-orange-500',
    'bg-cyan-500',
  ];
  
  // Generate index dari nama (consistent)
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
}

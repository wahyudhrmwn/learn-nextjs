import { create } from 'zustand';

// Interface untuk File
export interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  thumbnail?: string;
  uploadedAt: Date;
  uploadedBy: string;
  folderId: string | null;
  isFolder: boolean;
  children?: FileItem[];
}

// Interface untuk Folder
export interface Folder extends FileItem {
  isFolder: true;
  children: FileItem[];
}

// Interface untuk State
interface FileManagerState {
  files: FileItem[];
  currentFolderId: string | null;
  selectedFiles: string[];
  viewMode: 'grid' | 'list';
  sortBy: 'name' | 'date' | 'size' | 'type';
  sortOrder: 'asc' | 'desc';
  searchQuery: string;
  
  // Actions
  addFile: (file: File, folderId?: string | null) => void;
  addFolder: (name: string, parentId?: string | null) => void;
  deleteFile: (id: string) => void;
  deleteFiles: (ids: string[]) => void;
  renameFile: (id: string, newName: string) => void;
  moveFile: (id: string, targetFolderId: string | null) => void;
  setCurrentFolder: (folderId: string | null) => void;
  toggleFileSelection: (id: string) => void;
  selectAllFiles: () => void;
  clearSelection: () => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  setSortBy: (sortBy: 'name' | 'date' | 'size' | 'type') => void;
  toggleSortOrder: () => void;
  setSearchQuery: (query: string) => void;
  getCurrentFolderFiles: () => FileItem[];
  getFolderPath: (folderId: string | null) => FileItem[];
  getFileById: (id: string) => FileItem | undefined;
  getFolderById: (id: string) => Folder | undefined;
}

// Helper untuk format file size
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// Helper untuk get file type icon
export const getFileTypeIcon = (type: string, isFolder: boolean): string => {
  if (isFolder) return 'folder';
  
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type.includes('pdf')) return 'pdf';
  if (type.includes('word') || type.includes('document')) return 'document';
  if (type.includes('excel') || type.includes('spreadsheet')) return 'spreadsheet';
  if (type.includes('zip') || type.includes('rar')) return 'archive';
  return 'file';
};

// Generate dummy files
const generateDummyFiles = (): FileItem[] => {
  const files: FileItem[] = [];
  const fileTypes = [
    { name: 'Laporan.pdf', type: 'application/pdf', size: 2048000 },
    { name: 'Presentasi.pptx', type: 'application/vnd.ms-powerpoint', size: 5120000 },
    { name: 'Gambar.jpg', type: 'image/jpeg', size: 1024000 },
    { name: 'Video.mp4', type: 'video/mp4', size: 52428800 },
    { name: 'Dokumen.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1536000 },
    { name: 'Spreadsheet.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 3072000 },
    { name: 'Archive.zip', type: 'application/zip', size: 4096000 },
  ];
  
  const folderNames = ['Documents', 'Images', 'Videos', 'Projects', 'Archive'];
  
  // Create folders
  folderNames.forEach((name, index) => {
    files.push({
      id: `folder-${index + 1}`,
      name,
      size: 0,
      type: 'folder',
      url: '',
      uploadedAt: new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000),
      uploadedBy: 'System',
      folderId: null,
      isFolder: true,
      children: [],
    });
  });
  
  // Create files
  fileTypes.forEach((fileType, index) => {
    const folderId = index < 3 ? `folder-${Math.floor(index / 2) + 1}` : null;
    const url = URL.createObjectURL(new Blob([], { type: fileType.type }));
    
    files.push({
      id: `file-${index + 1}`,
      name: fileType.name,
      size: fileType.size,
      type: fileType.type,
      url,
      uploadedAt: new Date(Date.now() - index * 2 * 60 * 60 * 1000),
      uploadedBy: 'User',
      folderId,
      isFolder: false,
    });
  });
  
  return files;
};

export const useFileManagerStore = create<FileManagerState>((set, get) => ({
  // Initial state
  files: generateDummyFiles(),
  currentFolderId: null,
  selectedFiles: [],
  viewMode: 'grid',
  sortBy: 'date',
  sortOrder: 'desc',
  searchQuery: '',
  
  // Add file
  addFile: (file, folderId = null) => {
    const url = URL.createObjectURL(file);
    const thumbnail = file.type.startsWith('image/') ? url : undefined;
    
    const fileItem: FileItem = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      url,
      thumbnail,
      uploadedAt: new Date(),
      uploadedBy: 'Current User',
      folderId,
      isFolder: false,
    };
    
    set((state) => ({
      files: [...state.files, fileItem],
    }));
  },
  
  // Add folder
  addFolder: (name, parentId = null) => {
    const folder: Folder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      size: 0,
      type: 'folder',
      url: '',
      uploadedAt: new Date(),
      uploadedBy: 'Current User',
      folderId: parentId,
      isFolder: true,
      children: [],
    };
    
    set((state) => ({
      files: [...state.files, folder],
    }));
  },
  
  // Delete file
  deleteFile: (id) => set((state) => {
    const file = state.files.find((f) => f.id === id);
    if (file && !file.isFolder) {
      URL.revokeObjectURL(file.url);
    }
    
    return {
      files: state.files.filter((f) => f.id !== id),
      selectedFiles: state.selectedFiles.filter((fid) => fid !== id),
    };
  }),
  
  // Delete files
  deleteFiles: (ids) => set((state) => {
    const filesToDelete = state.files.filter((f) => ids.includes(f.id));
    filesToDelete.forEach((file) => {
      if (!file.isFolder) {
        URL.revokeObjectURL(file.url);
      }
    });
    
    return {
      files: state.files.filter((f) => !ids.includes(f.id)),
      selectedFiles: [],
    };
  }),
  
  // Rename file
  renameFile: (id, newName) => set((state) => ({
    files: state.files.map((file) =>
      file.id === id ? { ...file, name: newName } : file
    ),
  })),
  
  // Move file
  moveFile: (id, targetFolderId) => set((state) => ({
    files: state.files.map((file) =>
      file.id === id ? { ...file, folderId: targetFolderId } : file
    ),
  })),
  
  // Set current folder
  setCurrentFolder: (folderId) => set({ currentFolderId: folderId }),
  
  // Toggle file selection
  toggleFileSelection: (id) => set((state) => {
    const isSelected = state.selectedFiles.includes(id);
    return {
      selectedFiles: isSelected
        ? state.selectedFiles.filter((fid) => fid !== id)
        : [...state.selectedFiles, id],
    };
  }),
  
  // Select all files
  selectAllFiles: () => set((state) => {
    const currentFiles = get().getCurrentFolderFiles();
    return {
      selectedFiles: currentFiles.map((f) => f.id),
    };
  }),
  
  // Clear selection
  clearSelection: () => set({ selectedFiles: [] }),
  
  // Set view mode
  setViewMode: (mode) => set({ viewMode: mode }),
  
  // Set sort by
  setSortBy: (sortBy) => set({ sortBy }),
  
  // Toggle sort order
  toggleSortOrder: () => set((state) => ({
    sortOrder: state.sortOrder === 'asc' ? 'desc' : 'asc',
  })),
  
  // Set search query
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  // Get current folder files
  getCurrentFolderFiles: () => {
    const state = get();
    let files = state.files.filter((f) => f.folderId === state.currentFolderId);
    
    // Apply search filter
    if (state.searchQuery) {
      files = files.filter((f) =>
        f.name.toLowerCase().includes(state.searchQuery.toLowerCase())
      );
    }
    
    // Apply sorting
    files.sort((a, b) => {
      let comparison = 0;
      
      switch (state.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = a.uploadedAt.getTime() - b.uploadedAt.getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }
      
      return state.sortOrder === 'asc' ? comparison : -comparison;
    });
    
    // Folders first
    files.sort((a, b) => {
      if (a.isFolder && !b.isFolder) return -1;
      if (!a.isFolder && b.isFolder) return 1;
      return 0;
    });
    
    return files;
  },
  
  // Get folder path
  getFolderPath: (folderId) => {
    const state = get();
    const path: FileItem[] = [];
    let currentId = folderId;
    
    while (currentId) {
      const folder = state.files.find((f) => f.id === currentId && f.isFolder);
      if (folder) {
        path.unshift(folder);
        currentId = folder.folderId;
      } else {
        break;
      }
    }
    
    return path;
  },
  
  // Get file by ID
  getFileById: (id) => {
    return get().files.find((f) => f.id === id);
  },
  
  // Get folder by ID
  getFolderById: (id) => {
    const file = get().files.find((f) => f.id === id);
    return file && file.isFolder ? (file as Folder) : undefined;
  },
}));


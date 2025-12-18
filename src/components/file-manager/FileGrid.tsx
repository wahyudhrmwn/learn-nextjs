'use client';

import { useFileManagerStore, formatFileSize, getFileTypeIcon } from '@/store/fileManagerStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Folder, 
  File, 
  Image as ImageIcon, 
  Video, 
  Music, 
  FileText, 
  Archive,
  MoreVertical,
  Download,
  Trash2,
  Edit
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import type { FileItem } from '@/store/fileManagerStore';

const fileIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  folder: Folder,
  image: ImageIcon,
  video: Video,
  audio: Music,
  pdf: FileText,
  document: FileText,
  spreadsheet: FileText,
  archive: Archive,
  file: File,
};

export default function FileGrid() {
  const {
    getCurrentFolderFiles,
    selectedFiles,
    toggleFileSelection,
    setCurrentFolder,
    deleteFile,
    currentFolderId,
  } = useFileManagerStore();
  
  const files = getCurrentFolderFiles();
  const [hoveredFile, setHoveredFile] = useState<string | null>(null);
  
  const handleFileClick = (file: FileItem) => {
    if (file.isFolder) {
      setCurrentFolder(file.id);
    } else {
      // Open file preview or download
      window.open(file.url, '_blank');
    }
  };
  
  const handleContextMenu = (e: React.MouseEvent, file: FileItem) => {
    e.preventDefault();
    e.stopPropagation();
    // Context menu logic here
  };
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
      {currentFolderId && (
        <Card
          className="p-4 cursor-pointer hover:bg-accent transition-colors border-dashed"
          onClick={() => setCurrentFolder(null)}
        >
          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <Folder className="h-8 w-8 text-muted-foreground" />
            <span className="text-xs font-medium">..</span>
            <span className="text-xs text-muted-foreground">Kembali</span>
          </div>
        </Card>
      )}
      
      {files.map((file) => {
        const Icon = fileIcons[getFileTypeIcon(file.type, file.isFolder)] || File;
        const isSelected = selectedFiles.includes(file.id);
        const isHovered = hoveredFile === file.id;
        
        return (
          <Card
            key={file.id}
            className={cn(
              'p-4 cursor-pointer transition-all relative group',
              isSelected && 'ring-2 ring-primary',
              'hover:shadow-md'
            )}
            onClick={() => handleFileClick(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
            onMouseEnter={() => setHoveredFile(file.id)}
            onMouseLeave={() => setHoveredFile(null)}
          >
            {/* Selection Checkbox */}
            <div
              className={cn(
                'absolute top-2 left-2 z-10',
                isSelected || isHovered ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              )}
              onClick={(e) => {
                e.stopPropagation();
                toggleFileSelection(file.id);
              }}
            >
              <div
                className={cn(
                  'h-5 w-5 rounded border-2 flex items-center justify-center',
                  isSelected
                    ? 'bg-primary border-primary'
                    : 'bg-background border-input'
                )}
              >
                {isSelected && (
                  <span className="text-primary-foreground text-xs">✓</span>
                )}
              </div>
            </div>
            
            {/* File Icon/Thumbnail */}
            <div className="flex flex-col items-center justify-center gap-2 mb-2">
              {file.thumbnail && !file.isFolder ? (
                <div className="w-full h-24 rounded overflow-hidden bg-muted">
                  <img
                    src={file.thumbnail}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <Icon className="h-12 w-12 text-muted-foreground" />
              )}
            </div>
            
            {/* File Name */}
            <div className="text-center">
              <p className="text-xs font-medium truncate" title={file.name}>
                {file.name}
              </p>
              {!file.isFolder && (
                <p className="text-xs text-muted-foreground mt-1">
                  {formatFileSize(file.size)}
                </p>
              )}
            </div>
            
            {/* Actions Menu */}
            {isHovered && (
              <div className="absolute top-2 right-2 z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Show menu
                  }}
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </div>
            )}
          </Card>
        );
      })}
      
      {files.length === 0 && (
        <div className="col-span-full text-center py-12 text-muted-foreground">
          <File className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Tidak ada file</p>
        </div>
      )}
    </div>
  );
}


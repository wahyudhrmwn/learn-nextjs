'use client';

import { useFileManagerStore, formatFileSize, getFileTypeIcon } from '@/store/fileManagerStore';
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
  Edit,
  ChevronRight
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

export default function FileList() {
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
      window.open(file.url, '_blank');
    }
  };
  
  return (
    <div className="divide-y">
      {currentFolderId && (
        <div
          className="p-4 cursor-pointer hover:bg-accent transition-colors flex items-center gap-3"
          onClick={() => setCurrentFolder(null)}
        >
          <Folder className="h-5 w-5 text-muted-foreground" />
          <span className="font-medium">..</span>
          <span className="text-sm text-muted-foreground">Kembali</span>
        </div>
      )}
      
      {files.map((file) => {
        const Icon = fileIcons[getFileTypeIcon(file.type, file.isFolder)] || File;
        const isSelected = selectedFiles.includes(file.id);
        const isHovered = hoveredFile === file.id;
        
        return (
          <div
            key={file.id}
            className={cn(
              'p-4 cursor-pointer transition-colors flex items-center gap-4 group',
              isSelected && 'bg-primary/10',
              'hover:bg-accent'
            )}
            onClick={() => handleFileClick(file)}
            onMouseEnter={() => setHoveredFile(file.id)}
            onMouseLeave={() => setHoveredFile(null)}
          >
            {/* Checkbox */}
            <div
              className={cn(
                'h-5 w-5 rounded border-2 flex items-center justify-center flex-shrink-0',
                isSelected
                  ? 'bg-primary border-primary'
                  : 'bg-background border-input'
              )}
              onClick={(e) => {
                e.stopPropagation();
                toggleFileSelection(file.id);
              }}
            >
              {isSelected && (
                <span className="text-primary-foreground text-xs">✓</span>
              )}
            </div>
            
            {/* Icon */}
            <div className="flex-shrink-0">
              {file.thumbnail && !file.isFolder ? (
                <img
                  src={file.thumbnail}
                  alt={file.name}
                  className="h-10 w-10 rounded object-cover"
                />
              ) : (
                <Icon className="h-10 w-10 text-muted-foreground" />
              )}
            </div>
            
            {/* Name */}
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{file.name}</p>
              {!file.isFolder && (
                <p className="text-sm text-muted-foreground">
                  {formatFileSize(file.size)} • {format(file.uploadedAt, 'dd MMM yyyy', { locale: id })}
                </p>
              )}
            </div>
            
            {/* Actions */}
            {isHovered && (
              <div className="flex items-center gap-2 flex-shrink-0">
                {!file.isFolder && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      const link = document.createElement('a');
                      link.href = file.url;
                      link.download = file.name;
                      link.click();
                    }}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFile(file.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            {file.isFolder && (
              <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            )}
          </div>
        );
      })}
      
      {files.length === 0 && (
        <div className="p-12 text-center text-muted-foreground">
          <File className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Tidak ada file</p>
        </div>
      )}
    </div>
  );
}


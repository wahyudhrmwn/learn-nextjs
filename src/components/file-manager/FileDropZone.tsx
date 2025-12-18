'use client';

import { useCallback, useState } from 'react';
import { useFileManagerStore } from '@/store/fileManagerStore';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function FileDropZone({ children }: { children: React.ReactNode }) {
  const { addFile, currentFolderId } = useFileManagerStore();
  const [isDragging, setIsDragging] = useState(false);
  
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);
  
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    files.forEach((file) => {
      addFile(file, currentFolderId);
    });
  }, [addFile, currentFolderId]);
  
  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative',
        isDragging && 'bg-primary/5'
      )}
    >
      {children}
      
      {/* Drop Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-primary/10 border-4 border-dashed border-primary flex items-center justify-center">
          <div className="text-center">
            <Upload className="h-16 w-16 mx-auto mb-4 text-primary" />
            <p className="text-2xl font-semibold text-primary">
              Lepaskan file di sini untuk mengupload
            </p>
          </div>
        </div>
      )}
    </div>
  );
}


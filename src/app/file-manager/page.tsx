'use client';

import { useFileManagerStore } from '@/store/fileManagerStore';
import FileToolbar from '@/components/file-manager/FileToolbar';
import FileGrid from '@/components/file-manager/FileGrid';
import FileList from '@/components/file-manager/FileList';
import FileDropZone from '@/components/file-manager/FileDropZone';
import { Card } from '@/components/ui/card';
import { Folder } from 'lucide-react';

export default function FileManagerPage() {
  const { viewMode } = useFileManagerStore();
  
  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
            <Folder className="h-8 w-8" />
            File Manager
          </h1>
          <p className="text-muted-foreground">
            Kelola file dan folder Anda dengan mudah
          </p>
        </div>
        
        {/* File Manager */}
        <FileDropZone>
          <Card className="h-[calc(100vh-200px)] flex flex-col">
            <FileToolbar />
            <div className="flex-1 overflow-y-auto">
              {viewMode === 'grid' ? <FileGrid /> : <FileList />}
            </div>
          </Card>
        </FileDropZone>
      </div>
    </div>
  );
}


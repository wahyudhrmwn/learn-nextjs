'use client';

import { useFileManagerStore } from '@/store/fileManagerStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { 
  Upload, 
  FolderPlus, 
  Grid3x3, 
  List, 
  Search,
  Trash2,
  Download,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { useRef } from 'react';

export default function FileToolbar() {
  const {
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    sortOrder,
    toggleSortOrder,
    searchQuery,
    setSearchQuery,
    selectedFiles,
    deleteFiles,
    getCurrentFolderFiles,
    addFolder,
    addFile,
    currentFolderId,
    setCurrentFolder,
    getFolderPath,
  } = useFileManagerStore();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).forEach((file) => {
      addFile(file, currentFolderId);
    });
    
    e.target.value = '';
  };
  
  const handleCreateFolder = () => {
    const name = prompt('Masukkan nama folder:');
    if (name) {
      addFolder(name, currentFolderId);
    }
  };
  
  const handleDeleteSelected = () => {
    if (selectedFiles.length > 0) {
      if (confirm(`Hapus ${selectedFiles.length} file?`)) {
        deleteFiles(selectedFiles);
      }
    }
  };
  
  const folderPath = getFolderPath(currentFolderId);
  
  return (
    <div className="border-b p-4 space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => setCurrentFolder(null)}
          className="text-muted-foreground hover:text-foreground"
        >
          Home
        </button>
        {folderPath.map((folder, index) => (
          <div key={folder.id} className="flex items-center gap-2">
            <span className="text-muted-foreground">/</span>
            <button
              onClick={() => setCurrentFolder(folder.id)}
              className="text-muted-foreground hover:text-foreground"
            >
              {folder.name}
            </button>
          </div>
        ))}
      </div>
      
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left Actions */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => fileInputRef.current?.click()}
            size="sm"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
          <Button
            onClick={handleCreateFolder}
            variant="outline"
            size="sm"
          >
            <FolderPlus className="h-4 w-4 mr-2" />
            Folder Baru
          </Button>
          {selectedFiles.length > 0 && (
            <Button
              onClick={handleDeleteSelected}
              variant="destructive"
              size="sm"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Hapus ({selectedFiles.length})
            </Button>
          )}
        </div>
        
        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari file..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          
          {/* Sort */}
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm"
          >
            <option value="name">Nama</option>
            <option value="date">Tanggal</option>
            <option value="size">Ukuran</option>
            <option value="type">Tipe</option>
          </Select>
          
          <Button
            variant="outline"
            size="icon"
            onClick={toggleSortOrder}
            className="h-9 w-9"
          >
            {sortOrder === 'asc' ? (
              <ArrowUp className="h-4 w-4" />
            ) : (
              <ArrowDown className="h-4 w-4" />
            )}
          </Button>
          
          {/* View Mode */}
          <div className="flex border rounded-md">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-r-none"
              onClick={() => setViewMode('grid')}
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-l-none"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Hidden Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileUpload}
        className="hidden"
      />
    </div>
  );
}


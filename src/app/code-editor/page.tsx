'use client';

import { useState, useEffect, useRef } from 'react';
import { useCodeEditorStore, type Language } from '@/store/codeEditorStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import {
  Code,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  Copy,
  Settings,
  FileText,
  X,
} from 'lucide-react';

const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'sql', label: 'SQL' },
];

export default function CodeEditorPage() {
  const {
    files,
    activeFileId,
    theme,
    fontSize,
    wordWrap,
    minimap,
    lineNumbers,
    autoSave,
    createFile,
    updateFile,
    deleteFile,
    setActiveFile,
    renameFile,
    changeLanguage,
    setTheme,
    setFontSize,
    setWordWrap,
    setMinimap,
    setLineNumbers,
    setAutoSave,
    getActiveFile,
    saveFile,
    saveAllFiles,
    duplicateFile,
    exportFile,
    importFile,
  } = useCodeEditorStore();

  const [showSettings, setShowSettings] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLanguage, setNewFileLanguage] = useState<Language>('javascript');
  const [editingName, setEditingName] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeFile = getActiveFile();

  useEffect(() => {
    if (files.length === 0) {
      createFile('example.js', 'javascript');
    }
  }, []);

  const handleCreateFile = () => {
    if (!newFileName.trim()) return;
    createFile(newFileName, newFileLanguage);
    setNewFileName('');
  };

  const handleFileContentChange = (content: string) => {
    if (activeFileId) {
      updateFile(activeFileId, content);
    }
  };

  const handleExport = () => {
    if (!activeFile) return;
    const content = exportFile(activeFile.id, 'text');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const extension = file.name.split('.').pop() || 'txt';
      const language = LANGUAGES.find((l) => l.value === extension)?.value || 'text';
      importFile(file.name, language as Language, content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Code className="h-6 w-6" />
            <h1 className="text-2xl font-bold">Code Editor</h1>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowSettings(!showSettings)} variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            {activeFile && (
              <>
                <Button onClick={() => saveFile(activeFile.id)} variant="outline" size="sm">
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button onClick={saveAllFiles} variant="outline" size="sm">
                  Save All
                </Button>
                <Button onClick={handleExport} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </>
            )}
            <label>
              <input
                type="file"
                accept=".js,.ts,.py,.java,.cpp,.html,.css,.json,.md,.sql"
                onChange={handleImport}
                className="hidden"
              />
              <Button variant="outline" size="sm" asChild>
                <span>
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </span>
              </Button>
            </label>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - File List */}
        <div className="w-64 border-r bg-card overflow-y-auto">
          <div className="p-4 border-b">
            <Button onClick={handleCreateFile} className="w-full" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New File
            </Button>
          </div>

          {/* New File Form */}
          <div className="p-4 border-b space-y-2">
            <Input
              placeholder="File name"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFile()}
              size="sm"
            />
            <Select
              value={newFileLanguage}
              onChange={(e) => setNewFileLanguage(e.target.value as Language)}
              className="text-sm"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </Select>
          </div>

          {/* File List */}
          <div className="p-2 space-y-1">
            {files.map((file) => (
              <div
                key={file.id}
                className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-muted ${
                  file.id === activeFileId ? 'bg-primary/10' : ''
                }`}
                onClick={() => setActiveFile(file.id)}
              >
                <FileText className="h-4 w-4 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  {editingName === file.id ? (
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => {
                        if (editName.trim()) {
                          renameFile(file.id, editName);
                        }
                        setEditingName(null);
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          if (editName.trim()) {
                            renameFile(file.id, editName);
                          }
                          setEditingName(null);
                        }
                      }}
                      autoFocus
                      className="h-6 text-xs"
                    />
                  ) : (
                    <p
                      className="text-sm truncate"
                      onDoubleClick={() => {
                        setEditingName(file.id);
                        setEditName(file.name);
                      }}
                    >
                      {file.name}
                    </p>
                  )}
                </div>
                <Badge variant="outline" className="text-xs">
                  {file.language}
                </Badge>
                {!file.isSaved && (
                  <span className="text-xs text-muted-foreground">●</span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFile(file.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col">
          {activeFile ? (
            <>
              {/* File Header */}
              <div className="border-b bg-muted/50 p-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{activeFile.name}</span>
                  <Badge variant="outline">{activeFile.language}</Badge>
                  {!activeFile.isSaved && (
                    <Badge variant="outline" className="text-orange-500">
                      Unsaved
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => duplicateFile(activeFile.id)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Select
                    value={activeFile.language}
                    onChange={(e) => changeLanguage(activeFile.id, e.target.value as Language)}
                    className="text-sm"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Code Editor */}
              <div className="flex-1 overflow-auto">
                <textarea
                  ref={textareaRef}
                  value={activeFile.content}
                  onChange={(e) => handleFileContentChange(e.target.value)}
                  className="w-full h-full p-4 font-mono text-sm bg-background border-0 outline-none resize-none"
                  style={{
                    fontSize: `${fontSize}px`,
                    whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
                    tabSize: 2,
                  }}
                  spellCheck={false}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Code className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No file selected. Create a new file to get started.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Editor Settings</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowSettings(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Theme</label>
                <Select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as any)}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="monokai">Monokai</option>
                  <option value="github">GitHub</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Font Size: {fontSize}px
                </label>
                <input
                  type="range"
                  min="10"
                  max="24"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={wordWrap}
                    onChange={(e) => setWordWrap(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Word Wrap</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={minimap}
                    onChange={(e) => setMinimap(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Minimap</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={lineNumbers}
                    onChange={(e) => setLineNumbers(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Line Numbers</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={autoSave}
                    onChange={(e) => setAutoSave(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Auto Save</span>
                </label>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}


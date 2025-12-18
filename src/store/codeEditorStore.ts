import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'csharp'
  | 'php'
  | 'ruby'
  | 'go'
  | 'rust'
  | 'html'
  | 'css'
  | 'json'
  | 'markdown'
  | 'sql'
  | 'xml'
  | 'yaml';

export interface CodeFile {
  id: string;
  name: string;
  language: Language;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  isSaved: boolean;
}

export interface CodeEditorState {
  files: CodeFile[];
  activeFileId: string | null;
  theme: 'light' | 'dark' | 'monokai' | 'github';
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: boolean;
  autoSave: boolean;
  
  // Actions
  createFile: (name: string, language: Language) => void;
  updateFile: (id: string, content: string) => void;
  deleteFile: (id: string) => void;
  setActiveFile: (id: string | null) => void;
  renameFile: (id: string, newName: string) => void;
  changeLanguage: (id: string, language: Language) => void;
  
  // Settings
  setTheme: (theme: CodeEditorState['theme']) => void;
  setFontSize: (size: number) => void;
  setWordWrap: (wrap: boolean) => void;
  setMinimap: (show: boolean) => void;
  setLineNumbers: (show: boolean) => void;
  setAutoSave: (enabled: boolean) => void;
  
  // Utilities
  getActiveFile: () => CodeFile | undefined;
  saveFile: (id: string) => void;
  saveAllFiles: () => void;
  duplicateFile: (id: string) => void;
  exportFile: (id: string, format: 'text' | 'json') => string;
  importFile: (name: string, language: Language, content: string) => void;
}

export const useCodeEditorStore = create<CodeEditorState>()(
  persist(
    (set, get) => ({
      files: [],
      activeFileId: null,
      theme: 'dark',
      fontSize: 14,
      wordWrap: true,
      minimap: true,
      lineNumbers: true,
      autoSave: true,

      createFile: (name, language) => {
        const newFile: CodeFile = {
          id: `file-${Date.now()}`,
          name,
          language,
          content: getDefaultContent(language),
          createdAt: new Date(),
          updatedAt: new Date(),
          isSaved: false,
        };
        
        set((state) => ({
          files: [...state.files, newFile],
          activeFileId: newFile.id,
        }));
      },

      updateFile: (id, content) => {
        set((state) => ({
          files: state.files.map((file) =>
            file.id === id
              ? { ...file, content, updatedAt: new Date(), isSaved: false }
              : file
          ),
        }));
        
        // Auto save if enabled
        if (get().autoSave) {
          setTimeout(() => get().saveFile(id), 1000);
        }
      },

      deleteFile: (id) => {
        set((state) => ({
          files: state.files.filter((file) => file.id !== id),
          activeFileId: state.activeFileId === id ? null : state.activeFileId,
        }));
      },

      setActiveFile: (id) => {
        set({ activeFileId: id });
      },

      renameFile: (id, newName) => {
        set((state) => ({
          files: state.files.map((file) =>
            file.id === id ? { ...file, name: newName, updatedAt: new Date() } : file
          ),
        }));
      },

      changeLanguage: (id, language) => {
        set((state) => ({
          files: state.files.map((file) =>
            file.id === id ? { ...file, language, updatedAt: new Date() } : file
          ),
        }));
      },

      setTheme: (theme) => {
        set({ theme });
      },

      setFontSize: (size) => {
        set({ fontSize: size });
      },

      setWordWrap: (wrap) => {
        set({ wordWrap: wrap });
      },

      setMinimap: (show) => {
        set({ minimap: show });
      },

      setLineNumbers: (show) => {
        set({ lineNumbers: show });
      },

      setAutoSave: (enabled) => {
        set({ autoSave: enabled });
      },

      getActiveFile: () => {
        const { files, activeFileId } = get();
        return files.find((file) => file.id === activeFileId);
      },

      saveFile: (id) => {
        set((state) => ({
          files: state.files.map((file) =>
            file.id === id ? { ...file, isSaved: true, updatedAt: new Date() } : file
          ),
        }));
      },

      saveAllFiles: () => {
        set((state) => ({
          files: state.files.map((file) => ({
            ...file,
            isSaved: true,
            updatedAt: new Date(),
          })),
        }));
      },

      duplicateFile: (id) => {
        const file = get().files.find((f) => f.id === id);
        if (!file) return;

        const newFile: CodeFile = {
          ...file,
          id: `file-${Date.now()}`,
          name: `${file.name} (copy)`,
          createdAt: new Date(),
          updatedAt: new Date(),
          isSaved: false,
        };

        set((state) => ({
          files: [...state.files, newFile],
          activeFileId: newFile.id,
        }));
      },

      exportFile: (id, format) => {
        const file = get().files.find((f) => f.id === id);
        if (!file) return '';

        if (format === 'json') {
          return JSON.stringify(file, null, 2);
        }
        return file.content;
      },

      importFile: (name, language, content) => {
        const newFile: CodeFile = {
          id: `file-${Date.now()}`,
          name,
          language,
          content,
          createdAt: new Date(),
          updatedAt: new Date(),
          isSaved: false,
        };

        set((state) => ({
          files: [...state.files, newFile],
          activeFileId: newFile.id,
        }));
      },
    }),
    {
      name: 'code-editor-storage',
    }
  )
);

function getDefaultContent(language: Language): string {
  const defaults: Record<Language, string> = {
    javascript: `// Welcome to Code Editor
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));`,
    typescript: `// TypeScript Example
interface User {
  name: string;
  age: number;
}

function greet(user: User): string {
  return \`Hello, \${user.name}!\`;
}

const user: User = { name: 'World', age: 25 };
console.log(greet(user));`,
    python: `# Python Example
def greet(name):
    return f"Hello, {name}!"

if __name__ == "__main__":
    print(greet("World"))`,
    java: `// Java Example
public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
    cpp: `// C++ Example
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
    csharp: `// C# Example
using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, World!");
    }
}`,
    php: `<?php
// PHP Example
function greet($name) {
    return "Hello, $name!";
}

echo greet("World");
?>`,
    ruby: `# Ruby Example
def greet(name)
  "Hello, #{name}!"
end

puts greet("World")`,
    go: `// Go Example
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}`,
    rust: `// Rust Example
fn main() {
    println!("Hello, World!");
}`,
    html: `<!DOCTYPE html>
<html>
<head>
    <title>Hello World</title>
</head>
<body>
    <h1>Hello, World!</h1>
</body>
</html>`,
    css: `/* CSS Example */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
}

h1 {
    color: #333;
}`,
    json: `{
  "name": "example",
  "version": "1.0.0",
  "description": "JSON Example"
}`,
    markdown: `# Markdown Example

This is a **markdown** file.

## Features

- Item 1
- Item 2
- Item 3`,
    sql: `-- SQL Example
SELECT * FROM users
WHERE age > 18
ORDER BY name ASC;`,
    xml: `<?xml version="1.0" encoding="UTF-8"?>
<root>
    <item>Example</item>
</root>`,
    yaml: `# YAML Example
name: example
version: 1.0.0
description: YAML Example`,
  };

  return defaults[language] || '';
}


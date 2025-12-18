'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FileCode, Download, Copy, Check, Bold, Italic, List, Heading1, Link as LinkIcon } from 'lucide-react';

export default function MarkdownEditorPage() {
  const [markdown, setMarkdown] = useState(`# Selamat Datang di Markdown Editor

Ini adalah editor markdown dengan **live preview**.

## Fitur

- **Bold text** dengan \`**text**\`
- *Italic text* dengan \`*text*\`
- [Links](https://example.com)
- Lists
- Dan banyak lagi!

### Contoh List

1. Item pertama
2. Item kedua
3. Item ketiga

### Contoh Code Block

\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`
`);
  const [copied, setCopied] = useState(false);

  const insertMarkdown = (before: string, after: string = '') => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = markdown.substring(start, end);
    const newText = markdown.substring(0, start) + before + selectedText + after + markdown.substring(end);
    
    setMarkdown(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 0);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `markdown-${Date.now()}.md`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const renderMarkdown = (text: string) => {
    // Simple markdown renderer (basic implementation)
    let html = text;
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-primary underline">$1</a>');
    
    // Code blocks
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-muted p-4 rounded"><code>$2</code></pre>');
    html = html.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 rounded">$1</code>');
    
    // Lists
    html = html.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
    html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ol class="list-decimal list-inside space-y-1">$1</ol>');
    
    // Paragraphs
    html = html.split('\n\n').map(p => {
      if (!p.trim().startsWith('<')) {
        return `<p>${p}</p>`;
      }
      return p;
    }).join('\n');
    
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    
    return html;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <FileCode className="h-8 w-8" />
            Markdown Editor
          </h1>
          <p className="text-muted-foreground">
            Editor markdown dengan live preview dan syntax highlighting
          </p>
        </div>

        <Card className="mb-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Toolbar</CardTitle>
              <div className="flex gap-2">
                <Button onClick={handleDownload} variant="outline" size="sm" className="gap-2">
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                <Button onClick={handleCopy} variant="outline" size="sm" className="gap-2">
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => insertMarkdown('# ', '')}
                className="gap-2"
              >
                <Heading1 className="h-4 w-4" />
                H1
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => insertMarkdown('**', '**')}
                className="gap-2"
              >
                <Bold className="h-4 w-4" />
                Bold
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => insertMarkdown('*', '*')}
                className="gap-2"
              >
                <Italic className="h-4 w-4" />
                Italic
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => insertMarkdown('[', '](url)')}
                className="gap-2"
              >
                <LinkIcon className="h-4 w-4" />
                Link
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => insertMarkdown('- ', '')}
                className="gap-2"
              >
                <List className="h-4 w-4" />
                List
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Editor</CardTitle>
              <CardDescription>Tulis markdown Anda di sini</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                className="font-mono min-h-[600px] resize-none"
                placeholder="Tulis markdown Anda di sini..."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>Hasil render markdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm max-w-none min-h-[600px] p-4 border rounded"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

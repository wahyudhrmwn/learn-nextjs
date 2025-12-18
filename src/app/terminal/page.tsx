'use client';

import { useState, useEffect, useRef } from 'react';
import { useTerminalStore } from '@/store/terminalStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Terminal,
  Send,
  Trash2,
  Copy,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function TerminalPage() {
  const {
    commands,
    currentInput,
    isExecuting,
    currentDirectory,
    prompt,
    executeCommand,
    setCurrentInput,
    navigateHistory,
    clearTerminal,
  } = useTerminalStore();

  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalRef.current?.scrollTo(0, terminalRef.current.scrollHeight);
  }, [commands]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim() || isExecuting) return;
    
    await executeCommand(currentInput);
    setHistoryIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const command = navigateHistory('up');
      setCurrentInput(command);
      setHistoryIndex((prev) => (prev === -1 ? 0 : prev + 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const command = navigateHistory('down');
      setCurrentInput(command);
      setHistoryIndex((prev) => Math.max(-1, prev - 1));
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Terminal className="h-8 w-8" />
              Terminal / Console
            </h1>
            <p className="text-muted-foreground mt-2">
              Web terminal dengan command execution dan history
            </p>
          </div>
          <Button onClick={clearTerminal} variant="outline">
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>

        {/* Terminal */}
        <Card>
          <CardHeader>
            <CardTitle>Terminal</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div
              ref={terminalRef}
              className="bg-black text-green-400 font-mono text-sm p-4 h-[600px] overflow-y-auto"
            >
              {/* Welcome Message */}
              {commands.length === 0 && (
                <div className="mb-4">
                  <p className="text-green-400">Welcome to Web Terminal!</p>
                  <p className="text-gray-500 mt-2">
                    Type 'help' to see available commands.
                  </p>
                </div>
              )}

              {/* Command History */}
              {commands.map((cmd) => (
                <div key={cmd.id} className="mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-blue-400">
                      {prompt} {currentDirectory}
                    </span>
                    <span className="text-white">{cmd.command}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-gray-500 hover:text-white"
                      onClick={() => copyToClipboard(cmd.command)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  {cmd.output && (
                    <div className="ml-4">
                      <pre className="whitespace-pre-wrap text-gray-300">{cmd.output}</pre>
                    </div>
                  )}
                  {cmd.exitCode !== 0 && cmd.exitCode !== undefined && (
                    <div className="ml-4 text-red-400 text-xs mt-1">
                      Exit code: {cmd.exitCode}
                    </div>
                  )}
                </div>
              ))}

              {/* Input Line */}
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <span className="text-blue-400">
                  {prompt} {currentDirectory}
                </span>
                <Input
                  ref={inputRef}
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 bg-transparent border-none text-white focus:ring-0 focus-visible:ring-0 p-0 h-auto"
                  placeholder="Enter command..."
                  disabled={isExecuting}
                  autoFocus
                />
                {isExecuting && (
                  <span className="text-yellow-400 animate-pulse">●</span>
                )}
              </form>
            </div>
          </CardContent>
        </Card>

        {/* Help Card */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2">Navigation</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>↑/↓ - Navigate command history</li>
                  <li>Tab - Auto-complete (coming soon)</li>
                  <li>Ctrl+C - Cancel command</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Common Commands</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li><code className="bg-muted px-1 rounded">help</code> - Show help</li>
                  <li><code className="bg-muted px-1 rounded">clear</code> - Clear terminal</li>
                  <li><code className="bg-muted px-1 rounded">ls</code> - List files</li>
                  <li><code className="bg-muted px-1 rounded">pwd</code> - Print directory</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


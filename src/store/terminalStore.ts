import { create } from 'zustand';

export interface TerminalCommand {
  id: string;
  command: string;
  output: string;
  timestamp: Date;
  exitCode: number;
}

export interface TerminalState {
  commands: TerminalCommand[];
  currentInput: string;
  commandHistory: string[];
  historyIndex: number;
  isExecuting: boolean;
  currentDirectory: string;
  prompt: string;
  
  // Actions
  executeCommand: (command: string) => Promise<void>;
  setCurrentInput: (input: string) => void;
  addToHistory: (command: string) => void;
  navigateHistory: (direction: 'up' | 'down') => string;
  clearTerminal: () => void;
  
  // Utilities
  parseCommand: (command: string) => { cmd: string; args: string[] };
  getCommandOutput: (cmd: string, args: string[]) => Promise<string>;
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  commands: [],
  currentInput: '',
  commandHistory: [],
  historyIndex: -1,
  isExecuting: false,
  currentDirectory: '/home/user',
  prompt: '$',

  executeCommand: async (command) => {
    if (!command.trim()) return;

    const trimmedCommand = command.trim();
    get().addToHistory(trimmedCommand);
    
    set({ isExecuting: true, currentInput: '' });

    const { cmd, args } = get().parseCommand(trimmedCommand);
    const output = await get().getCommandOutput(cmd, args);
    const exitCode = cmd === 'exit' ? 1 : 0;

    const newCommand: TerminalCommand = {
      id: `cmd-${Date.now()}`,
      command: trimmedCommand,
      output,
      timestamp: new Date(),
      exitCode,
    };

    set((state) => ({
      commands: [...state.commands, newCommand],
      historyIndex: -1,
      isExecuting: false,
    }));
  },

  setCurrentInput: (input) => {
    set({ currentInput: input });
  },

  addToHistory: (command) => {
    set((state) => {
      const newHistory = [command, ...state.commandHistory.filter((c) => c !== command)].slice(0, 100);
      return { commandHistory: newHistory };
    });
  },

  navigateHistory: (direction) => {
    const { commandHistory, historyIndex } = get();
    if (commandHistory.length === 0) return '';

    let newIndex = historyIndex;
    if (direction === 'up') {
      newIndex = historyIndex === -1 ? 0 : Math.min(historyIndex + 1, commandHistory.length - 1);
    } else {
      newIndex = historyIndex === -1 ? -1 : Math.max(historyIndex - 1, -1);
    }

    set({ historyIndex: newIndex });
    return newIndex >= 0 ? commandHistory[newIndex] : '';
  },

  clearTerminal: () => {
    set({ commands: [], currentInput: '' });
  },

  parseCommand: (command) => {
    const parts = command.split(/\s+/);
    return {
      cmd: parts[0] || '',
      args: parts.slice(1),
    };
  },

  getCommandOutput: async (cmd, args) => {
    // Simulate command execution
    await new Promise((resolve) => setTimeout(resolve, 100));

    switch (cmd) {
      case 'help':
        return `Available commands:
  help          - Show this help message
  clear         - Clear terminal
  echo <text>   - Echo text
  date          - Show current date and time
  pwd           - Print working directory
  ls [dir]      - List directory contents
  cd <dir>      - Change directory
  whoami        - Show current user
  history       - Show command history
  calc <expr>   - Calculate expression
  cat <file>    - Display file contents
  mkdir <dir>   - Create directory
  touch <file>  - Create file
  exit          - Exit terminal`;

      case 'clear':
        get().clearTerminal();
        return '';

      case 'echo':
        return args.join(' ');

      case 'date':
        return new Date().toLocaleString();

      case 'pwd':
        return get().currentDirectory;

      case 'ls':
        const dir = args[0] || get().currentDirectory;
        return `file1.txt\nfile2.txt\nfolder1\nfolder2`;

      case 'cd':
        if (args[0]) {
          set({ currentDirectory: args[0] });
          return `Changed directory to ${args[0]}`;
        }
        return 'Usage: cd <directory>';

      case 'whoami':
        return 'user';

      case 'history':
        return get().commandHistory.slice(0, 20).join('\n');

      case 'calc':
        try {
          const expr = args.join(' ');
          // Safe evaluation (in production, use a proper math parser)
          const result = Function(`"use strict"; return (${expr})`)();
          return String(result);
        } catch {
          return 'Error: Invalid expression';
        }

      case 'cat':
        if (args[0]) {
          return `Contents of ${args[0]}\nThis is a simulated file content.`;
        }
        return 'Usage: cat <filename>';

      case 'mkdir':
        if (args[0]) {
          return `Directory ${args[0]} created`;
        }
        return 'Usage: mkdir <directory>';

      case 'touch':
        if (args[0]) {
          return `File ${args[0]} created`;
        }
        return 'Usage: touch <filename>';

      case 'exit':
        return 'Exiting terminal...';

      default:
        return `Command not found: ${cmd}. Type 'help' for available commands.`;
    }
  },
}));


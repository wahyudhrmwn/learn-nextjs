'use client';

import * as React from 'react';
import { WorkflowNode as NodeType, NodeStatus } from '@/store/workflowStore';
import { 
  Play, 
  Mail, 
  GitBranch, 
  Clock, 
  Webhook, 
  Bell, 
  RefreshCw, 
  Globe, 
  Repeat, 
  Merge,
  CheckCircle2,
  XCircle,
  Loader2,
  Circle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkflowNodeProps {
  node: NodeType;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onConnectStart?: (nodeId: string, handle: 'input' | 'output') => void;
  onConnectEnd?: (nodeId: string, handle: 'input' | 'output') => void;
  onDragStart?: (nodeId: string, e: React.MouseEvent) => void;
  onDrag?: (nodeId: string, e: MouseEvent) => void;
  onDragEnd?: (nodeId: string) => void;
}

const NODE_ICONS: Record<string, any> = {
  trigger: Play,
  action: RefreshCw,
  condition: GitBranch,
  delay: Clock,
  webhook: Webhook,
  email: Mail,
  notification: Bell,
  'data-transform': RefreshCw,
  'api-call': Globe,
  loop: Repeat,
  merge: Merge,
};

const NODE_COLORS: Record<string, string> = {
  trigger: 'bg-blue-500',
  action: 'bg-green-500',
  condition: 'bg-yellow-500',
  delay: 'bg-purple-500',
  webhook: 'bg-orange-500',
  email: 'bg-indigo-500',
  notification: 'bg-pink-500',
  'data-transform': 'bg-cyan-500',
  'api-call': 'bg-teal-500',
  loop: 'bg-rose-500',
  merge: 'bg-violet-500',
};

const STATUS_ICONS: Record<NodeStatus, any> = {
  idle: Circle,
  running: Loader2,
  success: CheckCircle2,
  error: XCircle,
  skipped: Circle,
};

export default function WorkflowNode({ 
  node, 
  selected, 
  onSelect, 
  onDelete,
  onDragStart,
  onDrag,
  onDragEnd,
  onConnectStart,
  onConnectEnd,
}: WorkflowNodeProps) {
  const Icon = NODE_ICONS[node.type] || RefreshCw;
  const colorClass = NODE_COLORS[node.type] || 'bg-gray-500';
  const StatusIcon = node.data.status ? STATUS_ICONS[node.data.status] : null;
  const nodeRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const dragStartPos = React.useRef({ x: 0, y: 0 });

  // Handle drag with global listeners
  React.useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (onDrag) {
        onDrag(node.id, e);
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        if (onDragEnd) {
          onDragEnd(node.id);
        }
      }
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, node.id, onDrag, onDragEnd]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Don't start drag if clicking on connection handles
    const target = e.target as HTMLElement;
    if (target.closest('.connection-handle')) {
      return;
    }
    
    e.stopPropagation();
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    if (onDragStart) {
      onDragStart(node.id, e);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    // Only select if not dragging
    if (!isDragging) {
      e.stopPropagation();
      onSelect();
    }
  };

  return (
    <div
      ref={nodeRef}
      data-node-id={node.id}
      className={cn(
        'workflow-node relative bg-card border-2 rounded-lg shadow-lg cursor-move min-w-[200px] max-w-[250px]',
        selected ? 'border-primary ring-2 ring-primary/20' : 'border-border',
        isDragging ? 'opacity-90 z-50 shadow-2xl' : 'hover:shadow-xl',
        'transition-shadow select-none'
      )}
      style={{
        position: 'absolute',
        left: node.position.x,
        top: node.position.y,
        transform: 'translate(-50%, -50%)',
      }}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDelete();
      }}
    >
      {/* Node Header */}
      <div className={cn('flex items-center gap-2 px-4 py-2 rounded-t-lg text-white', colorClass)}>
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="text-sm font-semibold flex-1 truncate">{node.data.label}</span>
        {StatusIcon && (
          <StatusIcon
            className={cn(
              'h-4 w-4 flex-shrink-0',
              node.data.status === 'running' && 'animate-spin',
              node.data.status === 'success' && 'text-green-200',
              node.data.status === 'error' && 'text-red-200'
            )}
          />
        )}
      </div>

      {/* Node Body */}
      <div className="px-4 py-3 bg-card rounded-b-lg">
        <div className="text-xs text-muted-foreground mb-1 capitalize">
          {node.type.replace('-', ' ')}
        </div>
        {node.data.message && (
          <div className="text-xs text-muted-foreground mt-1 truncate" title={node.data.message}>
            {node.data.message}
          </div>
        )}
      </div>

      {/* Connection Handles */}
      <div
        className="connection-handle connection-output absolute -right-2 top-1/2 -translate-y-1/2 w-6 h-6 bg-blue-500 border-2 border-white rounded-full cursor-crosshair hover:bg-blue-600 hover:scale-125 transition-all z-30 shadow-lg"
        onMouseDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
          if (onConnectStart) {
            onConnectStart(node.id, 'output');
          }
        }}
        title="Output - Klik dan tahan, lalu drag ke input node lain"
      />
      <div
        className="connection-handle connection-input absolute -left-2 top-1/2 -translate-y-1/2 w-6 h-6 bg-green-500 border-2 border-white rounded-full cursor-crosshair hover:bg-green-600 hover:scale-125 transition-all z-30 shadow-lg"
        data-node-id={node.id}
        onMouseUp={(e) => {
          e.stopPropagation();
          e.preventDefault();
          console.log('Input handle clicked, nodeId:', node.id);
          if (onConnectEnd) {
            onConnectEnd(node.id, 'input');
          }
        }}
        title="Input - Lepas mouse di sini untuk connect"
      />
    </div>
  );
}

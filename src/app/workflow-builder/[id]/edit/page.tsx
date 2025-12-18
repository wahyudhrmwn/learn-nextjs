'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWorkflowStore, type NodeType, type WorkflowNode } from '@/store/workflowStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft, 
  Save, 
  Play, 
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import WorkflowNode from '@/components/workflow/WorkflowNode';
import { cn } from '@/lib/utils';

const NODE_TYPES: Array<{ type: NodeType; label: string; icon: string }> = [
  { type: 'trigger', label: 'Trigger', icon: '▶' },
  { type: 'action', label: 'Action', icon: '⚡' },
  { type: 'condition', label: 'Condition', icon: '❓' },
  { type: 'delay', label: 'Delay', icon: '⏱' },
  { type: 'webhook', label: 'Webhook', icon: '🔗' },
  { type: 'email', label: 'Email', icon: '📧' },
  { type: 'notification', label: 'Notification', icon: '🔔' },
  { type: 'data-transform', label: 'Transform', icon: '🔄' },
  { type: 'api-call', label: 'API Call', icon: '🌐' },
  { type: 'loop', label: 'Loop', icon: '🔁' },
  { type: 'merge', label: 'Merge', icon: '🔀' },
];

export default function EditWorkflowPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;
  
  const {
    getWorkflowById,
    updateWorkflow,
    addNode,
    deleteNode,
    moveNode,
    addEdge,
    deleteEdge,
    setSelectedNodeId,
    selectedNodeId,
    canvasPosition,
    canvasZoom,
    setCanvasPosition,
    setCanvasZoom,
    resetCanvas,
    executeWorkflow,
    isExecuting,
    updateNode,
  } = useWorkflowStore();

  // Subscribe to workflow updates for real-time updates
  const activeWorkflow = useWorkflowStore((state) => 
    state.workflows.find((w) => w.id === workflowId)
  );
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [canvasDragStart, setCanvasDragStart] = useState({ x: 0, y: 0 });
  const [isDraggingNode, setIsDraggingNode] = useState<string | null>(null);
  const [nodeDragOffset, setNodeDragOffset] = useState({ x: 0, y: 0 });
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStart, setConnectionStart] = useState<{ nodeId: string; handle: 'input' | 'output' } | null>(null);
  const [connectionMousePos, setConnectionMousePos] = useState<{ x: number; y: number } | null>(null);
  const [activeEdge, setActiveEdge] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkflow) {
      router.push('/workflow-builder');
    }
  }, [activeWorkflow, router]);

  // Debug: Log edges changes
  useEffect(() => {
    if (activeWorkflow) {
      console.log('📊 Workflow edges updated:', activeWorkflow.edges);
      console.log('📊 Total edges:', activeWorkflow.edges.length);
      console.log('📊 Nodes:', activeWorkflow.nodes.map(n => ({ id: n.id, label: n.data.label })));
    }
  }, [activeWorkflow?.edges, activeWorkflow?.nodes]);

  // Global mouse handlers for connection - hanya untuk update temporary line
  useEffect(() => {
    if (!isConnecting) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (connectionStart && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        setConnectionMousePos({
          x: (e.clientX - rect.left - canvasPosition.x) / canvasZoom,
          y: (e.clientY - rect.top - canvasPosition.y) / canvasZoom,
        });
      }
    };

    const handleGlobalMouseUp = (e: MouseEvent) => {
      // Jika mouse up di canvas (bukan di input handle), cancel connection
      const target = e.target as HTMLElement;
      const inputHandle = target.closest('.connection-input');
      
      if (!inputHandle) {
        // Cancel connection jika tidak di input handle
        console.log('Connection cancelled - mouse up not on input handle');
        setIsConnecting(false);
        setConnectionStart(null);
        setConnectionMousePos(null);
      }
      // Jika di input handle, biarkan onMouseUp di handle yang handle
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isConnecting, connectionStart, canvasPosition, canvasZoom]);

  if (!activeWorkflow) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <p>Workflow tidak ditemukan</p>
      </div>
    );
  }

  const handleAddNode = (nodeType: NodeType) => {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const newNode: Omit<WorkflowNode, 'id'> = {
      type: nodeType,
      position: {
        x: (centerX - canvasPosition.x) / canvasZoom,
        y: (centerY - canvasPosition.y) / canvasZoom,
      },
      data: {
        label: `${NODE_TYPES.find(t => t.type === nodeType)?.label || nodeType}`,
        type: nodeType,
        config: {},
      },
    };

    addNode(workflowId, newNode);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // Jangan start drag jika klik pada node atau connection handle
    if (target.closest('.workflow-node') || target.closest('.connection-handle')) {
      return;
    }
    
    // Jangan start drag jika klik pada SVG atau elemen SVG (edges)
    if (target.tagName === 'svg' || target.tagName === 'path' || target.tagName === 'g' || 
        target.tagName === 'text' || target.tagName === 'rect' || target.closest('svg')) {
      return;
    }
    
    // Start canvas drag - default behavior untuk semua klik di canvas
    setIsDraggingCanvas(true);
    setCanvasDragStart({
      x: e.clientX - canvasPosition.x,
      y: e.clientY - canvasPosition.y,
    });
    setSelectedNodeId(null);
  };

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDraggingCanvas && !isDraggingNode && !isConnecting) {
      setCanvasPosition({
        x: e.clientX - canvasDragStart.x,
        y: e.clientY - canvasDragStart.y,
      });
    }
  }, [isDraggingCanvas, isDraggingNode, isConnecting, canvasDragStart, setCanvasPosition]);

  const handleCanvasMouseUp = () => {
    setIsDraggingCanvas(false);
  };

  const handleNodeDragStart = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingNode(nodeId);
    const node = activeWorkflow.nodes.find((n) => n.id === nodeId);
    if (node && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      // Get mouse position in canvas coordinates
      const mouseCanvasX = (e.clientX - rect.left - canvasPosition.x) / canvasZoom;
      const mouseCanvasY = (e.clientY - rect.top - canvasPosition.y) / canvasZoom;
      // Calculate offset: where mouse was clicked relative to node center (in canvas coordinates)
      // Node position is the center due to translate(-50%, -50%)
      const offsetX = mouseCanvasX - node.position.x;
      const offsetY = mouseCanvasY - node.position.y;
      setNodeDragOffset({ x: offsetX, y: offsetY });
    }
  };

  const handleNodeDrag = useCallback((nodeId: string, e: MouseEvent) => {
    if (!isDraggingNode || nodeId !== isDraggingNode || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    // Get current mouse position in canvas coordinates
    const mouseCanvasX = (e.clientX - rect.left - canvasPosition.x) / canvasZoom;
    const mouseCanvasY = (e.clientY - rect.top - canvasPosition.y) / canvasZoom;
    // New node center position = mouse position minus the offset
    const newX = mouseCanvasX - nodeDragOffset.x;
    const newY = mouseCanvasY - nodeDragOffset.y;
    
    moveNode(workflowId, nodeId, { x: newX, y: newY });
  }, [isDraggingNode, canvasPosition, canvasZoom, nodeDragOffset, workflowId, moveNode]);

  const handleNodeDragEnd = (nodeId: string) => {
    setIsDraggingNode(null);
    setNodeDragOffset({ x: 0, y: 0 });
  };

  const handleConnectStart = (nodeId: string, handle: 'input' | 'output') => {
    console.log('Connect start:', nodeId, handle);
    if (handle === 'output') {
      setIsConnecting(true);
      setConnectionStart({ nodeId, handle });
      console.log('Connection started from node:', nodeId);
    }
  };

  const handleConnectEnd = (nodeId: string, handle: 'input' | 'output') => {
    console.log('Connect end called:', { nodeId, handle, isConnecting, connectionStart });
    
    if (!isConnecting || !connectionStart) {
      console.log('Not connecting or no connection start');
      return;
    }
    
    if (connectionStart.handle === 'output' && handle === 'input') {
      if (connectionStart.nodeId !== nodeId) {
        const existingEdge = activeWorkflow.edges.find(
          (e) => e.source === connectionStart.nodeId && e.target === nodeId
        );
        
        if (!existingEdge) {
          addEdge(workflowId, {
            source: connectionStart.nodeId,
            target: nodeId,
          });
          console.log('✅ Connection created:', connectionStart.nodeId, '->', nodeId);
          console.log('Current edges before:', activeWorkflow.edges);
        } else {
          console.log('⚠️ Edge already exists');
        }
      } else {
        console.log('⚠️ Cannot connect node to itself');
      }
    }
    
    setIsConnecting(false);
    setConnectionStart(null);
    setConnectionMousePos(null);
  };

  const handleZoom = (delta: number) => {
    const newZoom = Math.max(0.3, Math.min(2, canvasZoom + delta));
    setCanvasZoom(newZoom);
  };

  // Calculate edge path with curve
  const getEdgePath = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dr = Math.sqrt(dx * dx + dy * dy);
    const curvature = Math.min(dr * 0.5, 100);
    
    return `M ${x1} ${y1} C ${x1 + curvature} ${y1}, ${x2 - curvature} ${y2}, ${x2} ${y2}`;
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card p-4 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/workflow-builder">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">{activeWorkflow.name}</h1>
              {activeWorkflow.description && (
                <p className="text-sm text-muted-foreground">{activeWorkflow.description}</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={async () => {
                if (activeWorkflow.nodes.length === 0) {
                  alert('Workflow tidak memiliki nodes. Tambahkan node terlebih dahulu.');
                  return;
                }
                if (activeWorkflow.edges.length === 0 && activeWorkflow.nodes.length > 1) {
                  alert('Workflow tidak memiliki connections. Connect nodes terlebih dahulu.');
                  return;
                }
                // Reset all node statuses
                activeWorkflow.nodes.forEach((node) => {
                  updateNode(workflowId, node.id, {
                    data: { ...node.data, status: 'idle' as const, message: undefined },
                  });
                });
                setActiveEdge(null);
                await executeWorkflow(workflowId);
                setActiveEdge(null);
              }}
              disabled={isExecuting}
            >
              <Play className="h-4 w-4 mr-2" />
              {isExecuting ? 'Running...' : 'Run Workflow'}
            </Button>
            <Button
              onClick={() => {
                updateWorkflow(workflowId, {
                  settings: { ...activeWorkflow.settings, enabled: !activeWorkflow.settings.enabled },
                });
              }}
            >
              {activeWorkflow.settings.enabled ? 'Disable' : 'Enable'}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Node Types */}
        <div className="w-64 border-r bg-card p-4 overflow-y-auto">
          <h3 className="font-semibold mb-4">Node Types</h3>
          <div className="space-y-2">
            {NODE_TYPES.map((nodeType) => (
              <button
                key={nodeType.type}
                onClick={() => handleAddNode(nodeType.type)}
                className="w-full flex items-center gap-2 p-3 rounded-lg border hover:bg-accent transition-colors text-left"
              >
                <span className="text-lg">{nodeType.icon}</span>
                <span className="text-sm">{nodeType.label}</span>
              </button>
            ))}
          </div>

          {/* Canvas Controls */}
          <div className="mt-6 pt-6 border-t">
            <h3 className="font-semibold mb-4">Canvas Controls</h3>
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => handleZoom(0.1)}
              >
                <ZoomIn className="h-4 w-4 mr-2" />
                Zoom In
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => handleZoom(-0.1)}
              >
                <ZoomOut className="h-4 w-4 mr-2" />
                Zoom Out
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={resetCanvas}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset View
              </Button>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 pt-6 border-t">
            <h3 className="font-semibold mb-2 text-sm">Cara Menggunakan</h3>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Klik node type untuk menambah</p>
              <p>• Drag node untuk memindahkan</p>
              <p>• Klik handle kanan (output) dan drag ke handle kiri (input) untuk connect</p>
              <p>• Klik node untuk edit</p>
              <p>• Double click node untuk delete</p>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 relative overflow-hidden">
          <div
            ref={canvasRef}
            className="workflow-canvas w-full h-full bg-muted/20 relative cursor-grab active:cursor-grabbing"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            style={{
              backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)',
              backgroundSize: `${20 * canvasZoom}px ${20 * canvasZoom}px`,
            }}
          >
            <div
              className="workflow-nodes-container relative"
              style={{
                transform: `translate(${canvasPosition.x}px, ${canvasPosition.y}px) scale(${canvasZoom})`,
                transformOrigin: '0 0',
                width: '100%',
                height: '100%',
              }}
            >
              {/* Render Edges - MUST be rendered before nodes */}
              <svg
                className="absolute inset-0 pointer-events-none"
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  overflow: 'visible',
                  zIndex: 1,
                  position: 'absolute',
                  top: 0,
                  left: 0,
                }}
              >
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="12"
                    markerHeight="12"
                    refX="10"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon points="0 0, 12 3, 0 6" fill="#3b82f6" stroke="#3b82f6" />
                  </marker>
                  <marker
                    id="arrowhead-active"
                    markerWidth="12"
                    markerHeight="12"
                    refX="10"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <polygon points="0 0, 12 3, 0 6" fill="#10b981" stroke="#10b981" />
                  </marker>
                </defs>
                {activeWorkflow.edges && activeWorkflow.edges.length > 0 ? (
                  activeWorkflow.edges.map((edge) => {
                    const sourceNode = activeWorkflow.nodes.find((n) => n.id === edge.source);
                    const targetNode = activeWorkflow.nodes.find((n) => n.id === edge.target);
                    
                    if (!sourceNode || !targetNode) {
                      console.warn('Edge references missing node:', edge, 'Source:', sourceNode, 'Target:', targetNode);
                      return null;
                    }

                    const x1 = sourceNode.position.x;
                    const y1 = sourceNode.position.y;
                    const x2 = targetNode.position.x;
                    const y2 = targetNode.position.y;
                    
                    console.log('Rendering edge:', edge.id, 'from', sourceNode.data.label, 'to', targetNode.data.label, 'at', { x1, y1, x2, y2 });

                    const isActive = activeEdge === edge.id;
                    const sourceRunning = sourceNode.data.status === 'running';
                    const targetRunning = targetNode.data.status === 'running';
                    const isExecuting = sourceRunning || targetRunning;

                    return (
                      <g key={edge.id}>
                        {/* Background line untuk kontras (putih) - di belakang */}
                        <path
                          d={getEdgePath(x1, y1, x2, y2)}
                          stroke="white"
                          strokeWidth={isActive || isExecuting ? '8' : '7'}
                          fill="none"
                          strokeLinecap="round"
                          style={{
                            opacity: 0.9,
                            pointerEvents: 'none',
                          }}
                        />
                        {/* Main connection line - lebih tebal dan jelas */}
                        <path
                          d={getEdgePath(x1, y1, x2, y2)}
                          stroke={isActive || isExecuting ? '#10b981' : '#2563eb'}
                          strokeWidth={isActive || isExecuting ? '5' : '4'}
                          fill="none"
                          markerEnd={isActive || isExecuting ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
                          className={cn(
                            'transition-all',
                            isActive || isExecuting ? 'animate-pulse' : ''
                          )}
                          style={{
                            filter: isActive || isExecuting 
                              ? 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.8))' 
                              : 'drop-shadow(0 3px 6px rgba(37, 99, 235, 0.5))',
                            opacity: 1,
                          }}
                        />
                        {/* Background untuk label agar lebih readable */}
                        <rect
                          x={(x1 + x2) / 2 - 50}
                          y={(y1 + y2) / 2 - 20}
                          width="100"
                          height="18"
                          fill="white"
                          fillOpacity="0.95"
                          rx="6"
                          stroke="#e5e7eb"
                          strokeWidth="1"
                        />
                        {/* Edge label showing connection */}
                        <text
                          x={(x1 + x2) / 2}
                          y={(y1 + y2) / 2 - 7}
                          textAnchor="middle"
                          className="text-xs pointer-events-none"
                          style={{ 
                            fontSize: '11px',
                            fontWeight: '600',
                            fill: '#1f2937',
                          }}
                        >
                          {sourceNode.data.label} → {targetNode.data.label}
                        </text>
                      </g>
                    );
                  })
                ) : (
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    className="text-sm fill-muted-foreground pointer-events-none opacity-50"
                  >
                    Tidak ada koneksi. Klik handle biru dan drag ke handle hijau untuk membuat koneksi.
                  </text>
                )}
                
                {/* Temporary connection line while dragging */}
                {isConnecting && connectionStart && connectionMousePos && (() => {
                  const sourceNode = activeWorkflow.nodes.find((n) => n.id === connectionStart.nodeId);
                  if (!sourceNode) return null;
                  
                  const x1 = sourceNode.position.x;
                  const y1 = sourceNode.position.y;
                  const x2 = connectionMousePos.x;
                  const y2 = connectionMousePos.y;

                  return (
                    <path
                      d={getEdgePath(x1, y1, x2, y2)}
                      stroke="#3b82f6"
                      strokeWidth="2"
                      strokeDasharray="5,5"
                      fill="none"
                      markerEnd="url(#arrowhead)"
                      opacity="0.6"
                    />
                  );
                })()}
              </svg>

              {/* Render Nodes - MUST be rendered after edges */}
              <div className="relative" style={{ zIndex: 10 }}>
                {activeWorkflow.nodes.map((node) => (
                  <WorkflowNode
                    key={node.id}
                    node={node}
                    selected={selectedNodeId === node.id}
                    onSelect={() => setSelectedNodeId(node.id)}
                    onDelete={() => {
                      if (confirm('Hapus node ini?')) {
                        deleteNode(workflowId, node.id);
                      }
                    }}
                    onConnectStart={handleConnectStart}
                    onConnectEnd={handleConnectEnd}
                    onDragStart={handleNodeDragStart}
                    onDrag={handleNodeDrag}
                    onDragEnd={handleNodeDragEnd}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Node Editor */}
        {selectedNodeId && (
          <NodeEditor
            workflowId={workflowId}
            nodeId={selectedNodeId}
            onClose={() => setSelectedNodeId(null)}
          />
        )}
      </div>
    </div>
  );
}

// Node Editor Component
function NodeEditor({
  workflowId,
  nodeId,
  onClose,
}: {
  workflowId: string;
  nodeId: string;
  onClose: () => void;
}) {
  const { getNodeById, updateNode } = useWorkflowStore();
  const node = getNodeById(workflowId, nodeId);

  if (!node) return null;

  const [label, setLabel] = useState(node.data.label);
  const [config, setConfig] = useState(JSON.stringify(node.data.config, null, 2));

  const handleSave = () => {
    try {
      const parsedConfig = JSON.parse(config);
      updateNode(workflowId, nodeId, {
        data: {
          ...node.data,
          label,
          config: parsedConfig,
        },
      });
      onClose();
    } catch (error) {
      alert('Invalid JSON configuration');
    }
  };

  return (
    <div className="w-80 border-l bg-card p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Edit Node</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          ×
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Label *</label>
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Type</label>
          <div className="text-sm text-muted-foreground p-2 bg-muted rounded">
            {node.type}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Configuration (JSON)</label>
          <textarea
            value={config}
            onChange={(e) => setConfig(e.target.value)}
            rows={10}
            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm font-mono"
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Batal
          </Button>
          <Button onClick={handleSave} className="flex-1">
            <Save className="h-4 w-4 mr-2" />
            Simpan
          </Button>
        </div>
      </div>
    </div>
  );
}

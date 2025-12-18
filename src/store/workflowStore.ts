import { create } from 'zustand';

// Node Types
export type NodeType = 
  | 'trigger'
  | 'action'
  | 'condition'
  | 'delay'
  | 'webhook'
  | 'email'
  | 'notification'
  | 'data-transform'
  | 'api-call'
  | 'loop'
  | 'merge';

// Node Status
export type NodeStatus = 'idle' | 'running' | 'success' | 'error' | 'skipped';

// Position
export interface Position {
  x: number;
  y: number;
}

// Node Data
export interface NodeData {
  label: string;
  type: NodeType;
  config: Record<string, any>;
  status?: NodeStatus;
  message?: string;
}

// Workflow Node
export interface WorkflowNode {
  id: string;
  type: NodeType;
  position: Position;
  data: NodeData;
}

// Connection/Edge
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  condition?: string; // Untuk conditional branches
}

// Workflow Execution
export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: Date;
  completedAt?: Date;
  nodeExecutions: Record<string, {
    status: NodeStatus;
    message?: string;
    executedAt: Date;
    duration?: number;
  }>;
  input?: Record<string, any>;
  output?: Record<string, any>;
  error?: string;
}

// Workflow Definition
export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  settings: {
    enabled: boolean;
    runOnSchedule?: string; // Cron expression
    maxRetries?: number;
    timeout?: number;
  };
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastExecutedAt?: Date;
  executionCount: number;
}

// Workflow Template
export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  workflow: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'lastExecutedAt' | 'executionCount'>;
}

// Store State
interface WorkflowState {
  workflows: Workflow[];
  executions: WorkflowExecution[];
  templates: WorkflowTemplate[];
  currentWorkflowId: string | null;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  isExecuting: boolean;
  
  // Canvas state
  canvasPosition: Position;
  canvasZoom: number;
  
  // Filter & Search
  searchQuery: string;
  showEnabledOnly: boolean;
  
  // Actions untuk Workflows
  addWorkflow: (workflow: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt' | 'executionCount'>) => void;
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  deleteWorkflow: (id: string) => void;
  duplicateWorkflow: (id: string) => void;
  getWorkflowById: (id: string) => Workflow | undefined;
  setCurrentWorkflowId: (id: string | null) => void;
  
  // Actions untuk Nodes
  addNode: (workflowId: string, node: Omit<WorkflowNode, 'id'>) => void;
  updateNode: (workflowId: string, nodeId: string, updates: Partial<WorkflowNode>) => void;
  deleteNode: (workflowId: string, nodeId: string) => void;
  moveNode: (workflowId: string, nodeId: string, position: Position) => void;
  getNodeById: (workflowId: string, nodeId: string) => WorkflowNode | undefined;
  setSelectedNodeId: (nodeId: string | null) => void;
  
  // Actions untuk Edges
  addEdge: (workflowId: string, edge: Omit<WorkflowEdge, 'id'>) => void;
  updateEdge: (workflowId: string, edgeId: string, updates: Partial<WorkflowEdge>) => void;
  deleteEdge: (workflowId: string, edgeId: string) => void;
  getEdgeById: (workflowId: string, edgeId: string) => WorkflowEdge | undefined;
  setSelectedEdgeId: (edgeId: string | null) => void;
  
  // Canvas Actions
  setCanvasPosition: (position: Position) => void;
  setCanvasZoom: (zoom: number) => void;
  resetCanvas: () => void;
  
  // Execution
  executeWorkflow: (workflowId: string, input?: Record<string, any>) => Promise<void>;
  getExecutionsByWorkflowId: (workflowId: string) => WorkflowExecution[];
  getExecutionById: (executionId: string) => WorkflowExecution | undefined;
  
  // Templates
  createWorkflowFromTemplate: (templateId: string) => void;
  
  // Filter & Search
  setSearchQuery: (query: string) => void;
  setShowEnabledOnly: (show: boolean) => void;
  resetFilters: () => void;
  getFilteredWorkflows: () => Workflow[];
  
  // Generate dummy data
  generateDummyData: () => void;
}

// Helper: Generate unique ID
const generateId = () => `wf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Helper: Generate node ID
const generateNodeId = () => `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Helper: Generate edge ID
const generateEdgeId = () => `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Default Templates
const DEFAULT_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'template-1',
    name: 'Form Submission to Email',
    description: 'Kirim email otomatis ketika form disubmit',
    category: 'Automation',
    workflow: {
      name: 'Form Submission to Email',
      description: 'Kirim email otomatis ketika form disubmit',
      nodes: [
        {
          id: 'node-1',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Form Submitted',
            type: 'trigger',
            config: { formId: '' },
          },
        },
        {
          id: 'node-2',
          type: 'email',
          position: { x: 400, y: 100 },
          data: {
            label: 'Send Email',
            type: 'email',
            config: {
              to: '{{form.email}}',
              subject: 'Thank you for your submission',
              body: 'Your form has been received.',
            },
          },
        },
      ],
      edges: [
        {
          id: 'edge-1',
          source: 'node-1',
          target: 'node-2',
        },
      ],
      settings: {
        enabled: true,
      },
      createdBy: 'system',
    },
  },
  {
    id: 'template-2',
    name: 'Conditional Notification',
    description: 'Kirim notifikasi berdasarkan kondisi',
    category: 'Automation',
    workflow: {
      name: 'Conditional Notification',
      description: 'Kirim notifikasi berdasarkan kondisi',
      nodes: [
        {
          id: 'node-1',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: {
            label: 'Data Updated',
            type: 'trigger',
            config: {},
          },
        },
        {
          id: 'node-2',
          type: 'condition',
          position: { x: 400, y: 100 },
          data: {
            label: 'Check Condition',
            type: 'condition',
            config: {
              condition: '{{value}} > 100',
            },
          },
        },
        {
          id: 'node-3',
          type: 'notification',
          position: { x: 700, y: 50 },
          data: {
            label: 'Send Alert',
            type: 'notification',
            config: { message: 'Value exceeds threshold' },
          },
        },
        {
          id: 'node-4',
          type: 'action',
          position: { x: 700, y: 150 },
          data: {
            label: 'Log Data',
            type: 'action',
            config: { action: 'log' },
          },
        },
      ],
      edges: [
        {
          id: 'edge-1',
          source: 'node-1',
          target: 'node-2',
        },
        {
          id: 'edge-2',
          source: 'node-2',
          target: 'node-3',
          condition: 'true',
        },
        {
          id: 'edge-3',
          source: 'node-2',
          target: 'node-4',
          condition: 'false',
        },
      ],
      settings: {
        enabled: true,
      },
      createdBy: 'system',
    },
  },
];

// Membuat store dengan Zustand
export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  // Initial state
  workflows: [],
  executions: [],
  templates: DEFAULT_TEMPLATES,
  currentWorkflowId: null,
  selectedNodeId: null,
  selectedEdgeId: null,
  isExecuting: false,
  canvasPosition: { x: 0, y: 0 },
  canvasZoom: 1,
  searchQuery: '',
  showEnabledOnly: false,

  // CREATE: Menambahkan workflow baru
  addWorkflow: (workflowData) => {
    const now = new Date();
    const newWorkflow: Workflow = {
      ...workflowData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      executionCount: 0,
    };
    
    set((state) => ({
      workflows: [...state.workflows, newWorkflow],
      currentWorkflowId: newWorkflow.id,
    }));
  },

  // UPDATE: Mengupdate workflow
  updateWorkflow: (id, updates) => {
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === id
          ? { ...workflow, ...updates, updatedAt: new Date() }
          : workflow
      ),
    }));
  },

  // DELETE: Menghapus workflow
  deleteWorkflow: (id) => {
    set((state) => ({
      workflows: state.workflows.filter((workflow) => workflow.id !== id),
      currentWorkflowId: state.currentWorkflowId === id ? null : state.currentWorkflowId,
      executions: state.executions.filter((exec) => exec.workflowId !== id),
    }));
  },

  // DUPLICATE: Duplikasi workflow
  duplicateWorkflow: (id) => {
    const workflow = get().workflows.find((w) => w.id === id);
    if (!workflow) return;
    
    const now = new Date();
    const duplicatedWorkflow: Workflow = {
      ...workflow,
      id: generateId(),
      name: `${workflow.name} (Copy)`,
      settings: { ...workflow.settings, enabled: false },
      createdAt: now,
      updatedAt: now,
      executionCount: 0,
      nodes: workflow.nodes.map((node) => ({
        ...node,
        id: generateNodeId(),
      })),
      edges: workflow.edges.map((edge) => ({
        ...edge,
        id: generateEdgeId(),
        source: workflow.nodes.find((n, idx) => workflow.nodes.indexOf(n) === workflow.nodes.findIndex((n2) => n2.id === edge.source))?.id || edge.source,
        target: workflow.nodes.find((n, idx) => workflow.nodes.indexOf(n) === workflow.nodes.findIndex((n2) => n2.id === edge.target))?.id || edge.target,
      })),
    };
    
    set((state) => ({
      workflows: [...state.workflows, duplicatedWorkflow],
      currentWorkflowId: duplicatedWorkflow.id,
    }));
  },

  // READ: Mendapatkan workflow berdasarkan ID
  getWorkflowById: (id) => {
    return get().workflows.find((workflow) => workflow.id === id);
  },

  setCurrentWorkflowId: (id) => {
    set({ currentWorkflowId: id });
  },

  // NODE ACTIONS
  addNode: (workflowId, nodeData) => {
    const newNode: WorkflowNode = {
      ...nodeData,
      id: generateNodeId(),
    };
    
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === workflowId
          ? { ...workflow, nodes: [...workflow.nodes, newNode], updatedAt: new Date() }
          : workflow
      ),
    }));
  },

  updateNode: (workflowId, nodeId, updates) => {
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === workflowId
          ? {
              ...workflow,
              nodes: workflow.nodes.map((node) =>
                node.id === nodeId ? { ...node, ...updates } : node
              ),
              updatedAt: new Date(),
            }
          : workflow
      ),
    }));
  },

  deleteNode: (workflowId, nodeId) => {
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === workflowId
          ? {
              ...workflow,
              nodes: workflow.nodes.filter((node) => node.id !== nodeId),
              edges: workflow.edges.filter(
                (edge) => edge.source !== nodeId && edge.target !== nodeId
              ),
              updatedAt: new Date(),
            }
          : workflow
      ),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },

  moveNode: (workflowId, nodeId, position) => {
    get().updateNode(workflowId, nodeId, { position });
  },

  getNodeById: (workflowId, nodeId) => {
    const workflow = get().getWorkflowById(workflowId);
    return workflow?.nodes.find((node) => node.id === nodeId);
  },

  setSelectedNodeId: (nodeId) => {
    set({ selectedNodeId: nodeId, selectedEdgeId: null });
  },

  // EDGE ACTIONS
  addEdge: (workflowId, edgeData) => {
    const newEdge: WorkflowEdge = {
      ...edgeData,
      id: generateEdgeId(),
    };
    
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === workflowId
          ? { ...workflow, edges: [...workflow.edges, newEdge], updatedAt: new Date() }
          : workflow
      ),
    }));
  },

  updateEdge: (workflowId, edgeId, updates) => {
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === workflowId
          ? {
              ...workflow,
              edges: workflow.edges.map((edge) =>
                edge.id === edgeId ? { ...edge, ...updates } : edge
              ),
              updatedAt: new Date(),
            }
          : workflow
      ),
    }));
  },

  deleteEdge: (workflowId, edgeId) => {
    set((state) => ({
      workflows: state.workflows.map((workflow) =>
        workflow.id === workflowId
          ? {
              ...workflow,
              edges: workflow.edges.filter((edge) => edge.id !== edgeId),
              updatedAt: new Date(),
            }
          : workflow
      ),
      selectedEdgeId: state.selectedEdgeId === edgeId ? null : state.selectedEdgeId,
    }));
  },

  getEdgeById: (workflowId, edgeId) => {
    const workflow = get().getWorkflowById(workflowId);
    return workflow?.edges.find((edge) => edge.id === edgeId);
  },

  setSelectedEdgeId: (edgeId) => {
    set({ selectedEdgeId: edgeId, selectedNodeId: null });
  },

  // CANVAS ACTIONS
  setCanvasPosition: (position) => {
    set({ canvasPosition: position });
  },

  setCanvasZoom: (zoom) => {
    set({ canvasZoom: Math.max(0.1, Math.min(2, zoom)) });
  },

  resetCanvas: () => {
    set({ canvasPosition: { x: 0, y: 0 }, canvasZoom: 1 });
  },

  // EXECUTION
  executeWorkflow: async (workflowId, input = {}) => {
    const workflow = get().getWorkflowById(workflowId);
    if (!workflow) return;

    set({ isExecuting: true });

    // Reset all node statuses
    set((state) => ({
      workflows: state.workflows.map((w) =>
        w.id === workflowId
          ? {
              ...w,
              nodes: w.nodes.map((n) => ({
                ...n,
                data: { ...n.data, status: 'idle' as NodeStatus, message: undefined },
              })),
            }
          : w
      ),
    }));

    const execution: WorkflowExecution = {
      id: generateId(),
      workflowId,
      status: 'running',
      startedAt: new Date(),
      nodeExecutions: {},
      input,
    };

    set((state) => ({
      executions: [execution, ...state.executions],
    }));

    try {
      // Simulate workflow execution
      const triggerNodes = workflow.nodes.filter((n) => n.type === 'trigger');
      
      // If no trigger nodes, start from first node
      const startNodes = triggerNodes.length > 0 
        ? triggerNodes 
        : workflow.nodes.length > 0 
          ? [workflow.nodes[0]] 
          : [];
      
      if (startNodes.length === 0) {
        throw new Error('Workflow has no nodes to execute');
      }
      
      for (const triggerNode of startNodes) {
        // Execute nodes in order (simplified)
        const executedNodes = new Set<string>();
        const queue: string[] = [triggerNode.id];

        while (queue.length > 0) {
          const currentNodeId = queue.shift()!;
          if (executedNodes.has(currentNodeId)) continue;

          const currentNode = workflow.nodes.find((n) => n.id === currentNodeId);
          if (!currentNode) continue;

          // Update node status to running
          set((state) => ({
            workflows: state.workflows.map((w) =>
              w.id === workflowId
                ? {
                    ...w,
                    nodes: w.nodes.map((n) =>
                      n.id === currentNodeId
                        ? {
                            ...n,
                            data: {
                              ...n.data,
                              status: 'running' as NodeStatus,
                              message: 'Executing...',
                            },
                          }
                        : n
                    ),
                  }
                : w
            ),
          }));

          // Simulate node execution
          await new Promise((resolve) => setTimeout(resolve, 1000));

          const nodeStatus: NodeStatus = Math.random() > 0.1 ? 'success' : 'error';
          const message = nodeStatus === 'success' 
            ? `${currentNode.data.label} completed successfully`
            : `Error executing ${currentNode.data.label}`;

          execution.nodeExecutions[currentNodeId] = {
            status: nodeStatus,
            executedAt: new Date(),
            duration: 1000,
            message,
          };

          // Update node status to success/error
          set((state) => ({
            workflows: state.workflows.map((w) =>
              w.id === workflowId
                ? {
                    ...w,
                    nodes: w.nodes.map((n) =>
                      n.id === currentNodeId
                        ? {
                            ...n,
                            data: {
                              ...n.data,
                              status: nodeStatus,
                              message,
                            },
                          }
                        : n
                    ),
                  }
                : w
            ),
          }));

          executedNodes.add(currentNodeId);

          // Find next nodes via edges
          const nextEdges = workflow.edges.filter((e) => e.source === currentNodeId);
          for (const edge of nextEdges) {
            if (!executedNodes.has(edge.target)) {
              queue.push(edge.target);
            }
          }
          
          // Small delay to show edge activation
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }

      execution.status = 'completed';
      execution.completedAt = new Date();
      execution.output = { success: true };

      set((state) => ({
        workflows: state.workflows.map((w) =>
          w.id === workflowId
            ? {
                ...w,
                lastExecutedAt: new Date(),
                executionCount: w.executionCount + 1,
              }
            : w
        ),
        executions: state.executions.map((e) =>
          e.id === execution.id ? execution : e
        ),
        isExecuting: false,
      }));
    } catch (error: any) {
      execution.status = 'failed';
      execution.completedAt = new Date();
      execution.error = error.message;

      set((state) => ({
        workflows: state.workflows.map((w) =>
          w.id === workflowId
            ? {
                ...w,
                nodes: w.nodes.map((n) => ({
                  ...n,
                  data: {
                    ...n.data,
                    status: n.data.status === 'running' ? 'error' as NodeStatus : n.data.status,
                    message: n.data.status === 'running' ? error.message : n.data.message,
                  },
                })),
              }
            : w
        ),
        executions: state.executions.map((e) =>
          e.id === execution.id ? execution : e
        ),
        isExecuting: false,
      }));
    }
  },

  getExecutionsByWorkflowId: (workflowId) => {
    return get().executions
      .filter((exec) => exec.workflowId === workflowId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  },

  getExecutionById: (executionId) => {
    return get().executions.find((exec) => exec.id === executionId);
  },

  // TEMPLATES
  createWorkflowFromTemplate: (templateId) => {
    const template = get().templates.find((t) => t.id === templateId);
    if (!template) return;

    const now = new Date();
    const newWorkflow: Workflow = {
      ...template.workflow,
      id: generateId(),
      name: template.name,
      createdAt: now,
      updatedAt: now,
      executionCount: 0,
      nodes: template.workflow.nodes.map((node) => ({
        ...node,
        id: generateNodeId(),
      })),
      edges: template.workflow.edges.map((edge) => ({
        ...edge,
        id: generateEdgeId(),
      })),
    };

    set((state) => ({
      workflows: [...state.workflows, newWorkflow],
      currentWorkflowId: newWorkflow.id,
    }));
  },

  // FILTER & SEARCH
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setShowEnabledOnly: (show) => {
    set({ showEnabledOnly: show });
  },

  resetFilters: () => {
    set({ searchQuery: '', showEnabledOnly: false });
  },

  getFilteredWorkflows: () => {
    const { workflows, searchQuery, showEnabledOnly } = get();
    
    let filtered = workflows;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (workflow) =>
          workflow.name.toLowerCase().includes(query) ||
          workflow.description?.toLowerCase().includes(query)
      );
    }
    
    if (showEnabledOnly) {
      filtered = filtered.filter((workflow) => workflow.settings.enabled);
    }
    
    return filtered.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  },

  // Generate dummy data
  generateDummyData: () => {
    const now = new Date();
    
    const node1Id = generateNodeId();
    const node2Id = generateNodeId();
    
    const dummyWorkflows: Workflow[] = [
      {
        id: generateId(),
        name: 'Auto Email Notification',
        description: 'Kirim email otomatis ketika ada event baru',
        nodes: [
          {
            id: node1Id,
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: {
              label: 'New Event',
              type: 'trigger',
              config: { eventType: 'user.created' },
            },
          },
          {
            id: node2Id,
            type: 'email',
            position: { x: 400, y: 100 },
            data: {
              label: 'Send Welcome Email',
              type: 'email',
              config: {
                to: '{{user.email}}',
                subject: 'Welcome!',
                body: 'Thank you for joining us.',
              },
            },
          },
        ],
        edges: [
          {
            id: generateEdgeId(),
            source: node1Id,
            target: node2Id,
          },
        ],
        settings: {
          enabled: true,
        },
        createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        createdBy: 'user1',
        executionCount: 15,
        lastExecutedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      },
    ];
    
    set({ workflows: dummyWorkflows });
  },
}));


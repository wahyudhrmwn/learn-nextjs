import { create } from 'zustand';

// Interface untuk Drawing Tool
export type DrawingTool = 
  | 'select' 
  | 'pen' 
  | 'brush' 
  | 'rectangle' 
  | 'circle' 
  | 'line' 
  | 'text' 
  | 'eraser';

// Interface untuk Shape/Path
export interface DrawingShape {
  id: string;
  type: DrawingTool;
  points: number[][]; // [x, y] coordinates
  color: string;
  strokeWidth: number;
  fill?: string;
  layerId: string;
  createdAt: Date;
  updatedAt: Date;
  // Untuk shapes
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  // Untuk text
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  // Transform
  rotation?: number; // in degrees
  scaleX?: number;
  scaleY?: number;
  // Group
  groupId?: string;
  // Image
  imageUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
}

// Interface untuk Layer
export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  shapes: DrawingShape[];
  createdAt: Date;
  updatedAt: Date;
}

// Interface untuk State di Store
interface DrawingState {
  // Canvas settings
  canvasWidth: number;
  canvasHeight: number;
  zoom: number;
  panX: number;
  panY: number;
  
  // Drawing state
  currentTool: DrawingTool;
  currentColor: string;
  currentStrokeWidth: number;
  currentFill: string | null;
  isDrawing: boolean;
  currentPath: number[][];
  currentShape: DrawingShape | null;
  
  // Layers
  layers: Layer[];
  activeLayerId: string | null;
  selectedShapeIds: string[];
  
  // Transform state
  isDragging: boolean;
  dragStartPos: { x: number; y: number } | null;
  dragOffset: { x: number; y: number } | null;
  dragStartShapes: Map<string, { x?: number; y?: number; points: number[][] }> | null;
  isResizing: boolean;
  resizeHandle: string | null;
  isRotating: boolean;
  
  // Groups
  groups: Array<{ id: string; shapeIds: string[]; name: string }>;
  
  // Clipboard
  clipboard: DrawingShape[];
  
  // History untuk undo/redo
  history: Layer[][];
  historyIndex: number;
  
  // Actions untuk Canvas
  setCanvasSize: (width: number, height: number) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  resetView: () => void;
  
  // Actions untuk Drawing
  setCurrentTool: (tool: DrawingTool) => void;
  setCurrentColor: (color: string) => void;
  setCurrentStrokeWidth: (width: number) => void;
  setCurrentFill: (fill: string | null) => void;
  startDrawing: (x: number, y: number) => void;
  updateDrawing: (x: number, y: number) => void;
  finishDrawing: () => void;
  cancelDrawing: () => void;
  
  // Actions untuk Layers
  addLayer: (name?: string) => void;
  deleteLayer: (layerId: string) => void;
  updateLayer: (layerId: string, updates: Partial<Layer>) => void;
  setActiveLayer: (layerId: string) => void;
  toggleLayerVisibility: (layerId: string) => void;
  toggleLayerLock: (layerId: string) => void;
  duplicateLayer: (layerId: string) => void;
  moveLayer: (layerId: string, direction: 'up' | 'down') => void;
  getActiveLayer: () => Layer | null;
  
  // Actions untuk Shapes
  addShape: (shape: Omit<DrawingShape, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateShape: (shapeId: string, updates: Partial<DrawingShape>) => void;
  deleteShape: (shapeId: string) => void;
  deleteSelectedShapes: () => void;
  selectShape: (shapeId: string, multiSelect?: boolean) => void;
  deselectAll: () => void;
  getShapeById: (shapeId: string) => DrawingShape | null;
  getAllShapes: () => DrawingShape[];
  
  // Actions untuk History
  saveHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  
  // Actions untuk Export/Clear
  clearCanvas: () => void;
  exportCanvas: (format: 'png' | 'json') => void;
  importCanvas: (data: Layer[]) => void;
  
  // Actions untuk Transform
  startDragging: (x: number, y: number) => void;
  updateDragging: (x: number, y: number) => void;
  finishDragging: () => void;
  moveShape: (shapeId: string, dx: number, dy: number) => void;
  rotateShape: (shapeId: string, angle: number) => void;
  resizeShape: (shapeId: string, handle: string, dx: number, dy: number) => void;
  
  // Actions untuk Alignment
  alignShapes: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  
  // Actions untuk Group
  groupShapes: () => void;
  ungroupShapes: () => void;
  
  // Actions untuk Clipboard
  copyShapes: () => void;
  pasteShapes: () => void;
  duplicateShapes: () => void;
}

// Helper function untuk generate ID
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

// Membuat store dengan Zustand
export const useDrawingStore = create<DrawingState>((set, get) => ({
  // Initial state
  canvasWidth: 1920,
  canvasHeight: 1080,
  zoom: 1,
  panX: 0,
  panY: 0,
  
  currentTool: 'pen',
  currentColor: '#000000',
  currentStrokeWidth: 2,
  currentFill: null,
  isDrawing: false,
  currentPath: [],
  currentShape: null,
  
  layers: [
    {
      id: 'layer-1',
      name: 'Layer 1',
      visible: true,
      locked: false,
      opacity: 1,
      shapes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  activeLayerId: 'layer-1',
  selectedShapeIds: [],
  
  history: [[]],
  historyIndex: 0,

  // CANVAS: Set canvas size
  setCanvasSize: (width, height) => {
    set({ canvasWidth: width, canvasHeight: height });
  },

  // CANVAS: Set zoom
  setZoom: (zoom) => {
    set({ zoom: Math.max(0.1, Math.min(5, zoom)) });
  },

  // CANVAS: Set pan
  setPan: (x, y) => {
    set({ panX: x, panY: y });
  },

  // CANVAS: Reset view
  resetView: () => {
    set({ zoom: 1, panX: 0, panY: 0 });
  },

  // DRAWING: Set current tool
  setCurrentTool: (tool) => {
    set({ 
      currentTool: tool,
      isDrawing: false,
      currentPath: [],
      currentShape: null,
      selectedShapeIds: tool === 'select' ? get().selectedShapeIds : [],
    });
  },

  // DRAWING: Set current color
  setCurrentColor: (color) => {
    set({ currentColor: color });
  },

  // DRAWING: Set stroke width
  setCurrentStrokeWidth: (width) => {
    set({ currentStrokeWidth: Math.max(1, Math.min(50, width)) });
  },

  // DRAWING: Set fill
  setCurrentFill: (fill) => {
    set({ currentFill: fill });
  },

  // DRAWING: Start drawing
  startDrawing: (x, y) => {
    const { currentTool, currentColor, currentStrokeWidth, currentFill, activeLayerId } = get();
    
    if (!activeLayerId) return;
    
    const layer = get().layers.find(l => l.id === activeLayerId);
    if (!layer || layer.locked) return;
    
    if (currentTool === 'select') {
      // Handle selection
      const shapes = get().getAllShapes();
      const clickedShape = shapes.find(shape => {
        // Simple hit test - bisa diperbaiki dengan algoritma yang lebih baik
        return shape.points.some(([px, py]) => {
          const distance = Math.sqrt(Math.pow(px - x, 2) + Math.pow(py - y, 2));
          return distance < 10;
        });
      });
      
      if (clickedShape) {
        get().selectShape(clickedShape.id, false);
      } else {
        get().deselectAll();
      }
      return;
    }
    
    if (currentTool === 'eraser') {
      // Handle eraser - delete shapes on click
      const shapes = get().getAllShapes();
      const clickedShape = shapes.find(shape => {
        return shape.points.some(([px, py]) => {
          const distance = Math.sqrt(Math.pow(px - x, 2) + Math.pow(py - y, 2));
          return distance < 10;
        });
      });
      
      if (clickedShape) {
        get().deleteShape(clickedShape.id);
      }
      return;
    }
    
    // Start new drawing
    const newShape: DrawingShape = {
      id: generateId(),
      type: currentTool,
      points: [[x, y]],
      color: currentColor,
      strokeWidth: currentStrokeWidth,
      fill: currentFill || undefined,
      layerId: activeLayerId,
      createdAt: new Date(),
      updatedAt: new Date(),
      x: currentTool === 'rectangle' || currentTool === 'circle' ? x : undefined,
      y: currentTool === 'rectangle' || currentTool === 'circle' ? y : undefined,
    };
    
    set({
      isDrawing: true,
      currentPath: [[x, y]],
      currentShape: newShape,
    });
  },

  // DRAWING: Update drawing
  updateDrawing: (x, y) => {
    const { isDrawing, currentPath, currentShape, currentTool } = get();
    
    if (!isDrawing || !currentShape) return;
    
    if (currentTool === 'pen' || currentTool === 'brush' || currentTool === 'line') {
      // Add point to path
      const newPath = [...currentPath, [x, y]];
      set({ currentPath: newPath });
      
      const updatedShape: DrawingShape = {
        ...currentShape,
        points: newPath,
        updatedAt: new Date(),
      };
      set({ currentShape: updatedShape });
    } else if (currentTool === 'rectangle' || currentTool === 'circle') {
      // Update dimensions
      if (currentShape.x !== undefined && currentShape.y !== undefined) {
        const width = Math.abs(x - currentShape.x);
        const height = Math.abs(y - currentShape.y);
        const minX = Math.min(x, currentShape.x);
        const minY = Math.min(y, currentShape.y);
        
        const updatedShape: DrawingShape = {
          ...currentShape,
          x: minX,
          y: minY,
          width,
          height,
          points: [[minX, minY], [minX + width, minY], [minX + width, minY + height], [minX, minY + height]],
          updatedAt: new Date(),
        };
        set({ currentShape: updatedShape });
      }
    }
  },

  // DRAWING: Finish drawing
  finishDrawing: () => {
    const { isDrawing, currentShape, currentPath } = get();
    
    if (!isDrawing || !currentShape || currentPath.length === 0) {
      set({ isDrawing: false, currentPath: [], currentShape: null });
      return;
    }
    
    // Add shape to active layer
    const { activeLayerId, layers } = get();
    if (!activeLayerId) {
      set({ isDrawing: false, currentPath: [], currentShape: null });
      return;
    }
    
    const updatedLayers = layers.map(layer => {
      if (layer.id === activeLayerId) {
        return {
          ...layer,
          shapes: [...layer.shapes, currentShape],
          updatedAt: new Date(),
        };
      }
      return layer;
    });
    
    get().saveHistory();
    set({
      layers: updatedLayers,
      isDrawing: false,
      currentPath: [],
      currentShape: null,
    });
  },

  // DRAWING: Cancel drawing
  cancelDrawing: () => {
    set({ isDrawing: false, currentPath: [], currentShape: null });
  },

  // LAYERS: Add new layer
  addLayer: (name) => {
    const newLayer: Layer = {
      id: generateId(),
      name: name || `Layer ${get().layers.length + 1}`,
      visible: true,
      locked: false,
      opacity: 1,
      shapes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    get().saveHistory();
    set((state) => ({
      layers: [...state.layers, newLayer],
      activeLayerId: newLayer.id,
    }));
  },

  // LAYERS: Delete layer
  deleteLayer: (layerId) => {
    const { layers, activeLayerId } = get();
    if (layers.length <= 1) return; // Don't delete last layer
    
    get().saveHistory();
    const updatedLayers = layers.filter(l => l.id !== layerId);
    const newActiveLayerId = activeLayerId === layerId 
      ? (updatedLayers[0]?.id || null)
      : activeLayerId;
    
    set({
      layers: updatedLayers,
      activeLayerId: newActiveLayerId,
    });
  },

  // LAYERS: Update layer
  updateLayer: (layerId, updates) => {
    get().saveHistory();
    set((state) => ({
      layers: state.layers.map(layer =>
        layer.id === layerId
          ? { ...layer, ...updates, updatedAt: new Date() }
          : layer
      ),
    }));
  },

  // LAYERS: Set active layer
  setActiveLayer: (layerId) => {
    set({ activeLayerId: layerId });
  },

  // LAYERS: Toggle layer visibility
  toggleLayerVisibility: (layerId) => {
    const layer = get().layers.find(l => l.id === layerId);
    if (layer) {
      get().updateLayer(layerId, { visible: !layer.visible });
    }
  },

  // LAYERS: Toggle layer lock
  toggleLayerLock: (layerId) => {
    const layer = get().layers.find(l => l.id === layerId);
    if (layer) {
      get().updateLayer(layerId, { locked: !layer.locked });
    }
  },

  // LAYERS: Duplicate layer
  duplicateLayer: (layerId) => {
    const layer = get().layers.find(l => l.id === layerId);
    if (!layer) return;
    
    const newLayerId = generateId();
    const newLayer: Layer = {
      ...layer,
      id: newLayerId,
      name: `${layer.name} Copy`,
      shapes: layer.shapes.map(shape => ({
        ...shape,
        id: generateId(),
        layerId: newLayerId,
      })),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    get().saveHistory();
    set((state) => ({
      layers: [...state.layers, newLayer],
    }));
  },

  // LAYERS: Move layer
  moveLayer: (layerId, direction) => {
    const { layers } = get();
    const index = layers.findIndex(l => l.id === layerId);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index + 1 : index - 1;
    if (newIndex < 0 || newIndex >= layers.length) return;
    
    get().saveHistory();
    const newLayers = [...layers];
    [newLayers[index], newLayers[newIndex]] = [newLayers[newIndex], newLayers[index]];
    
    set({ layers: newLayers });
  },

  // LAYERS: Get active layer
  getActiveLayer: () => {
    const { layers, activeLayerId } = get();
    return layers.find(l => l.id === activeLayerId) || null;
  },

  // SHAPES: Add shape
  addShape: (shapeData) => {
    const newShape: DrawingShape = {
      ...shapeData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const { activeLayerId, layers } = get();
    if (!activeLayerId) return;
    
    get().saveHistory();
    const updatedLayers = layers.map(layer => {
      if (layer.id === activeLayerId) {
        return {
          ...layer,
          shapes: [...layer.shapes, newShape],
          updatedAt: new Date(),
        };
      }
      return layer;
    });
    
    set({ layers: updatedLayers });
  },

  // SHAPES: Update shape
  updateShape: (shapeId, updates) => {
    get().saveHistory();
    set((state) => ({
      layers: state.layers.map(layer => ({
        ...layer,
        shapes: layer.shapes.map(shape =>
          shape.id === shapeId
            ? { ...shape, ...updates, updatedAt: new Date() }
            : shape
        ),
        updatedAt: new Date(),
      })),
    }));
  },

  // SHAPES: Delete shape
  deleteShape: (shapeId) => {
    get().saveHistory();
    set((state) => ({
      layers: state.layers.map(layer => ({
        ...layer,
        shapes: layer.shapes.filter(shape => shape.id !== shapeId),
        updatedAt: new Date(),
      })),
      selectedShapeIds: state.selectedShapeIds.filter(id => id !== shapeId),
    }));
  },

  // SHAPES: Delete selected shapes
  deleteSelectedShapes: () => {
    const { selectedShapeIds } = get();
    selectedShapeIds.forEach(id => get().deleteShape(id));
  },

  // SHAPES: Select shape
  selectShape: (shapeId, multiSelect = false) => {
    const { selectedShapeIds } = get();
    
    if (multiSelect) {
      if (selectedShapeIds.includes(shapeId)) {
        set({ selectedShapeIds: selectedShapeIds.filter(id => id !== shapeId) });
      } else {
        set({ selectedShapeIds: [...selectedShapeIds, shapeId] });
      }
    } else {
      set({ selectedShapeIds: [shapeId] });
    }
  },

  // SHAPES: Deselect all
  deselectAll: () => {
    set({ selectedShapeIds: [] });
  },

  // SHAPES: Get shape by ID
  getShapeById: (shapeId) => {
    const shapes = get().getAllShapes();
    return shapes.find(s => s.id === shapeId) || null;
  },

  // SHAPES: Get all shapes
  getAllShapes: () => {
    const { layers } = get();
    return layers.flatMap(layer => layer.shapes);
  },

  // HISTORY: Save history
  saveHistory: () => {
    const { layers, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(layers))); // Deep clone
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  // HISTORY: Undo
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const previousLayers = history[historyIndex - 1];
      set({
        layers: JSON.parse(JSON.stringify(previousLayers)), // Deep clone
        historyIndex: historyIndex - 1,
      });
    }
  },

  // HISTORY: Redo
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const nextLayers = history[historyIndex + 1];
      set({
        layers: JSON.parse(JSON.stringify(nextLayers)), // Deep clone
        historyIndex: historyIndex + 1,
      });
    }
  },

  // HISTORY: Can undo
  canUndo: () => {
    return get().historyIndex > 0;
  },

  // HISTORY: Can redo
  canRedo: () => {
    const { history, historyIndex } = get();
    return historyIndex < history.length - 1;
  },

  // EXPORT: Clear canvas
  clearCanvas: () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua drawing?')) {
      get().saveHistory();
      set({
        layers: [
          {
            id: generateId(),
            name: 'Layer 1',
            visible: true,
            locked: false,
            opacity: 1,
            shapes: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        activeLayerId: 'layer-1',
        selectedShapeIds: [],
      });
    }
  },

  // EXPORT: Export canvas
  exportCanvas: (format) => {
    const { layers } = get();
    
    if (format === 'json') {
      const dataStr = JSON.stringify(layers, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `drawing-${Date.now()}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } else if (format === 'png') {
      // PNG export akan dihandle di component dengan canvas API
      console.log('PNG export - implement di component');
    }
  },

  // EXPORT: Import canvas
  importCanvas: (data) => {
    if (confirm('Apakah Anda yakin ingin mengimpor data? Data saat ini akan diganti.')) {
      get().saveHistory();
      set({
        layers: data,
        activeLayerId: data[0]?.id || null,
        selectedShapeIds: [],
      });
    }
  },

  // TRANSFORM: Start dragging
  startDragging: (x, y) => {
    const { selectedShapeIds } = get();
    if (selectedShapeIds.length === 0) return;
    
    // Save initial positions of all selected shapes
    const startShapes = new Map();
    selectedShapeIds.forEach(shapeId => {
      const shape = get().getShapeById(shapeId);
      if (shape) {
        startShapes.set(shapeId, {
          x: shape.x,
          y: shape.y,
          points: JSON.parse(JSON.stringify(shape.points)), // Deep clone
        });
      }
    });
    
    set({
      isDragging: true,
      dragStartPos: { x, y },
      dragOffset: { x: 0, y: 0 },
      dragStartShapes: startShapes,
    });
  },

  // TRANSFORM: Update dragging
  updateDragging: (x, y) => {
    const { isDragging, dragStartPos, selectedShapeIds, dragStartShapes } = get();
    if (!isDragging || !dragStartPos || selectedShapeIds.length === 0 || !dragStartShapes) return;
    
    // Calculate offset from initial drag position
    const offsetX = x - dragStartPos.x;
    const offsetY = y - dragStartPos.y;
    
    set({ dragOffset: { x: offsetX, y: offsetY } });
    
    // Update shapes position based on their ORIGINAL positions (not current)
    selectedShapeIds.forEach(shapeId => {
      const startShape = dragStartShapes.get(shapeId);
      if (!startShape) return;
      
      // Calculate new position from original position + offset
      const updatedPoints = startShape.points.map(([px, py]) => [px + offsetX, py + offsetY]);
      const updatedShape: Partial<DrawingShape> = {
        points: updatedPoints,
        updatedAt: new Date(),
      };
      
      if (startShape.x !== undefined && startShape.y !== undefined) {
        updatedShape.x = startShape.x + offsetX;
        updatedShape.y = startShape.y + offsetY;
      }
      
      get().updateShape(shapeId, updatedShape);
    });
  },

  // TRANSFORM: Finish dragging
  finishDragging: () => {
    const { isDragging } = get();
    if (!isDragging) return;
    
    // Save history only when drag is finished
    get().saveHistory();
    set({
      isDragging: false,
      dragStartPos: null,
      dragOffset: null,
      dragStartShapes: null,
    });
  },

  // TRANSFORM: Move shape
  moveShape: (shapeId, dx, dy) => {
    const shape = get().getShapeById(shapeId);
    if (!shape) return;
    
    const updatedPoints = shape.points.map(([px, py]) => [px + dx, py + dy]);
    const updates: Partial<DrawingShape> = {
      points: updatedPoints,
      updatedAt: new Date(),
    };
    
    if (shape.x !== undefined && shape.y !== undefined) {
      updates.x = shape.x + dx;
      updates.y = shape.y + dy;
    }
    
    get().updateShape(shapeId, updates);
  },

  // TRANSFORM: Rotate shape
  rotateShape: (shapeId, angle) => {
    const shape = get().getShapeById(shapeId);
    if (!shape) return;
    
    get().updateShape(shapeId, {
      rotation: (shape.rotation || 0) + angle,
      updatedAt: new Date(),
    });
  },

  // TRANSFORM: Resize shape
  resizeShape: (shapeId, handle, dx, dy) => {
    const shape = get().getShapeById(shapeId);
    if (!shape || shape.x === undefined || shape.y === undefined || !shape.width || !shape.height) return;
    
    let newX = shape.x;
    let newY = shape.y;
    let newWidth = shape.width;
    let newHeight = shape.height;
    
    // Handle different resize handles
    if (handle.includes('left')) {
      newX = shape.x + dx;
      newWidth = shape.width - dx;
    }
    if (handle.includes('right')) {
      newWidth = shape.width + dx;
    }
    if (handle.includes('top')) {
      newY = shape.y + dy;
      newHeight = shape.height - dy;
    }
    if (handle.includes('bottom')) {
      newHeight = shape.height + dy;
    }
    
    if (newWidth < 10) newWidth = 10;
    if (newHeight < 10) newHeight = 10;
    
    const updatedPoints = [
      [newX, newY],
      [newX + newWidth, newY],
      [newX + newWidth, newY + newHeight],
      [newX, newY + newHeight],
    ];
    
    get().updateShape(shapeId, {
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight,
      points: updatedPoints,
      updatedAt: new Date(),
    });
  },

  // ALIGNMENT: Align shapes
  alignShapes: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    const { selectedShapeIds } = get();
    if (selectedShapeIds.length < 2) return;
    
    const shapes = selectedShapeIds.map(id => get().getShapeById(id)).filter(Boolean) as DrawingShape[];
    if (shapes.length < 2) return;
    
    // Calculate bounds
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    shapes.forEach(shape => {
      if (shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        minX = Math.min(minX, shape.x);
        maxX = Math.max(maxX, shape.x + shape.width);
        minY = Math.min(minY, shape.y);
        maxY = Math.max(maxY, shape.y + shape.height);
      } else if (shape.points.length > 0) {
        shape.points.forEach(([px, py]) => {
          minX = Math.min(minX, px);
          maxX = Math.max(maxX, px);
          minY = Math.min(minY, py);
          maxY = Math.max(maxY, py);
        });
      }
    });
    
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    
    get().saveHistory();
    
    shapes.forEach(shape => {
      let newX = shape.x;
      let newY = shape.y;
      
      if (shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        switch (alignment) {
          case 'left':
            newX = minX;
            break;
          case 'center':
            newX = centerX - shape.width / 2;
            break;
          case 'right':
            newX = maxX - shape.width;
            break;
          case 'top':
            newY = minY;
            break;
          case 'middle':
            newY = centerY - shape.height / 2;
            break;
          case 'bottom':
            newY = maxY - shape.height;
            break;
        }
        
        get().updateShape(shape.id, { x: newX, y: newY, updatedAt: new Date() });
      }
    });
  },

  // GROUP: Group shapes
  groupShapes: () => {
    const { selectedShapeIds } = get();
    if (selectedShapeIds.length < 2) return;
    
    const groupId = generateId();
    get().saveHistory();
    
    selectedShapeIds.forEach(shapeId => {
      get().updateShape(shapeId, { groupId, updatedAt: new Date() });
    });
    
    set((state) => ({
      groups: [...state.groups, { id: groupId, shapeIds: selectedShapeIds, name: `Group ${state.groups.length + 1}` }],
    }));
  },

  // GROUP: Ungroup shapes
  ungroupShapes: () => {
    const { selectedShapeIds, groups } = get();
    const selectedGroups = groups.filter(g => selectedShapeIds.includes(g.id));
    
    if (selectedGroups.length === 0) return;
    
    get().saveHistory();
    
    selectedGroups.forEach(group => {
      group.shapeIds.forEach(shapeId => {
        get().updateShape(shapeId, { groupId: undefined, updatedAt: new Date() });
      });
    });
    
    set((state) => ({
      groups: state.groups.filter(g => !selectedGroups.includes(g)),
    }));
  },

  // CLIPBOARD: Copy shapes
  copyShapes: () => {
    const { selectedShapeIds } = get();
    if (selectedShapeIds.length === 0) return;
    
    const shapes = selectedShapeIds.map(id => get().getShapeById(id)).filter(Boolean) as DrawingShape[];
    set({ clipboard: JSON.parse(JSON.stringify(shapes)) }); // Deep clone
  },

  // CLIPBOARD: Paste shapes
  pasteShapes: () => {
    const { clipboard, activeLayerId } = get();
    if (clipboard.length === 0 || !activeLayerId) return;
    
    get().saveHistory();
    
    const pastedShapeIds: string[] = [];
    clipboard.forEach(shape => {
      const newShape: Omit<DrawingShape, 'id' | 'createdAt' | 'updatedAt'> = {
        ...shape,
        id: generateId(),
        layerId: activeLayerId,
        // Offset position slightly
        points: shape.points.map(([px, py]) => [px + 20, py + 20]),
        x: shape.x !== undefined ? shape.x + 20 : undefined,
        y: shape.y !== undefined ? shape.y + 20 : undefined,
      };
      
      get().addShape(newShape);
      pastedShapeIds.push(newShape.id);
    });
    
    set({ selectedShapeIds: pastedShapeIds });
  },

  // UTILITY: Duplicate shapes
  duplicateShapes: () => {
    get().copyShapes();
    get().pasteShapes();
  },
}));


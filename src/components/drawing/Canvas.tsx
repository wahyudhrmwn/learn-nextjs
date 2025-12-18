'use client';

import { useRef, useEffect, useState } from 'react';
import { useDrawingStore, DrawingShape } from '@/store/drawingStore';
import { cn } from '@/lib/utils';

interface CanvasProps {
  width?: number;
  height?: number;
}

export default function Canvas({ width = 1920, height = 1080 }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const {
    zoom,
    panX,
    panY,
    currentTool,
    isDrawing,
    currentPath,
    currentShape,
    layers,
    selectedShapeIds,
    isDragging,
    setCanvasSize,
    startDrawing,
    updateDrawing,
    finishDrawing,
    cancelDrawing,
    getAllShapes,
    startDragging,
    updateDragging,
    finishDragging,
    selectShape,
    deselectAll,
  } = useDrawingStore();

  // Update container size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Set canvas size
  useEffect(() => {
    setCanvasSize(width, height);
  }, [width, height, setCanvasSize]);

  // Draw function
  const draw = (ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Draw grid background
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    const gridSize = 20 * zoom;
    for (let x = 0; x < ctx.canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ctx.canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < ctx.canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ctx.canvas.width, y);
      ctx.stroke();
    }

    // Draw all shapes from visible layers
    layers.forEach(layer => {
      if (!layer.visible) return;
      
      ctx.globalAlpha = layer.opacity;
      
      layer.shapes.forEach(shape => {
        drawShape(ctx, shape, selectedShapeIds.includes(shape.id));
      });
    });

    // Draw current shape being drawn
    if (isDrawing && currentShape) {
      drawShape(ctx, currentShape, false);
    }

    ctx.globalAlpha = 1;
  };

  // Draw shape function
  const drawShape = (ctx: CanvasRenderingContext2D, shape: DrawingShape, isSelected: boolean) => {
    ctx.strokeStyle = shape.color;
    ctx.fillStyle = shape.fill || 'transparent';
    ctx.lineWidth = shape.strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (shape.type === 'pen' || shape.type === 'brush') {
      if (shape.points.length < 2) return;
      
      ctx.beginPath();
      ctx.moveTo(shape.points[0][0], shape.points[0][1]);
      
      for (let i = 1; i < shape.points.length; i++) {
        ctx.lineTo(shape.points[i][0], shape.points[i][1]);
      }
      
      if (shape.type === 'brush') {
        ctx.shadowBlur = 5;
        ctx.shadowColor = shape.color;
      }
      
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (shape.type === 'line') {
      if (shape.points.length < 2) return;
      
      ctx.beginPath();
      ctx.moveTo(shape.points[0][0], shape.points[0][1]);
      ctx.lineTo(shape.points[shape.points.length - 1][0], shape.points[shape.points.length - 1][1]);
      ctx.stroke();
    } else if (shape.type === 'rectangle') {
      if (shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        if (shape.fill) {
          ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
        }
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
      }
    } else if (shape.type === 'circle') {
      if (shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        const centerX = shape.x + shape.width / 2;
        const centerY = shape.y + shape.height / 2;
        const radius = Math.min(shape.width, shape.height) / 2;
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        if (shape.fill) {
          ctx.fill();
        }
        ctx.stroke();
      }
    } else if (shape.type === 'text' && shape.text) {
      ctx.font = `${shape.fontSize || 16}px ${shape.fontFamily || 'Arial'}`;
      ctx.fillStyle = shape.color;
      if (shape.x !== undefined && shape.y !== undefined) {
        ctx.fillText(shape.text, shape.x, shape.y);
      }
    }

    // Draw selection outline
    if (isSelected) {
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      if (shape.type === 'rectangle' && shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        ctx.strokeRect(shape.x - 2, shape.y - 2, shape.width + 4, shape.height + 4);
      } else if (shape.type === 'circle' && shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        const centerX = shape.x + shape.width / 2;
        const centerY = shape.y + shape.height / 2;
        const radius = Math.min(shape.width, shape.height) / 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + 2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape.points.length > 0) {
        const minX = Math.min(...shape.points.map(p => p[0]));
        const minY = Math.min(...shape.points.map(p => p[1]));
        const maxX = Math.max(...shape.points.map(p => p[0]));
        const maxY = Math.max(...shape.points.map(p => p[1]));
        ctx.strokeRect(minX - 2, minY - 2, maxX - minX + 4, maxY - minY + 4);
      }
      
      ctx.setLineDash([]);
    }
  };

  // Redraw on changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas internal size
    canvas.width = width;
    canvas.height = height;
    
    // Set display size with zoom
    const displayWidth = width * zoom;
    const displayHeight = height * zoom;
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;
    
    draw(ctx);
  }, [width, height, zoom, panX, panY, layers, isDrawing, currentPath, currentShape, selectedShapeIds]);

  // Mouse event handlers
  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    
    // Get mouse position relative to canvas element
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Canvas is scaled by zoom via CSS transform
    // So we need to divide by zoom to get actual canvas coordinates
    // rect.width and rect.height already account for the zoom transform
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    
    // Convert screen coordinates to canvas logical coordinates
    return {
      x: mouseX * scaleX,
      y: mouseY * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);
    
    if (currentTool === 'select') {
      // Check if clicking on a shape
      const shapes = getAllShapes();
      let clickedShape = null;
      
      // Check shapes in reverse order (top to bottom)
      for (let i = shapes.length - 1; i >= 0; i--) {
        const shape = shapes[i];
        if (isPointInShape(coords.x, coords.y, shape)) {
          clickedShape = shape;
          break;
        }
      }
      
      if (clickedShape) {
        const wasSelected = selectedShapeIds.includes(clickedShape.id);
        selectShape(clickedShape.id, e.shiftKey || e.ctrlKey || e.metaKey);
        
        // Only start dragging if shape was already selected or just selected
        if (wasSelected || selectedShapeIds.includes(clickedShape.id)) {
          startDragging(coords.x, coords.y);
        }
      } else {
        deselectAll();
      }
    } else {
      startDrawing(coords.x, coords.y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);
    
    if (currentTool === 'select' && isDragging) {
      updateDragging(coords.x, coords.y);
    } else if (isDrawing) {
      updateDrawing(coords.x, coords.y);
    }
  };

  const handleMouseUp = () => {
    if (currentTool === 'select' && isDragging) {
      finishDragging();
    } else if (isDrawing) {
      finishDrawing();
    }
  };

  const handleMouseLeave = () => {
    if (currentTool === 'select' && isDragging) {
      finishDragging();
    } else if (isDrawing) {
      finishDrawing();
    }
  };

  // Helper function to check if point is in shape
  const isPointInShape = (x: number, y: number, shape: DrawingShape): boolean => {
    if (shape.type === 'rectangle' || shape.type === 'circle') {
      if (shape.x !== undefined && shape.y !== undefined && shape.width && shape.height) {
        if (shape.type === 'rectangle') {
          return x >= shape.x && x <= shape.x + shape.width &&
                 y >= shape.y && y <= shape.y + shape.height;
        } else {
          // Circle
          const centerX = shape.x + shape.width / 2;
          const centerY = shape.y + shape.height / 2;
          const radius = Math.min(shape.width, shape.height) / 2;
          const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
          return distance <= radius;
        }
      }
    } else if (shape.points.length > 0) {
      // For paths, check if point is near any point
      return shape.points.some(([px, py]) => {
        const distance = Math.sqrt(Math.pow(px - x, 2) + Math.pow(py - y, 2));
        return distance < 10;
      });
    }
    return false;
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useDrawingStore.getState().undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        useDrawingStore.getState().redo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        useDrawingStore.getState().deleteSelectedShapes();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        useDrawingStore.getState().copyShapes();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault();
        useDrawingStore.getState().pasteShapes();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        useDrawingStore.getState().duplicateShapes();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-auto bg-gray-100"
      style={{
        cursor: currentTool === 'select' ? 'default' : 'crosshair',
      }}
    >
      <canvas
        ref={canvasRef}
        className={cn(
          'border border-gray-300 bg-white shadow-lg',
          currentTool === 'select' && 'cursor-default',
          currentTool !== 'select' && 'cursor-crosshair'
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      />
    </div>
  );
}


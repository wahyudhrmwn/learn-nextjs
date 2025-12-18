'use client';

import { useDrawingStore, DrawingTool } from '@/store/drawingStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  MousePointer2,
  Pen,
  Paintbrush,
  Square,
  Circle,
  Minus,
  Type,
  Eraser,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
  Download,
  Upload,
} from 'lucide-react';

const tools: Array<{ tool: DrawingTool; icon: any; label: string }> = [
  { tool: 'select', icon: MousePointer2, label: 'Select' },
  { tool: 'pen', icon: Pen, label: 'Pen' },
  { tool: 'brush', icon: Paintbrush, label: 'Brush' },
  { tool: 'rectangle', icon: Square, label: 'Rectangle' },
  { tool: 'circle', icon: Circle, label: 'Circle' },
  { tool: 'line', icon: Minus, label: 'Line' },
  { tool: 'text', icon: Type, label: 'Text' },
  { tool: 'eraser', icon: Eraser, label: 'Eraser' },
];

export default function Toolbar() {
  const {
    currentTool,
    currentColor,
    currentStrokeWidth,
    currentFill,
    zoom,
    setCurrentTool,
    setCurrentColor,
    setCurrentStrokeWidth,
    setCurrentFill,
    setZoom,
    resetView,
    undo,
    redo,
    canUndo,
    canRedo,
    clearCanvas,
    exportCanvas,
    importCanvas,
  } = useDrawingStore();

  const handleToolClick = (tool: DrawingTool) => {
    setCurrentTool(tool);
  };

  const handleZoomIn = () => {
    setZoom(zoom + 0.1);
  };

  const handleZoomOut = () => {
    setZoom(zoom - 0.1);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target?.result as string);
            importCanvas(data);
          } catch (error) {
            alert('Error loading file');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="flex flex-col gap-2 p-4 bg-card border-r">
      {/* Tools */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-muted-foreground uppercase">Tools</div>
        <div className="grid grid-cols-2 gap-2">
          {tools.map(({ tool, icon: Icon, label }) => (
            <Button
              key={tool}
              variant={currentTool === tool ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleToolClick(tool)}
              title={label}
              className="h-10"
            >
              <Icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </div>

      {/* Color & Stroke */}
      <div className="space-y-2 pt-2 border-t">
        <div className="text-xs font-semibold text-muted-foreground uppercase">Color</div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-muted-foreground mb-1 block">Stroke</label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={currentColor}
                onChange={(e) => setCurrentColor(e.target.value)}
                className="h-8 w-16 p-1"
              />
              <Input
                type="text"
                inputMode="numeric"
                value={currentStrokeWidth === 0 ? '' : currentStrokeWidth}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d+$/.test(value)) {
                    const numValue = value === '' ? 0 : Number(value);
                    if (numValue >= 1 && numValue <= 50) {
                      setCurrentStrokeWidth(numValue);
                    }
                  }
                }}
                placeholder="1"
                className="h-8 w-16 text-xs"
              />
            </div>
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Fill</label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={currentFill || '#ffffff'}
              onChange={(e) => setCurrentFill(e.target.value || null)}
              className="h-8 w-16 p-1"
            />
            <Button
              variant={currentFill ? 'outline' : 'default'}
              size="sm"
              onClick={() => setCurrentFill(null)}
              className="h-8 text-xs"
            >
              None
            </Button>
          </div>
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="space-y-2 pt-2 border-t">
        <div className="text-xs font-semibold text-muted-foreground uppercase">View</div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleZoomOut} title="Zoom Out">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <div className="flex-1 text-center text-xs flex items-center justify-center">
            {Math.round(zoom * 100)}%
          </div>
          <Button variant="outline" size="sm" onClick={handleZoomIn} title="Zoom In">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={resetView} title="Reset View">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2 pt-2 border-t">
        <div className="text-xs font-semibold text-muted-foreground uppercase">Actions</div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={undo}
            disabled={!canUndo()}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={redo}
            disabled={!canRedo()}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={clearCanvas}
            title="Clear Canvas"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportCanvas('json')}
            title="Export JSON"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleImport}
            title="Import JSON"
          >
            <Upload className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}


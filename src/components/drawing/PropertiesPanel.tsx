'use client';

import { useDrawingStore } from '@/store/drawingStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  Copy,
  Scissors,
  Group,
  Ungroup,
  RotateCw,
} from 'lucide-react';

export default function PropertiesPanel() {
  const {
    selectedShapeIds,
    currentColor,
    currentStrokeWidth,
    currentFill,
    setCurrentColor,
    setCurrentStrokeWidth,
    setCurrentFill,
    getShapeById,
    updateShape,
    alignShapes,
    copyShapes,
    pasteShapes,
    duplicateShapes,
    groupShapes,
    ungroupShapes,
    rotateShape,
  } = useDrawingStore();

  const selectedShapes = selectedShapeIds.map(id => getShapeById(id)).filter(Boolean);
  const hasSelection = selectedShapes.length > 0;
  const hasMultipleSelection = selectedShapes.length > 1;

  const handleColorChange = (color: string) => {
    setCurrentColor(color);
    selectedShapes.forEach(shape => {
      updateShape(shape!.id, { color, updatedAt: new Date() });
    });
  };

  const handleStrokeWidthChange = (width: number) => {
    setCurrentStrokeWidth(width);
    selectedShapes.forEach(shape => {
      updateShape(shape!.id, { strokeWidth: width, updatedAt: new Date() });
    });
  };

  const handleFillChange = (fill: string | null) => {
    setCurrentFill(fill);
    selectedShapes.forEach(shape => {
      updateShape(shape!.id, { fill: fill || undefined, updatedAt: new Date() });
    });
  };

  if (!hasSelection) {
    return (
      <div className="flex flex-col h-full bg-card border-l p-4">
        <h3 className="font-semibold mb-4">Properties</h3>
        <div className="text-sm text-muted-foreground text-center py-8">
          Select a shape to edit properties
        </div>
      </div>
    );
  }

  const firstShape = selectedShapes[0]!;

  return (
    <div className="flex flex-col h-full bg-card border-l">
      <div className="p-4 border-b">
        <h3 className="font-semibold">Properties</h3>
        <div className="text-xs text-muted-foreground mt-1">
          {selectedShapes.length} {selectedShapes.length === 1 ? 'shape' : 'shapes'} selected
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Transform Actions */}
        <div>
          <Label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">
            Transform
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => rotateShape(firstShape.id, 15)}
              title="Rotate 15°"
            >
              <RotateCw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={duplicateShapes}
              title="Duplicate (Ctrl+D)"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Alignment (only for multiple selection) */}
        {hasMultipleSelection && (
          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">
              Alignment
            </Label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => alignShapes('left')}
                title="Align Left"
              >
                <AlignLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alignShapes('center')}
                title="Align Center"
              >
                <AlignCenter className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alignShapes('right')}
                title="Align Right"
              >
                <AlignRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => alignShapes('top')}
                title="Align Top"
              >
                <AlignVerticalJustifyStart className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alignShapes('middle')}
                title="Align Middle"
              >
                <AlignVerticalJustifyCenter className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alignShapes('bottom')}
                title="Align Bottom"
              >
                <AlignVerticalJustifyEnd className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Group Actions */}
        {hasMultipleSelection && (
          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">
              Group
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={groupShapes}
                title="Group Shapes"
              >
                <Group className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={ungroupShapes}
                title="Ungroup Shapes"
              >
                <Ungroup className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Clipboard Actions */}
        <div>
          <Label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">
            Clipboard
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyShapes}
              title="Copy (Ctrl+C)"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={pasteShapes}
              title="Paste (Ctrl+V)"
            >
              <Scissors className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Color Properties */}
        <div>
          <Label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">
            Color
          </Label>
          <div className="space-y-2">
            <div>
              <Label className="text-xs mb-1 block">Stroke</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={firstShape.color}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="h-8 w-16 p-1"
                />
                <Input
                  type="text"
                  inputMode="numeric"
                  value={firstShape.strokeWidth === 0 ? '' : firstShape.strokeWidth}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d+$/.test(value)) {
                      const numValue = value === '' ? 0 : Number(value);
                      if (numValue >= 1 && numValue <= 50) {
                        handleStrokeWidthChange(numValue);
                      }
                    }
                  }}
                  placeholder="1"
                  className="h-8 flex-1 text-xs"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block">Fill</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={firstShape.fill || '#ffffff'}
                  onChange={(e) => handleFillChange(e.target.value || null)}
                  className="h-8 w-16 p-1"
                />
                <Button
                  variant={firstShape.fill ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => handleFillChange(null)}
                  className="h-8 flex-1 text-xs"
                >
                  None
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Shape Info */}
        <div>
          <Label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">
            Info
          </Label>
          <div className="text-xs space-y-1 text-muted-foreground">
            <div>Type: {firstShape.type}</div>
            {firstShape.x !== undefined && firstShape.y !== undefined && (
              <>
                <div>X: {Math.round(firstShape.x)}</div>
                <div>Y: {Math.round(firstShape.y)}</div>
              </>
            )}
            {firstShape.width && firstShape.height && (
              <>
                <div>Width: {Math.round(firstShape.width)}</div>
                <div>Height: {Math.round(firstShape.height)}</div>
              </>
            )}
            {firstShape.rotation && (
              <div>Rotation: {Math.round(firstShape.rotation)}°</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


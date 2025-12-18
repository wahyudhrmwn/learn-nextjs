'use client';

import { useDrawingStore } from '@/store/drawingStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  ChevronUp,
  ChevronDown,
  GripVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LayersPanel() {
  const {
    layers,
    activeLayerId,
    addLayer,
    deleteLayer,
    updateLayer,
    setActiveLayer,
    toggleLayerVisibility,
    toggleLayerLock,
    duplicateLayer,
    moveLayer,
  } = useDrawingStore();

  const handleAddLayer = () => {
    addLayer();
  };

  const handleDeleteLayer = (layerId: string) => {
    deleteLayer(layerId);
  };

  const handleLayerNameChange = (layerId: string, name: string) => {
    updateLayer(layerId, { name });
  };

  const handleToggleVisibility = (layerId: string) => {
    toggleLayerVisibility(layerId);
  };

  const handleToggleLock = (layerId: string) => {
    toggleLayerLock(layerId);
  };

  const handleDuplicate = (layerId: string) => {
    duplicateLayer(layerId);
  };

  const handleMoveUp = (layerId: string) => {
    moveLayer(layerId, 'up');
  };

  const handleMoveDown = (layerId: string) => {
    moveLayer(layerId, 'down');
  };

  return (
    <div className="flex flex-col h-full bg-card border-l">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-semibold">Layers</h3>
        <Button variant="outline" size="sm" onClick={handleAddLayer}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-2">
          {layers.slice().reverse().map((layer) => {
            const isActive = layer.id === activeLayerId;
            const shapeCount = layer.shapes.length;

            return (
              <div
                key={layer.id}
                className={cn(
                  'p-2 rounded border cursor-pointer transition-colors',
                  isActive && 'bg-primary/10 border-primary',
                  !isActive && 'hover:bg-muted/50'
                )}
                onClick={() => setActiveLayer(layer.id)}
              >
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  
                  <div className="flex-1 min-w-0">
                    <Input
                      value={layer.name}
                      onChange={(e) => handleLayerNameChange(layer.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="h-6 text-xs font-medium"
                    />
                    <div className="text-xs text-muted-foreground">
                      {shapeCount} {shapeCount === 1 ? 'shape' : 'shapes'}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleVisibility(layer.id);
                      }}
                      title={layer.visible ? 'Hide' : 'Show'}
                    >
                      {layer.visible ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleLock(layer.id);
                      }}
                      title={layer.locked ? 'Unlock' : 'Lock'}
                    >
                      {layer.locked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Unlock className="h-3 w-3" />
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicate(layer.id);
                      }}
                      title="Duplicate"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveUp(layer.id);
                      }}
                      title="Move Up"
                    >
                      <ChevronUp className="h-3 w-3" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveDown(layer.id);
                      }}
                      title="Move Down"
                    >
                      <ChevronDown className="h-3 w-3" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteLayer(layer.id);
                      }}
                      title="Delete"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


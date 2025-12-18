'use client';

import { useState } from 'react';
import Canvas from '@/components/drawing/Canvas';
import Toolbar from '@/components/drawing/Toolbar';
import LayersPanel from '@/components/drawing/LayersPanel';
import PropertiesPanel from '@/components/drawing/PropertiesPanel';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, Layers, Settings } from 'lucide-react';

export default function DrawingPage() {
  const [showLayers, setShowLayers] = useState(true);
  const [showProperties, setShowProperties] = useState(true);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card p-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Palette className="h-6 w-6" />
            Drawing Editor
          </h1>
          <p className="text-sm text-muted-foreground">
            Canvas drawing editor seperti Figma dengan berbagai tools
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowProperties(!showProperties)}
          >
            <Settings className="h-4 w-4 mr-2" />
            {showProperties ? 'Hide' : 'Show'} Properties
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLayers(!showLayers)}
          >
            <Layers className="h-4 w-4 mr-2" />
            {showLayers ? 'Hide' : 'Show'} Layers
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Toolbar */}
        <Toolbar />

        {/* Canvas Area */}
        <div className="flex-1 relative overflow-hidden">
          <Canvas width={1920} height={1080} />
        </div>

        {/* Right Panels */}
        <div className="flex border-l">
          {showProperties && (
            <div className="w-80 border-r">
              <PropertiesPanel />
            </div>
          )}
          {showLayers && (
            <div className="w-80">
              <LayersPanel />
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="border-t bg-card p-2 text-xs text-muted-foreground text-center">
        <div className="flex items-center justify-center gap-4">
          <span>Shortcuts: Ctrl+Z (Undo), Ctrl+Y (Redo), Delete (Remove Selected)</span>
          <span>•</span>
          <span>Click and drag to draw</span>
        </div>
      </div>
    </div>
  );
}


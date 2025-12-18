'use client';

import { useState, useRef, useEffect } from 'react';
import { useImageEditorStore } from '@/store/imageEditorStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Image as ImageIcon,
  Upload,
  Download,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Filter,
  X,
  RefreshCw,
  FlipHorizontal,
  FlipVertical,
  Palette,
  Sparkles,
} from 'lucide-react';

export default function ImageEditorPage() {
  const {
    imageUrl,
    brightness,
    contrast,
    saturation,
    blur,
    rotation,
    scale,
    opacity,
    sharpen,
    flipHorizontal,
    flipVertical,
    filters,
    loadImage,
    clearImage,
    setBrightness,
    setContrast,
    setSaturation,
    setBlur,
    setRotation,
    setScale,
    setOpacity,
    setSharpen,
    setFlipHorizontal,
    setFlipVertical,
    addFilter,
    removeFilter,
    updateFilter,
    reset,
    exportImage,
  } = useImageEditorStore();

  const [dragOver, setDragOver] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg' | 'webp'>('png');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      loadImage(url);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file);
    }
  };

  const handleExport = async () => {
    if (!imageUrl) return;
    
    try {
      const url = await exportImage(exportFormat);
      if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = `edited-image.${exportFormat}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        // Clean up blob URL after a delay
        setTimeout(() => URL.revokeObjectURL(url), 100);
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getFilterValue = (type: string) => {
    const filter = filters.find(f => f.type === type);
    return filter ? filter.value : 0;
  };

  const hasFilter = (type: string) => {
    return filters.some(f => f.type === type);
  };

  const toggleFilter = (type: 'grayscale' | 'sepia' | 'invert') => {
    if (hasFilter(type)) {
      removeFilter(type);
    } else {
      addFilter(type, 100);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ImageIcon className="h-8 w-8" />
              Image Editor
            </h1>
            <p className="text-muted-foreground mt-2">
              Edit dan manipulasi gambar dengan berbagai filter dan efek
            </p>
          </div>
          <div className="flex gap-2">
            {imageUrl && (
              <>
                <Select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'png' | 'jpg' | 'webp')}
                >
                  <option value="png">PNG</option>
                  <option value="jpg">JPG</option>
                  <option value="webp">WEBP</option>
                </Select>
                <Button onClick={reset} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button onClick={handleExport} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button onClick={clearImage} variant="outline">
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              className="hidden"
            />
            <Button onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Image
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Adjustments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Brightness: {brightness}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Contrast: {contrast}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Saturation: {saturation}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Blur: {blur}px
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={blur}
                    onChange={(e) => setBlur(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Opacity: {opacity}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Sharpen: {sharpen}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={sharpen}
                    onChange={(e) => setSharpen(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2">
                  <Button
                    variant={hasFilter('grayscale') ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleFilter('grayscale')}
                    className="w-full justify-start"
                  >
                    Grayscale {hasFilter('grayscale') && `(${getFilterValue('grayscale')}%)`}
                  </Button>
                  <Button
                    variant={hasFilter('sepia') ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleFilter('sepia')}
                    className="w-full justify-start"
                  >
                    Sepia {hasFilter('sepia') && `(${getFilterValue('sepia')}%)`}
                  </Button>
                  <Button
                    variant={hasFilter('invert') ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleFilter('invert')}
                    className="w-full justify-start"
                  >
                    Invert {hasFilter('invert') && `(${getFilterValue('invert')}%)`}
                  </Button>
                </div>
                {hasFilter('hue-rotate') && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Hue Rotate: {getFilterValue('hue-rotate')}°
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={getFilterValue('hue-rotate')}
                      onChange={(e) => updateFilter('hue-rotate', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                )}
                {!hasFilter('hue-rotate') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addFilter('hue-rotate', 0)}
                    className="w-full"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Add Hue Rotate
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transform</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Flip</label>
                  <div className="flex gap-2">
                    <Button
                      variant={flipHorizontal ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFlipHorizontal(!flipHorizontal)}
                      className="flex-1"
                    >
                      <FlipHorizontal className="h-4 w-4 mr-2" />
                      Horizontal
                    </Button>
                    <Button
                      variant={flipVertical ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFlipVertical(!flipVertical)}
                      className="flex-1"
                    >
                      <FlipVertical className="h-4 w-4 mr-2" />
                      Vertical
                    </Button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Rotation: {rotation}°
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRotation(rotation - 90)}
                    >
                      <RotateCw className="h-4 w-4 rotate-180" />
                    </Button>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={rotation}
                      onChange={(e) => setRotation(Number(e.target.value))}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRotation(rotation + 90)}
                    >
                      <RotateCw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Scale: {Math.round(scale * 100)}%
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setScale(Math.max(0.1, scale - 0.1))}
                    >
                      <ZoomOut className="h-4 w-4" />
                    </Button>
                    <input
                      type="range"
                      min="10"
                      max="200"
                      value={scale * 100}
                      onChange={(e) => setScale(Number(e.target.value) / 100)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setScale(Math.min(2, scale + 0.1))}
                    >
                      <ZoomIn className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Image Preview */}
          <div className="lg:col-span-3">
            <Card>
              <CardContent className="p-6">
                {imageUrl ? (
                  <div
                    className="border-2 border-dashed rounded-lg p-4 bg-muted/50 min-h-[500px] flex items-center justify-center"
                    onDrop={handleDrop}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                  >
                    <div
                      className="relative flex items-center justify-center"
                      style={{
                        filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px) opacity(${opacity}%) ${
                          sharpen > 0 ? `contrast(${100 + sharpen}%) saturate(${100 + sharpen}%)` : ''
                        } ${
                          hasFilter('grayscale') ? `grayscale(${getFilterValue('grayscale')}%)` : ''
                        } ${
                          hasFilter('sepia') ? `sepia(${getFilterValue('sepia')}%)` : ''
                        } ${
                          hasFilter('invert') ? `invert(${getFilterValue('invert')}%)` : ''
                        } ${
                          hasFilter('hue-rotate') ? `hue-rotate(${getFilterValue('hue-rotate') * 3.6}deg)` : ''
                        }`,
                        transform: `rotate(${rotation}deg) scale(${scale}) ${
                          flipHorizontal ? 'scaleX(-1)' : ''
                        } ${
                          flipVertical ? 'scaleY(-1)' : ''
                        }`,
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <img
                        src={imageUrl}
                        alt="Edited"
                        className="max-w-full h-auto rounded-lg"
                        style={{ maxHeight: '70vh' }}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    className={`border-2 border-dashed rounded-lg p-12 text-center ${
                      dragOver ? 'border-primary bg-primary/5' : ''
                    }`}
                    onDrop={handleDrop}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                  >
                    <ImageIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground mb-4">
                      Drag and drop an image here, or click Upload Image
                    </p>
                    <Button onClick={() => fileInputRef.current?.click()}>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Image
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Palette, Copy, Check, RefreshCw, Download } from 'lucide-react';

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function generateHarmony(baseColor: string, type: 'complementary' | 'triadic' | 'analogous' | 'tetradic'): string[] {
  const rgb = hexToRgb(baseColor);
  if (!rgb) return [];

  const colors: string[] = [baseColor];

  if (type === 'complementary') {
    const comp = rgbToHex(255 - rgb.r, 255 - rgb.g, 255 - rgb.b);
    colors.push(comp);
  } else if (type === 'triadic') {
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    const color1 = hsvToRgb((hsv.h + 120) % 360, hsv.s, hsv.v);
    const color2 = hsvToRgb((hsv.h + 240) % 360, hsv.s, hsv.v);
    colors.push(rgbToHex(color1.r, color1.g, color1.b));
    colors.push(rgbToHex(color2.r, color2.g, color2.b));
  } else if (type === 'analogous') {
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    const color1 = hsvToRgb((hsv.h + 30) % 360, hsv.s, hsv.v);
    const color2 = hsvToRgb((hsv.h - 30 + 360) % 360, hsv.s, hsv.v);
    colors.push(rgbToHex(color1.r, color1.g, color1.b));
    colors.push(rgbToHex(color2.r, color2.g, color2.b));
  } else if (type === 'tetradic') {
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    const color1 = hsvToRgb((hsv.h + 90) % 360, hsv.s, hsv.v);
    const color2 = hsvToRgb((hsv.h + 180) % 360, hsv.s, hsv.v);
    const color3 = hsvToRgb((hsv.h + 270) % 360, hsv.s, hsv.v);
    colors.push(rgbToHex(color1.r, color1.g, color1.b));
    colors.push(rgbToHex(color2.r, color2.g, color2.b));
    colors.push(rgbToHex(color3.r, color3.g, color3.b));
  }

  return colors;
}

function rgbToHsv(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;

  let h = 0;
  if (diff !== 0) {
    if (max === r) {
      h = ((g - b) / diff) % 6;
    } else if (max === g) {
      h = (b - r) / diff + 2;
    } else {
      h = (r - g) / diff + 4;
    }
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : Math.round((diff / max) * 100);
  const v = Math.round(max * 100);

  return { h, s, v };
}

function hsvToRgb(h: number, s: number, v: number) {
  s /= 100;
  v /= 100;

  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else if (h >= 300 && h < 360) {
    r = c; g = 0; b = x;
  }

  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);

  return { r, g, b };
}

function generateRandomColor() {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
}

export default function ColorPalettePage() {
  const [baseColor, setBaseColor] = useState('#3b82f6');
  const [harmonyType, setHarmonyType] = useState<'complementary' | 'triadic' | 'analogous' | 'tetradic'>('complementary');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [palette, setPalette] = useState<string[]>([]);

  const generatePalette = () => {
    const colors = generateHarmony(baseColor, harmonyType);
    setPalette(colors);
  };

  const handleCopy = async (color: string, index: number) => {
    try {
      await navigator.clipboard.writeText(color);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleRandom = () => {
    const random = generateRandomColor();
    setBaseColor(random);
    const colors = generateHarmony(random, harmonyType);
    setPalette(colors);
  };

  const handleDownload = () => {
    const data = JSON.stringify({ baseColor, harmonyType, palette }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `color-palette-${Date.now()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Palette className="h-8 w-8" />
            Color Palette Generator
          </h1>
          <p className="text-muted-foreground">
            Generator palet warna untuk desain Anda
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Pengaturan</CardTitle>
            <CardDescription>Pilih warna dasar dan jenis harmoni</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="baseColor">Warna Dasar</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="baseColor"
                    type="color"
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    className="h-10 w-20"
                  />
                  <Input
                    type="text"
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    className="flex-1 font-mono"
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="harmonyType">Jenis Harmoni</Label>
                <Select
                  id="harmonyType"
                  value={harmonyType}
                  onChange={(e) => setHarmonyType(e.target.value as any)}
                  className="mt-2"
                >
                  <option value="complementary">Complementary</option>
                  <option value="triadic">Triadic</option>
                  <option value="analogous">Analogous</option>
                  <option value="tetradic">Tetradic</option>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={generatePalette} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Generate Palette
              </Button>
              <Button onClick={handleRandom} variant="outline" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Random Color
              </Button>
              {palette.length > 0 && (
                <Button onClick={handleDownload} variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {palette.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {palette.map((color, index) => {
              const rgb = hexToRgb(color);
              return (
                <Card key={index} className="overflow-hidden">
                  <div
                    className="h-32 w-full"
                    style={{ backgroundColor: color }}
                  />
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-mono text-sm font-semibold">{color.toUpperCase()}</p>
                        {rgb && (
                          <p className="text-xs text-muted-foreground">
                            RGB({rgb.r}, {rgb.g}, {rgb.b})
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(color, index)}
                        className="h-8 w-8 p-0"
                      >
                        {copiedIndex === index ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {palette.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Palette className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                Pilih warna dasar dan klik "Generate Palette" untuk membuat palet warna
              </p>
              <Button onClick={generatePalette}>Generate Palette</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

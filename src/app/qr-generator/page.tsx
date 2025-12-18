'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { QrCode, Download, Copy, Check } from 'lucide-react';
import QRCode from 'qrcode';

async function generateQRCode(text: string, size: number = 200): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(text, {
      width: size,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    });
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return '';
  }
}

export default function QRGeneratorPage() {
  const [qrType, setQrType] = useState<'text' | 'url' | 'email' | 'phone' | 'wifi'>('text');
  const [text, setText] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [size, setSize] = useState(200);
  const [copied, setCopied] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Function to format phone number: convert +62 to 0
  const formatPhoneNumber = (phone: string): string => {
    // Remove all spaces
    let cleaned = phone.replace(/\s+/g, '');
    
    // Convert +62 (Indonesia country code) to 0
    if (cleaned.startsWith('+62')) {
      cleaned = '0' + cleaned.substring(3);
    }
    
    return cleaned;
  };

  useEffect(() => {
    const generateQR = async () => {
      if (!text || (qrType === 'wifi' && !text)) {
        setQrCodeUrl('');
        return;
      }
      
      setIsGenerating(true);
      try {
        let data = '';
        switch (qrType) {
          case 'url':
            data = text.startsWith('http') ? text : `https://${text}`;
            break;
          case 'email':
            data = `mailto:${text}`;
            break;
          case 'phone':
            const phoneNumber = formatPhoneNumber(text);
            data = `tel:${phoneNumber}`;
            break;
          case 'wifi':
            data = `WIFI:T:WPA;S:${text};P:${wifiPassword};;`;
            break;
          default:
            data = text;
        }
        
        const qrUrl = await generateQRCode(data, size);
        setQrCodeUrl(qrUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
        setQrCodeUrl('');
      } finally {
        setIsGenerating(false);
      }
    };

    generateQR();
  }, [text, wifiPassword, qrType, size]);

  const handleDownload = () => {
    if (!qrCodeUrl) return;
    const link = document.createElement('a');
    link.download = `qrcode-${Date.now()}.png`;
    link.href = qrCodeUrl;
    link.click();
  };

  const handleCopy = async () => {
    if (!qrCodeUrl) return;
    try {
      // Copy the image to clipboard
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback: copy data URL as text
      try {
        await navigator.clipboard.writeText(qrCodeUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (fallbackErr) {
        console.error('Failed to copy:', fallbackErr);
      }
    }
  };

  const getQRData = () => {
    switch (qrType) {
      case 'url':
        return text.startsWith('http') ? text : `https://${text}`;
      case 'email':
        return `mailto:${text}`;
      case 'phone':
        const phoneNumber = formatPhoneNumber(text);
        return `tel:${phoneNumber}`;
      case 'wifi':
        return `WIFI:T:WPA;S:${text};P:${wifiPassword};;`;
      default:
        return text;
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <QrCode className="h-8 w-8" />
            QR Code Generator
          </h1>
          <p className="text-muted-foreground">
            Generate QR code untuk URL, teks, atau data lainnya
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan</CardTitle>
              <CardDescription>Pilih jenis dan masukkan data untuk QR code</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Jenis QR Code</Label>
                <Select
                  value={qrType}
                  onChange={(e) => setQrType(e.target.value as any)}
                  className="mt-2"
                >
                  <option value="text">Teks</option>
                  <option value="url">URL</option>
                  <option value="email">Email</option>
                  <option value="phone">Telepon</option>
                  <option value="wifi">WiFi</option>
                </Select>
              </div>
              <div>
                <Label>
                  {qrType === 'url' ? 'URL' : 
                   qrType === 'email' ? 'Alamat Email' :
                   qrType === 'phone' ? 'Nomor Telepon' :
                   qrType === 'wifi' ? 'Nama WiFi (SSID)' :
                   'Teks'}
                </Label>
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    qrType === 'url' ? 'https://example.com' :
                    qrType === 'email' ? 'user@example.com' :
                    qrType === 'phone' ? '+628123456789 atau 08123456789' :
                    qrType === 'wifi' ? 'Nama WiFi' :
                    'Masukkan teks...'
                  }
                  className="mt-2"
                  required
                />
                {qrType === 'phone' && text && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Format yang akan digunakan: <span className="font-mono font-semibold">{formatPhoneNumber(text)}</span>
                    {text.startsWith('+62') && (
                      <span className="text-primary ml-1">(+62 dikonversi menjadi 0)</span>
                    )}
                  </p>
                )}
              </div>
              {qrType === 'wifi' && (
                <div>
                  <Label>Password WiFi (opsional)</Label>
                  <Input
                    type="password"
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                    placeholder="Password WiFi"
                    className="mt-2"
                  />
                </div>
              )}
              <div>
                <Label>Ukuran (px)</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={size === 0 ? '' : size}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d+$/.test(value)) {
                      const numValue = value === '' ? 0 : Number(value);
                      setSize(Math.min(500, Math.max(100, numValue || 200)));
                    }
                  }}
                  placeholder="200"
                  className="mt-2"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview QR Code</CardTitle>
              <CardDescription>Hasil QR code yang dihasilkan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isGenerating ? (
                <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Generating QR code...</p>
                </div>
              ) : qrCodeUrl ? (
                <>
                  <div className="flex justify-center p-4 bg-white rounded-lg border">
                    <img 
                      src={qrCodeUrl} 
                      alt="QR Code" 
                      className="max-w-full h-auto"
                      style={{ imageRendering: 'crisp-edges' }}
                    />
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Data yang di-encode:</p>
                    <p className="text-sm font-mono break-all">{getQRData()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleDownload} className="flex-1 gap-2" disabled={!qrCodeUrl}>
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                    <Button onClick={handleCopy} variant="outline" className="flex-1 gap-2" disabled={!qrCodeUrl}>
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Masukkan data untuk generate QR code</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

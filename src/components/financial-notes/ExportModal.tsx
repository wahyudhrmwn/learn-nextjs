'use client';

import { useState } from 'react';
import { useFinancialNotesStore } from '@/store/financialNotesStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileJson, X } from 'lucide-react';

interface ExportModalProps {
  onClose: () => void;
}

export default function ExportModal({ onClose }: ExportModalProps) {
  const { exportToCSV, exportToJSON, getFilteredTransactions } = useFinancialNotesStore();
  const [exporting, setExporting] = useState(false);

  const handleExportCSV = () => {
    setExporting(true);
    try {
      const csvContent = exportToCSV();
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `financial-notes-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      alert('Data berhasil diekspor ke CSV!');
    } catch (error) {
      alert('Terjadi kesalahan saat mengekspor data');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  const handleExportJSON = () => {
    setExporting(true);
    try {
      const jsonContent = exportToJSON();
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `financial-notes-${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      alert('Data berhasil diekspor ke JSON!');
    } catch (error) {
      alert('Terjadi kesalahan saat mengekspor data');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  const filteredCount = getFilteredTransactions().length;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Ekspor Data</CardTitle>
              <CardDescription>
                Ekspor {filteredCount} transaksi ke file
              </CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Button
              onClick={handleExportCSV}
              disabled={exporting || filteredCount === 0}
              className="w-full"
              variant="outline"
            >
              <FileText className="h-4 w-4 mr-2" />
              Ekspor ke CSV
            </Button>
            <Button
              onClick={handleExportJSON}
              disabled={exporting || filteredCount === 0}
              className="w-full"
              variant="outline"
            >
              <FileJson className="h-4 w-4 mr-2" />
              Ekspor ke JSON
            </Button>
          </div>
          
          {filteredCount === 0 && (
            <p className="text-sm text-muted-foreground text-center">
              Tidak ada data untuk diekspor
            </p>
          )}

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              <strong>Catatan:</strong> Data yang diekspor akan mengikuti filter yang sedang aktif.
              Untuk mengekspor semua data, reset filter terlebih dahulu.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


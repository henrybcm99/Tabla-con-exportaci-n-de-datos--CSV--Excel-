'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Download, FileSpreadsheet, FileText, History, Trash2 } from 'lucide-react';
import { useExportStore, ExportFormat } from '@/store/useExportStore';
import { Product, supabase } from '@/lib/supabase';
import { exportToCSV, exportToXLSX } from '@/lib/exportUtils';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ExportPanelProps {
  filteredData: Product[];
  totalData: Product[];
  activeFilters: Record<string, any>;
}

export function ExportPanel({
  filteredData,
  totalData,
  activeFilters,
}: ExportPanelProps) {
  const { config, history, setFormat, addToHistory, clearHistory } = useExportStore();
  const [isExporting, setIsExporting] = useState(false);

  const dataToExport = config.includeFiltered ? filteredData : totalData;
  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  const handleExport = async () => {
    if (dataToExport.length === 0) {
      toast.error('No hay datos para exportar', {
        description: 'La tabla está vacía o los filtros no devolvieron resultados.',
      });
      return;
    }

    setIsExporting(true);

    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `productos_${timestamp}.${config.format}`;

      if (config.format === 'csv') {
        exportToCSV(dataToExport, filename);
      } else {
        exportToXLSX(dataToExport, filename);
      }

      addToHistory({
        format: config.format,
        recordCount: dataToExport.length,
        filters: activeFilters,
      });

      await supabase.from('export_history').insert({
        format: config.format,
        total_records: dataToExport.length,
        filters_applied: activeFilters,
      });

      toast.success('Exportación exitosa', {
        description: `Se exportaron ${dataToExport.length} registros en formato ${config.format.toUpperCase()}.`,
      });
    } catch (error) {
      toast.error('Error al exportar', {
        description: 'Ocurrió un error durante la exportación. Por favor, intenta de nuevo.',
      });
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Exportar Datos
          </CardTitle>
          <CardDescription>
            Selecciona el formato y configuración para exportar los datos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label>Formato de Exportación</Label>
            <RadioGroup
              value={config.format}
              onValueChange={(value) => setFormat(value as ExportFormat)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  CSV (Comma-separated values)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="xlsx" id="xlsx" />
                <Label htmlFor="xlsx" className="flex items-center gap-2 cursor-pointer">
                  <FileSpreadsheet className="h-4 w-4" />
                  XLSX (Excel)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2 p-4 bg-gray-50 rounded-lg border">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Registros a exportar:</span>
              <Badge variant="secondary">{dataToExport.length}</Badge>
            </div>
            {hasActiveFilters && (
              <p className="text-xs text-gray-600">
                * Datos filtrados actualmente seleccionados
              </p>
            )}
          </div>

          <Button
            onClick={handleExport}
            disabled={isExporting || dataToExport.length === 0}
            className="w-full"
            size="lg"
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? 'Exportando...' : 'Exportar Datos'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Historial de Exportaciones
            </CardTitle>
            {history.length > 0 && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Limpiar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>¿Limpiar historial?</DialogTitle>
                    <DialogDescription>
                      Esta acción eliminará todas las entradas del historial de exportaciones.
                      Esta acción no se puede deshacer.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => {}}>
                      Cancelar
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        clearHistory();
                        toast.success('Historial limpiado');
                      }}
                    >
                      Limpiar
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
          <CardDescription>
            Últimas 10 exportaciones realizadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] pr-4">
            {history.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No hay exportaciones recientes</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-start justify-between p-3 bg-gray-50 rounded-lg border"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {record.format === 'csv' ? (
                          <FileText className="h-4 w-4 text-blue-600" />
                        ) : (
                          <FileSpreadsheet className="h-4 w-4 text-green-600" />
                        )}
                        <span className="font-medium text-sm">
                          {record.format.toUpperCase()}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {record.recordCount} registros
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">
                        {new Date(record.timestamp).toLocaleString()}
                      </p>
                      {Object.keys(record.filters).length > 0 && (
                        <p className="text-xs text-gray-500">
                          Filtros aplicados: {Object.keys(record.filters).join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

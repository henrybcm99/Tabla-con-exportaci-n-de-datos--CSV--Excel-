'use client';

import { useEffect, useState } from 'react';
import { supabase, Product } from '@/lib/supabase';
import { ProductTable } from '@/components/ProductTable';
import { ExportPanel } from '@/components/ExportPanel';
import { Toaster } from '@/components/ui/sonner';
import { Database, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredData, setFilteredData] = useState<Product[]>([]);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setProducts(data || []);
      toast.success('Datos cargados correctamente');
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Error al cargar los datos', {
        description: 'No se pudieron cargar los productos desde la base de datos.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleFilteredDataChange = (data: Product[]) => {
    setFilteredData(data);
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <Database className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Tabla con exportación de datos (CSV  Excel)
                  </h1>
                </div>
              </div>
              <Button
                onClick={fetchProducts}
                variant="outline"
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Actualizar
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600">Cargando datos...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <ProductTable
                  products={products}
                  onFilteredDataChange={handleFilteredDataChange}
                />
              </div>

              <ExportPanel
                filteredData={filteredData}
                totalData={products}
                activeFilters={activeFilters}
              />
            </div>
          )}
        </div>
      </div>
      <Toaster richColors position="top-right" />
    </>
  );
}

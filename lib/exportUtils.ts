import * as XLSX from 'xlsx';
import { Product } from './supabase';

export function exportToCSV(data: Product[], filename: string = 'productos.csv') {
  const headers = ['Nombre', 'Categoría', 'Precio', 'Stock', 'Estado', 'Fecha de Creación'];

  const csvContent = [
    headers.join(','),
    ...data.map((product) =>
      [
        `"${product.name}"`,
        `"${product.category}"`,
        product.price,
        product.stock,
        `"${product.status}"`,
        `"${new Date(product.created_at).toLocaleString()}"`,
      ].join(',')
    ),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToXLSX(data: Product[], filename: string = 'productos.xlsx') {
  const worksheet = XLSX.utils.json_to_sheet(
    data.map((product) => ({
      Nombre: product.name,
      Categoría: product.category,
      Precio: product.price,
      Stock: product.stock,
      Estado: product.status,
      'Fecha de Creación': new Date(product.created_at).toLocaleString(),
    }))
  );

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Productos');

  worksheet['!cols'] = [
    { wch: 30 },
    { wch: 15 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 20 },
  ];

  XLSX.writeFile(workbook, filename);
}

export function getActiveFilters(
  searchTerm: string,
  categoryFilter: string,
  statusFilter: string
): Record<string, any> {
  const filters: Record<string, any> = {};

  if (searchTerm) {
    filters.search = searchTerm;
  }

  if (categoryFilter !== 'all') {
    filters.category = categoryFilter;
  }

  if (statusFilter !== 'all') {
    filters.status = statusFilter;
  }

  return filters;
}

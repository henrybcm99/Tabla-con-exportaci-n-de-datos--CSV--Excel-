import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ExportFormat = 'csv' | 'xlsx';

interface ExportConfig {
  format: ExportFormat;
  includeFiltered: boolean;
}

interface ExportRecord {
  id: string;
  format: ExportFormat;
  timestamp: string;
  recordCount: number;
  filters: Record<string, any>;
}

interface ExportStore {
  config: ExportConfig;
  history: ExportRecord[];
  setFormat: (format: ExportFormat) => void;
  setIncludeFiltered: (include: boolean) => void;
  addToHistory: (record: Omit<ExportRecord, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
}

export const useExportStore = create<ExportStore>()(
  persist(
    (set) => ({
      config: {
        format: 'csv',
        includeFiltered: true,
      },
      history: [],
      setFormat: (format) =>
        set((state) => ({
          config: { ...state.config, format },
        })),
      setIncludeFiltered: (includeFiltered) =>
        set((state) => ({
          config: { ...state.config, includeFiltered },
        })),
      addToHistory: (record) =>
        set((state) => ({
          history: [
            {
              ...record,
              id: Math.random().toString(36).substring(7),
              timestamp: new Date().toISOString(),
            },
            ...state.history.slice(0, 9),
          ],
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'export-storage',
    }
  )
);

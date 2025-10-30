import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ExportHistory {
  id: string;
  user_id: string | null;
  format: string;
  total_records: number;
  filters_applied: Record<string, any>;
  created_at: string;
}

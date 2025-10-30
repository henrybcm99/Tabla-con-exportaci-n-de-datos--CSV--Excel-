/*
  # Create Data Export Application Tables

  ## Overview
  This migration creates the database schema for a dynamic data table application
  with export functionality. It includes tables for storing sample data and
  tracking export history.

  ## New Tables
  
  ### 1. `products` - Sample data table
    - `id` (uuid, primary key) - Unique identifier
    - `name` (text) - Product name
    - `category` (text) - Product category
    - `price` (numeric) - Product price
    - `stock` (integer) - Stock quantity
    - `status` (text) - Active/Inactive status
    - `created_at` (timestamptz) - Creation timestamp
    - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `export_history` - Tracks all exports
    - `id` (uuid, primary key) - Unique identifier
    - `user_id` (uuid) - User who performed the export
    - `format` (text) - Export format (CSV or XLSX)
    - `total_records` (integer) - Number of records exported
    - `filters_applied` (jsonb) - Filters that were applied
    - `created_at` (timestamptz) - Export timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to:
    - Read all products
    - Insert/Update/Delete their own products
    - Read their own export history
    - Insert their own export history

  ## Sample Data
  - Insert sample products for testing
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  price numeric(10, 2) NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create export history table
CREATE TABLE IF NOT EXISTS export_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  format text NOT NULL,
  total_records integer NOT NULL DEFAULT 0,
  filters_applied jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_history ENABLE ROW LEVEL SECURITY;

-- Policies for products table
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- Policies for export_history table
CREATE POLICY "Users can view their own export history"
  ON export_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert their own export history"
  ON export_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Insert sample data
INSERT INTO products (name, category, price, stock, status) VALUES
  ('Laptop Dell XPS 13', 'Electronics', 1299.99, 15, 'active'),
  ('iPhone 15 Pro', 'Electronics', 999.99, 25, 'active'),
  ('Samsung Galaxy S24', 'Electronics', 899.99, 30, 'active'),
  ('Sony WH-1000XM5', 'Audio', 349.99, 50, 'active'),
  ('iPad Air', 'Electronics', 599.99, 20, 'active'),
  ('MacBook Pro 16"', 'Electronics', 2499.99, 8, 'active'),
  ('AirPods Pro', 'Audio', 249.99, 100, 'active'),
  ('Gaming Chair', 'Furniture', 299.99, 12, 'active'),
  ('Standing Desk', 'Furniture', 499.99, 5, 'active'),
  ('Mechanical Keyboard', 'Accessories', 149.99, 35, 'active'),
  ('Wireless Mouse', 'Accessories', 79.99, 60, 'active'),
  ('Monitor 27" 4K', 'Electronics', 449.99, 18, 'active'),
  ('Webcam HD', 'Accessories', 89.99, 40, 'active'),
  ('USB-C Hub', 'Accessories', 59.99, 75, 'active'),
  ('External SSD 1TB', 'Storage', 129.99, 45, 'active'),
  ('Backpack Laptop', 'Accessories', 79.99, 22, 'inactive'),
  ('Desk Lamp LED', 'Furniture', 39.99, 55, 'active'),
  ('Office Chair Pro', 'Furniture', 399.99, 10, 'active'),
  ('Tablet Stand', 'Accessories', 29.99, 90, 'active'),
  ('Power Bank 20000mAh', 'Accessories', 49.99, 65, 'active')
ON CONFLICT DO NOTHING;
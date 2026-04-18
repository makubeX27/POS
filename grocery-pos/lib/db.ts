import { sql } from '@vercel/postgres';

export { sql };

export type Category = {
  id: number;
  name: string;
  color: string;
  icon: string;
};

export type Product = {
  id: number;
  barcode: string;
  name: string;
  category_id: number;
  category_name?: string;
  category_color?: string;
  price: number;
  cost: number;
  stock: number;
  low_stock_threshold: number;
  unit: string;
  is_active: boolean;
};

export type CartItem = {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  discount: number;
};

export type Transaction = {
  id: number;
  transaction_number: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method: string;
  amount_tendered: number;
  change_given: number;
  cashier_name: string;
  status: string;
  created_at: string;
  items?: TransactionItem[];
};

export type TransactionItem = {
  id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  discount: number;
  subtotal: number;
};

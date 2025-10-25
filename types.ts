export type Page = 'Home' | 'Dashboard' | 'Sales' | 'Stock' | 'Reports' | 'Users';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export type PaymentMethod = 'Credit' | 'Cash' | 'Bank Transfer' | 'Cheque' | 'M-Pesa' | 'Airtel Money';

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string;
  customer: string;
  employee: string;
  items: SaleItem[];
  total: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Partial';
  paymentMethod: PaymentMethod;
}

export interface User {
  id:string;
  name: string;
  email: string;
  role: 'Admin' | 'Sales Rep';
}
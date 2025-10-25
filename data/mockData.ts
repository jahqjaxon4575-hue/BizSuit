import type { Product, Sale, User } from '../types';

export const initialProducts: Product[] = [
    { id: '1', sku: 'LP-15-BLK', name: '15" Laptop', description: 'A powerful 15-inch laptop.', purchasePrice: 800, sellingPrice: 1200, stock: 50, lowStockThreshold: 10 },
    { id: '2', sku: 'MS-WL-RED', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse.', purchasePrice: 15, sellingPrice: 25, stock: 8, lowStockThreshold: 10 },
    { id: '3', sku: 'KB-MECH-RGB', name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard.', purchasePrice: 50, sellingPrice: 75, stock: 120, lowStockThreshold: 20 },
    { id: '4', sku: 'MON-27-4K', name: '27" 4K Monitor', description: 'High-resolution 4K monitor.', purchasePrice: 250, sellingPrice: 400, stock: 30, lowStockThreshold: 5 },
];

export const initialSales: Sale[] = [
    { id: '1', invoiceNumber: 'INV-001', date: '2023-10-26', customer: 'John Doe', employee: 'Jane Smith', items: [{ productId: '1', productName: '15" Laptop', quantity: 1, price: 1200 }], total: 1200, paymentStatus: 'Paid', paymentMethod: 'Bank Transfer' },
    { id: '2', invoiceNumber: 'INV-002', date: '2023-10-25', customer: 'Alice Johnson', employee: 'Jane Smith', items: [{ productId: '2', productName: 'Wireless Mouse', quantity: 2, price: 25 }], total: 50, paymentStatus: 'Unpaid', paymentMethod: 'Credit' },
    { id: '3', invoiceNumber: 'INV-003', date: '2023-10-24', customer: 'Bob Williams', employee: 'John Appleseed', items: [{ productId: '3', productName: 'Mechanical Keyboard', quantity: 1, price: 75 }], total: 75, paymentStatus: 'Paid', paymentMethod: 'Cash' },
];

export const initialUsers: User[] = [
    { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'Admin' },
    { id: '2', name: 'Jane Smith', email: 'jane.smith@example.com', role: 'Sales Rep' },
    { id: '3', name: 'John Appleseed', email: 'john.appleseed@example.com', role: 'Sales Rep' },
];
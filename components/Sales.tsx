import React, { useState } from 'react';
import type { Sale, Product } from '../types';
import { PlusIcon, DownloadIcon } from './Icons';
import SalesModal from './SalesModal';

// Let TypeScript know about the global objects from the CDN scripts
declare const jspdf: any;
declare const autoTable: any;


interface SalesProps {
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const Sales: React.FC<SalesProps> = ({ sales, setSales, products, setProducts }) => {
  const [filter, setFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredSales = sales.filter(sale =>
    sale.invoiceNumber.toLowerCase().includes(filter.toLowerCase()) ||
    sale.customer.toLowerCase().includes(filter.toLowerCase()) ||
    sale.employee.toLowerCase().includes(filter.toLowerCase())
  );
  
  const getStatusClass = (status: 'Paid' | 'Unpaid' | 'Partial') => {
    switch (status) {
        case 'Paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'Unpaid': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        case 'Partial': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    }
  };
  
  const handleSaveSale = (newSaleData: Omit<Sale, 'id' | 'invoiceNumber' | 'date' | 'employee'>) => {
    const newSale: Sale = {
        ...newSaleData,
        id: (sales.length + 1).toString(),
        invoiceNumber: `INV-${String(sales.length + 1).padStart(3, '0')}`,
        date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
        employee: 'Jane Smith', // Mock current user
    };
    
    // Add the new sale
    setSales(prevSales => [newSale, ...prevSales]);

    // Update product stock levels
    setProducts(prevProducts => {
        const updatedProducts = [...prevProducts];
        newSale.items.forEach(item => {
            const productIndex = updatedProducts.findIndex(p => p.id === item.productId);
            if (productIndex !== -1) {
                updatedProducts[productIndex].stock -= item.quantity;
            }
        });
        return updatedProducts;
    });

    setIsModalOpen(false);
  };
  
  const handleExport = () => {
    if (typeof jspdf === 'undefined' || typeof autoTable === 'undefined') {
        alert('PDF generation library is not loaded.');
        return;
    }
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    doc.text("Sales Report", 14, 22);
    const columns = [['Invoice', 'Date', 'Customer', 'Employee', 'Total', 'Status']];
    const data = filteredSales.map(s => [
        s.invoiceNumber,
        s.date,
        s.customer,
        s.employee,
        `Ksh ${s.total.toFixed(2)}`,
        s.paymentStatus
    ]);
    autoTable(doc, { head: columns, body: data, startY: 30 });
    doc.save("sales_report.pdf");
};


  return (
    <div>
        {isModalOpen && (
            <SalesModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveSale}
                products={products}
            />
        )}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <div className="relative w-full sm:w-auto">
                <input
                    type="text"
                    placeholder="Search sales..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="pl-10 pr-4 py-2 border rounded-lg w-full sm:w-64 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path></svg>
                </div>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    <PlusIcon className="w-5 h-5" />
                    Record Sale
                </button>
                <button 
                    onClick={handleExport}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600">
                    <DownloadIcon className="w-5 h-5" />
                    Export
                </button>
            </div>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Invoice</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Customer</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Employee</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredSales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{sale.invoiceNumber}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{sale.date}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{sale.customer}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{sale.employee}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">Ksh {sale.total.toFixed(2)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(sale.paymentStatus)}`}>
                                    {sale.paymentStatus}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default Sales;
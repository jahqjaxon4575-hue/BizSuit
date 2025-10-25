
import React from 'react';
import { DownloadIcon } from './Icons';
import type { Product, Sale } from '../types';

// Let TypeScript know about the global objects from the CDN scripts
declare const jspdf: any;
declare const autoTable: any;

const generatePdf = (title: string, columns: any[][], data: any[][], filename: string) => {
    if (typeof jspdf === 'undefined' || typeof autoTable === 'undefined') {
        alert('PDF generation library is not loaded.');
        return;
    }
    const { jsPDF } = jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

    autoTable(doc, {
        head: columns,
        body: data,
        startY: 35,
        theme: 'grid',
        headStyles: { fillColor: [3, 102, 214] }, // Blue-600 color
    });

    doc.save(`${filename}.pdf`);
};

const ReportCard: React.FC<{ title: string; description: string; onGenerate: () => void }> = ({ title, description, onGenerate }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 flex flex-col justify-between">
        <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{description}</p>
        </div>
        <button 
            onClick={onGenerate}
            className="mt-4 flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <DownloadIcon className="w-5 h-5" />
            Generate & Download
        </button>
    </div>
);


interface ReportsProps {
    products: Product[];
    sales: Sale[];
}

const Reports: React.FC<ReportsProps> = ({ products, sales }) => {
  const reports = [
    { title: 'Sales by Product', description: 'Detailed report on sales performance for each product over a selected period.' },
    { title: 'Sales by Employee', description: 'Track sales performance for each employee to identify top performers.' },
    { title: 'Customer Purchase History', description: 'View the complete purchase history for any customer.' },
    { title: 'Inventory Summary', description: 'Get a snapshot of current stock levels, values, and low-stock items.' },
    { title: 'Profit & Loss Statement', description: 'Generate a P&L report to analyze profitability over a specific date range.' },
    { title: 'Credit & Payments Report', description: 'A summary of outstanding credit, payments received, and aging invoices.' }
  ];

  const handleGenerateReport = (reportTitle: string) => {
    let columns: any[][] = [];
    let data: any[][] = [];
    let filename = reportTitle.toLowerCase().replace(/ & /g, '_').replace(/ /g, '_');

    switch (reportTitle) {
        case 'Sales by Product':
            columns = [['Product Name', 'SKU', 'Quantity Sold', 'Total Revenue']];
            const productSales = sales.flatMap(s => s.items).reduce((acc, item) => {
                const product = products.find(p => p.id === item.productId);
                if (!product) return acc;

                acc[item.productId] = acc[item.productId] || { name: item.productName, sku: product.sku, quantity: 0, revenue: 0 };
                acc[item.productId].quantity += item.quantity;
                acc[item.productId].revenue += item.quantity * item.price;
                return acc;
            }, {} as any);
            data = Object.values(productSales).map((p: any) => [p.name, p.sku, p.quantity, `Ksh ${p.revenue.toFixed(2)}`]);
            break;

        case 'Sales by Employee':
            columns = [['Employee', 'Number of Sales', 'Total Revenue']];
            const employeeSales = sales.reduce((acc, sale) => {
                acc[sale.employee] = acc[sale.employee] || { name: sale.employee, salesCount: 0, revenue: 0 };
                acc[sale.employee].salesCount += 1;
                acc[sale.employee].revenue += sale.total;
                return acc;
            }, {} as any);
            data = Object.values(employeeSales).map((e: any) => [e.name, e.salesCount, `Ksh ${e.revenue.toFixed(2)}`]);
            break;

        case 'Customer Purchase History':
            columns = [['Customer', 'Invoice #', 'Date', 'Total']];
            data = sales.map(sale => [sale.customer, sale.invoiceNumber, sale.date, `Ksh ${sale.total.toFixed(2)}`]);
            break;

        case 'Inventory Summary':
            columns = [['SKU', 'Product Name', 'Stock Level', 'Buying Price', 'Selling Price', 'Stock Value (Cost)']];
            data = products.map(p => [
                p.sku,
                p.name,
                p.stock,
                `Ksh ${p.purchasePrice.toFixed(2)}`,
                `Ksh ${p.sellingPrice.toFixed(2)}`,
                `Ksh ${(p.stock * p.purchasePrice).toFixed(2)}`
            ]);
            break;

        case 'Profit & Loss Statement':
            columns = [['Invoice #', 'Date', 'Total Revenue', 'Total Cost', 'Profit']];
            data = sales.map(sale => {
                const totalRevenue = sale.total;
                const totalCost = sale.items.reduce((acc, item) => {
                    const product = products.find(p => p.id === item.productId);
                    const cost = product ? product.purchasePrice * item.quantity : 0;
                    return acc + cost;
                }, 0);
                const profit = totalRevenue - totalCost;
                return [
                    sale.invoiceNumber,
                    sale.date,
                    `Ksh ${totalRevenue.toFixed(2)}`,
                    `Ksh ${totalCost.toFixed(2)}`,
                    `Ksh ${profit.toFixed(2)}`
                ];
            });
            break;

        case 'Credit & Payments Report':
            columns = [['Invoice #', 'Customer', 'Date', 'Total Amount', 'Status']];
            const creditSales = sales.filter(s => s.paymentStatus !== 'Paid');
            data = creditSales.map(sale => [
                sale.invoiceNumber,
                sale.customer,
                sale.date,
                `Ksh ${sale.total.toFixed(2)}`,
                sale.paymentStatus
            ]);
            break;
            
        default:
            console.error('Unknown report type:', reportTitle);
            alert('This report is not yet implemented.');
            return;
    }

    if (data.length === 0) {
        alert(`No data available to generate the "${reportTitle}" report.`);
        return;
    }

    generatePdf(reportTitle, columns, data, filename);
  };

  return (
    <div>
        <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold">Generate Reports</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Select a report to generate and download as a PDF.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report, index) => (
                <ReportCard 
                    key={index} 
                    title={report.title} 
                    description={report.description}
                    onGenerate={() => handleGenerateReport(report.title)}
                />
            ))}
        </div>
    </div>
  );
};

export default Reports;
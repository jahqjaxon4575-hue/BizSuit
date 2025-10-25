import React, { useState, useEffect } from 'react';
import type { Product } from '../types';
import { CloseIcon } from './Icons';

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (productData: Omit<Product, 'id' | 'sku' | 'description' | 'lowStockThreshold'>) => void;
    product: Product | null; 
}

const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onSave, product }) => {
    const [formData, setFormData] = useState({
        name: '',
        purchasePrice: 0,
        sellingPrice: 0,
        stock: 0,
    });

    useEffect(() => {
        if (isOpen && !product) {
            setFormData({
                name: '',
                purchasePrice: 0,
                sellingPrice: 0,
                stock: 0,
            });
        }
        if (isOpen && product) {
            setFormData({
                name: product.name,
                purchasePrice: product.purchasePrice,
                sellingPrice: product.sellingPrice,
                stock: product.stock,
            });
        }
    }, [isOpen, product]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || formData.sellingPrice <= 0) {
            alert('Please provide a product name and a valid selling price.');
            return;
        }
        onSave({
            name: formData.name,
            purchasePrice: formData.purchasePrice,
            sellingPrice: formData.sellingPrice,
            stock: formData.stock
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md relative">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <h3 className="text-2xl font-bold mb-4">{product ? 'Edit Product' : 'Add New Product'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label htmlFor="purchasePrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Buying Price (Ksh)</label>
                            <input type="number" name="purchasePrice" id="purchasePrice" value={formData.purchasePrice} onChange={handleChange} min="0" step="0.01" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
                        </div>
                        <div>
                            <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Selling Price (Ksh)</label>
                            <input type="number" name="sellingPrice" id="sellingPrice" value={formData.sellingPrice} onChange={handleChange} min="0" step="0.01" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
                        </div>
                    </div>
                    <div className="mb-6">
                        <label htmlFor="stock" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Quantity in Stock</label>
                        <input type="number" name="stock" id="stock" value={formData.stock} onChange={handleChange} min="0" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">Save Product</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductModal;
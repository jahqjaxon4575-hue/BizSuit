import React, { useState, useMemo, useEffect } from 'react';
import type { Product, CartItem, Sale, SaleItem, PaymentMethod } from '../types';
import { CloseIcon, DeleteIcon, PlusIcon } from './Icons';

interface SalesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (saleData: Omit<Sale, 'id' | 'invoiceNumber' | 'date' | 'employee'>) => void;
    products: Product[];
}

const SalesModal: React.FC<SalesModalProps> = ({ isOpen, onClose, onSave, products }) => {
    const [customer, setCustomer] = useState('');
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [paymentStatus, setPaymentStatus] = useState<'Paid' | 'Unpaid' | 'Partial'>('Unpaid');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
    const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
    const [currentQuantity, setCurrentQuantity] = useState(1);

    const resetForm = () => {
        setCustomer('');
        setCartItems([]);
        setPaymentStatus('Unpaid');
        setPaymentMethod('Cash');
        setSelectedProductId(products[0]?.id || '');
        setCurrentQuantity(1);
    };

    useEffect(() => {
        if (isOpen) {
            resetForm();
        }
    }, [isOpen]);

    const handleAddItem = () => {
        if (!selectedProductId || currentQuantity <= 0) return;

        const productToAdd = products.find(p => p.id === selectedProductId);
        if (!productToAdd) return;

        const existingItemIndex = cartItems.findIndex(item => item.product.id === selectedProductId);

        if (existingItemIndex > -1) {
            const updatedCartItems = [...cartItems];
            updatedCartItems[existingItemIndex].quantity += currentQuantity;
            setCartItems(updatedCartItems);
        } else {
            setCartItems([...cartItems, { product: productToAdd, quantity: currentQuantity }]);
        }
        
        setCurrentQuantity(1);
        setSelectedProductId(products[0]?.id || '');
    };
    
    const handleRemoveItem = (productId: string) => {
        setCartItems(cartItems.filter(item => item.product.id !== productId));
    };

    const total = useMemo(() => {
        return cartItems.reduce((acc, item) => acc + item.product.sellingPrice * item.quantity, 0);
    }, [cartItems]);

    const handleSave = () => {
        if (!customer || cartItems.length === 0) {
            alert('Please provide a customer name and add at least one item.');
            return;
        }

        const saleItems: SaleItem[] = cartItems.map(item => ({
            productId: item.product.id,
            productName: item.product.name,
            quantity: item.quantity,
            price: item.product.sellingPrice,
        }));
        
        onSave({
            customer,
            items: saleItems,
            total,
            paymentStatus,
            paymentMethod,
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl relative max-h-[90vh] flex flex-col">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <h3 className="text-2xl font-bold mb-4">Record New Sale</h3>
                
                <div className="flex-grow overflow-y-auto pr-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label htmlFor="customer" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Customer Name</label>
                            <input type="text" name="customer" id="customer" value={customer} onChange={(e) => setCustomer(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method</label>
                            <select name="paymentMethod" id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                                <option>Cash</option>
                                <option>Credit</option>
                                <option>Bank Transfer</option>
                                <option>Cheque</option>
                                <option>M-Pesa</option>
                                <option>Airtel Money</option>
                            </select>
                        </div>
                    </div>
                     <div className="mb-4">
                        <label htmlFor="paymentStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Status</label>
                        <select name="paymentStatus" id="paymentStatus" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as any)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                            <option>Unpaid</option>
                            <option>Paid</option>
                            <option>Partial</option>
                        </select>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg mb-4">
                        <h4 className="font-semibold mb-2">Add Items</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                            <div className="md:col-span-2">
                                <label htmlFor="product" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product</label>
                                <select name="product" id="product" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Ksh {p.sellingPrice.toFixed(2)})</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Quantity</label>
                                <input type="number" name="quantity" id="quantity" value={currentQuantity} onChange={(e) => setCurrentQuantity(parseInt(e.target.value, 10))} min="1" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                            </div>
                        </div>
                        <button onClick={handleAddItem} className="mt-3 flex items-center justify-center gap-2 w-full md:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <PlusIcon className="w-5 h-5" /> Add Item to Sale
                        </button>
                    </div>

                    <div className="space-y-2">
                        {cartItems.map(item => (
                            <div key={item.product.id} className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
                                <div>
                                    <p className="font-semibold">{item.product.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.quantity} x Ksh {item.product.sellingPrice.toFixed(2)}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <p className="font-semibold">Ksh {(item.quantity * item.product.sellingPrice).toFixed(2)}</p>
                                    <button onClick={() => handleRemoveItem(item.product.id)} className="text-red-500 hover:text-red-700">
                                        <DeleteIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                         {cartItems.length === 0 && <p className="text-center text-gray-500 dark:text-gray-400 py-4">No items added yet.</p>}
                    </div>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
                     <div className="flex justify-end items-center mb-4">
                        <span className="text-lg font-bold">Total:</span>
                        <span className="text-2xl font-bold ml-2 text-blue-600 dark:text-blue-400">Ksh {total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600">Cancel</button>
                        <button type="button" onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">Save Sale</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SalesModal;
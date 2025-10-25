import React, { useState, useMemo } from 'react';
import type { Product, Sale, CartItem, SaleItem, PaymentMethod } from '../types';
import { PlusIcon, DeleteIcon } from './Icons';

interface POSProps {
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    sales: Sale[];
    setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
    cart: CartItem[];
    setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
}

const POS: React.FC<POSProps> = ({ products, setProducts, sales, setSales, cart, setCart }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [sendReceipt, setSendReceipt] = useState(false);

    const filteredProducts = useMemo(() => {
        if (!searchTerm) return [];
        return products.filter(p => 
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            p.sku.toLowerCase().includes(searchTerm.toLowerCase())
        ).slice(0, 5); // Limit results for performance
    }, [searchTerm, products]);

    const addToCart = (product: Product) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.product.id === product.id);
            if (existingItem) {
                return prevCart.map(item => 
                    item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { product, quantity: 1 }];
        });
        setSearchTerm('');
    };
    
    const updateQuantity = (productId: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            setCart(cart.filter(item => item.product.id !== productId));
        } else {
            setCart(cart.map(item => item.product.id === productId ? { ...item, quantity: newQuantity } : item));
        }
    };

    const removeFromCart = (productId: string) => {
        setCart(cart.filter(item => item.product.id !== productId));
    };

    const total = useMemo(() => {
        return cart.reduce((acc, item) => acc + item.product.sellingPrice * item.quantity, 0);
    }, [cart]);

    const completeSale = () => {
        if (cart.length === 0 || !customerName) {
            alert('Please add items to the cart and enter a customer name.');
            return;
        }

        // 1. Create new sale object
        const newSale: Sale = {
            id: (sales.length + 1).toString(),
            invoiceNumber: `INV-${String(sales.length + 1).padStart(3, '0')}`,
            date: new Date().toISOString().split('T')[0],
            customer: customerName,
            employee: 'Admin User', // Mocked user
            items: cart.map(item => ({
                productId: item.product.id,
                productName: item.product.name,
                quantity: item.quantity,
                price: item.product.sellingPrice,
            })),
            total,
            paymentMethod,
            paymentStatus: paymentMethod === 'Credit' ? 'Unpaid' : 'Paid',
        };

        // 2. Update sales state
        setSales(prevSales => [newSale, ...prevSales]);

        // 3. Update product stock
        setProducts(prevProducts => {
            const updatedProducts = [...prevProducts];
            cart.forEach(cartItem => {
                const productIndex = updatedProducts.findIndex(p => p.id === cartItem.product.id);
                if (productIndex > -1) {
                    updatedProducts[productIndex].stock -= cartItem.quantity;
                }
            });
            return updatedProducts;
        });
        
        // 4. Optionally handle digital receipt
        if (sendReceipt && customerPhone) {
            console.log(`Sending digital receipt to ${customerPhone}`);
            // In a real app, you would call an SMS API here.
        }

        // 5. Reset form
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        setSendReceipt(false);
        setPaymentMethod('Cash');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Left side: Search and Cart */}
            <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Point of Sale</h2>
                
                {/* Search */}
                <div className="relative mb-4">
                    <input
                        type="text"
                        placeholder="Search for products by name or SKU..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-4 pr-4 py-2 border rounded-lg bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {filteredProducts.length > 0 && (
                        <ul className="absolute z-10 w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg mt-1 shadow-lg">
                            {filteredProducts.map(p => (
                                <li key={p.id} onClick={() => addToCart(p)} className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600">
                                    {p.name} - Ksh {p.sellingPrice.toFixed(2)} (Stock: {p.stock})
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Cart */}
                <div className="space-y-2 h-64 overflow-y-auto pr-2">
                    {cart.length === 0 ? (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-4">Cart is empty</p>
                    ) : (
                        cart.map(item => (
                            <div key={item.product.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 p-2 rounded-md">
                                <div>
                                    <p className="font-semibold">{item.product.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Ksh {item.product.sellingPrice.toFixed(2)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input 
                                       type="number"
                                       value={item.quantity}
                                       onChange={e => updateQuantity(item.product.id, parseInt(e.target.value, 10) || 1)}
                                       className="w-16 text-center bg-white dark:bg-gray-700 border rounded"
                                       min="1"
                                    />
                                    <p className="font-semibold w-20 text-right">Ksh {(item.quantity * item.product.sellingPrice).toFixed(2)}</p>
                                    <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:text-red-700">
                                        <DeleteIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Right side: Payment and Total */}
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex flex-col">
                <h3 className="text-xl font-bold mb-4">Transaction Details</h3>
                
                <div className="mb-4">
                    <label htmlFor="customerName" className="block text-sm font-medium">Customer Name</label>
                    <input type="text" id="customerName" value={customerName} onChange={e => setCustomerName(e.target.value)} className="mt-1 w-full input-style" />
                </div>
                
                <div className="mb-4">
                    <label htmlFor="paymentMethod" className="block text-sm font-medium">Payment Method</label>
                    <select id="paymentMethod" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 w-full input-style">
                        <option>Cash</option>
                        <option>Credit</option>
                        <option>Bank Transfer</option>
                        <option>Cheque</option>
                        <option>M-Pesa</option>
                        <option>Airtel Money</option>
                    </select>
                </div>
                
                <div className="mb-4">
                    <label htmlFor="customerPhone" className="block text-sm font-medium">Customer Phone (for receipt)</label>
                    <input type="tel" id="customerPhone" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} className="mt-1 w-full input-style" placeholder="Optional" />
                </div>
                
                <div className="flex items-center mb-4">
                    <input type="checkbox" id="sendReceipt" checked={sendReceipt} onChange={e => setSendReceipt(e.target.checked)} className="h-4 w-4 rounded" />
                    <label htmlFor="sendReceipt" className="ml-2 block text-sm">Send Digital Receipt</label>
                </div>

                <div className="mt-auto pt-4 border-t-2 border-dashed border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xl font-bold">Total:</span>
                        <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">Ksh {total.toFixed(2)}</span>
                    </div>
                    <button 
                        onClick={completeSale}
                        disabled={cart.length === 0 || !customerName}
                        className="w-full px-4 py-3 text-lg font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed">
                        Complete Sale
                    </button>
                </div>
            </div>
            <style>{`
                .input-style {
                    padding: 8px 12px;
                    border-radius: 0.5rem;
                    background-color: transparent;
                    border: 1px solid #D1D5DB; /* gray-300 */
                }
                .dark .input-style {
                    border-color: #4B5563; /* gray-600 */
                }
                .input-style:focus {
                    outline: 2px solid transparent;
                    outline-offset: 2px;
                    --tw-ring-color: #3B82F6; /* blue-500 */
                    box-shadow: 0 0 0 2px var(--tw-ring-color);
                    border-color: #3B82F6;
                }
            `}</style>
        </div>
    );
};

export default POS;
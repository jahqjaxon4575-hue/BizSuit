import React, { useState } from 'react';
import type { Product, CartItem, Page } from '../types';
import { PlusIcon, EditIcon, DeleteIcon } from './Icons';
import ProductModal from './ProductModal';

interface StockProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  setCurrentPage: (page: Page) => void;
}

const Stock: React.FC<StockProps> = ({ products, setProducts, setCart, setCurrentPage }) => {
  const [filter, setFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(filter.toLowerCase()) ||
    product.sku.toLowerCase().includes(filter.toLowerCase())
  );
  
  const isLowStock = (product: Product) => product.stock <= product.lowStockThreshold;

  const generateSku = (productName: string) => {
    const nameParts = productName.toUpperCase().split(' ').filter(p => p);
    const prefix = nameParts.length > 1 
      ? nameParts.map(p => p[0]).join('')
      : (nameParts[0]?.substring(0, 3) || 'PRD');
    const randomNumber = String(Date.now()).slice(-4);
    return `${prefix}-${randomNumber}`;
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSaveProduct = (productData: Omit<Product, 'id' | 'sku' | 'description' | 'lowStockThreshold'>) => {
      if (editingProduct) {
        // Update existing product
        setProducts(prev => prev.map(p => 
            p.id === editingProduct.id ? { ...editingProduct, ...productData } : p
        ));
      } else {
        // Add new product
        const newProduct: Product = {
            ...productData,
            id: Date.now().toString(),
            sku: generateSku(productData.name),
            description: '', // Default description
            lowStockThreshold: 10, // Default threshold
        };
        setProducts(prevProducts => [newProduct, ...prevProducts]);
      }
      handleCloseModal();
  };
  
  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        setProducts(prev => prev.filter(p => p.id !== productId));
    }
  };
  
  const handleAddToCart = (productToAdd: Product) => {
    if (productToAdd.stock <= 0) {
      alert(`'${productToAdd.name}' is out of stock.`);
      return;
    }
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === productToAdd.id);
      if (existingItem) {
        if (existingItem.quantity >= productToAdd.stock) {
          alert(`Cannot add more '${productToAdd.name}'. Only ${productToAdd.stock} available in stock.`);
          return prevCart;
        }
        return prevCart.map(item =>
          item.product.id === productToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product: productToAdd, quantity: 1 }];
    });
    setCurrentPage('Home');
  };


  return (
    <div>
      {isModalOpen && (
        <ProductModal 
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveProduct}
          product={editingProduct}
        />
      )}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="relative w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search products..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg w-full sm:w-64 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path></svg>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
          <PlusIcon className="w-5 h-5" />
          Add Product
        </button>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">SKU</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Product Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Buying Price</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Selling Price</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Stock Level</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredProducts.map((product) => (
              <tr key={product.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${isLowStock(product) ? 'bg-red-50 dark:bg-red-900/20' : ''}`}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{product.sku}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{product.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">Ksh {product.purchasePrice.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">Ksh {product.sellingPrice.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`font-semibold ${isLowStock(product) ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                    {product.stock}
                  </span>
                  {isLowStock(product) && <span className="ml-2 text-xs text-red-600 dark:text-red-400">(Low Stock)</span>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center">
                  <button onClick={() => handleAddToCart(product)} className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 mr-3" title="Add to POS Cart">
                    <PlusIcon className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleEditProduct(product)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-3">
                    <EditIcon className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDeleteProduct(product.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">
                    <DeleteIcon className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Stock;
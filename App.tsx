import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import Sales from './components/Sales';
import Stock from './components/Stock';
import Reports from './components/Reports';
import Users from './components/Users';
import type { Page, Sale, Product, CartItem } from './types';
import Header from './components/Header';
import { initialProducts, initialSales } from './data/mockData';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('Home');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [sales, setSales] = useState<Sale[]>(initialSales);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);

  const renderPage = useCallback(() => {
    switch (currentPage) {
      case 'Home':
        return <Home products={products} setProducts={setProducts} sales={sales} setSales={setSales} cart={cart} setCart={setCart} />;
      case 'Dashboard':
        return <Dashboard sales={sales} products={products} />;
      case 'Sales':
        return <Sales sales={sales} setSales={setSales} products={products} setProducts={setProducts} />;
      case 'Stock':
        return <Stock products={products} setProducts={setProducts} setCart={setCart} setCurrentPage={setCurrentPage} />;
      case 'Reports':
        return <Reports products={products} sales={sales} />;
      case 'Users':
        return <Users />;
      default:
        return <Home products={products} setProducts={setProducts} sales={sales} setSales={setSales} cart={cart} setCart={setCart} />;
    }
  }, [currentPage, sales, products, cart]);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? 'sm:ml-64' : 'sm:ml-0'}`}>
        <Header currentPage={currentPage} toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
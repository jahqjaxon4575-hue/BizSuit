import React from 'react';
import type { Product, Sale, CartItem } from '../types';
import POS from './POS';

interface HomeProps {
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    sales: Sale[];
    setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
    cart: CartItem[];
    setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
}

const Home: React.FC<HomeProps> = ({ products, setProducts, sales, setSales, cart, setCart }) => {
  return (
    <div className="container mx-auto">
      <POS products={products} setProducts={setProducts} sales={sales} setSales={setSales} cart={cart} setCart={setCart} />
    </div>
  );
};

export default Home;
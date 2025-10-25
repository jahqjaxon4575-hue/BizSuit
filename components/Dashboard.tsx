

import React, { useState, useMemo } from 'react';
import StatCard from './StatCard';
import ProfitLossChart from './ProfitLossChart';
import type { Sale, Product } from '../types';

interface DashboardProps {
  sales: Sale[];
  products: Product[];
}

type Timeframe = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

const Dashboard: React.FC<DashboardProps> = ({ sales, products }) => {
  // Mock data, in a real app this would come from an API
  const stats = [
    { title: 'Total Sales', value: 'Ksh 125,678', change: '+12.5%', changeType: 'increase' },
    { title: 'Profit / Loss', value: 'Ksh 34,980', change: '+8.2%', changeType: 'increase' },
    { title: 'Outstanding Credit', value: 'Ksh 12,345', change: '-2.1%', changeType: 'decrease' },
    { title: 'Current Stock Value', value: 'Ksh 210,450', change: '+5.0%', changeType: 'increase' },
  ];

  const [timeframe, setTimeframe] = useState<Timeframe>('Monthly');

  const profitData = useMemo(() => {
    // Fix for line 54: Explicitly type the Map to ensure `product` is correctly typed.
    const productMap = new Map<string, Product>(products.map(p => [p.id, p]));

    const getGroupKey = (date: Date): string => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();

        switch (timeframe) {
            case 'Daily':
                return date.toISOString().split('T')[0];
            case 'Weekly':
                const firstDayOfWeek = new Date(date);
                firstDayOfWeek.setDate(day - date.getDay());
                return firstDayOfWeek.toISOString().split('T')[0];
            case 'Monthly':
                return `${year}-${String(month + 1).padStart(2, '0')}`;
            case 'Yearly':
                return `${year}`;
        }
    };

    // Fix for line 48: Type the accumulator in the reduce callback to avoid type errors.
    const profitsByTime = sales.reduce((acc: Record<string, number>, sale) => {
        const saleDate = new Date(sale.date);
        if (isNaN(saleDate.getTime())) return acc; // Skip invalid dates

        const totalCost = sale.items.reduce((cost, item) => {
            const product = productMap.get(item.productId);
            return cost + (product ? product.purchasePrice * item.quantity : 0);
        }, 0);
        const profit = sale.total - totalCost;
        
        const key = getGroupKey(saleDate);
        acc[key] = (acc[key] || 0) + profit;

        return acc;
    }, {});

    return Object.entries(profitsByTime)
        .map(([name, profit]) => ({ name, profit }))
        .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
  }, [sales, products, timeframe]);


  return (
    <div className="container mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatCard key={index} title={stat.title} value={stat.value} change={stat.change} changeType={stat.changeType as 'increase' | 'decrease'} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Profit & Loss Trends</h2>
              <div className="flex items-center bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
                {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as Timeframe[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setTimeframe(t)}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none ${
                      timeframe === t
                        ? 'bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          <ProfitLossChart data={profitData} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
import React from 'react';
import * as Recharts from 'recharts';

const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell } = Recharts;

interface ChartData {
  name: string;
  profit: number;
}

interface ProfitLossChartProps {
  data: ChartData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    const isProfit = value >= 0;
    return (
      <div className="p-2 bg-gray-700 text-white rounded-md shadow-lg border border-gray-600">
        <p className="label font-bold">{`${label}`}</p>
        <p className={`intro ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
          {isProfit ? 'Profit' : 'Loss'}: Ksh {Math.abs(value).toFixed(2)}
        </p>
      </div>
    );
  }

  return null;
};


const ProfitLossChart: React.FC<ProfitLossChartProps> = ({ data }) => {
  return (
    <div style={{ width: '100%', height: 300 }}>
       {data.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No data available for the selected period.
        </div>
      ) : (
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(107, 114, 128, 0.3)" />
          <XAxis dataKey="name" stroke="#9CA3AF" />
          <YAxis stroke="#9CA3AF" tickFormatter={(value) => `Ksh ${value}`} allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(107, 114, 128, 0.1)'}} />
          <Legend />
          <ReferenceLine y={0} stroke="#9CA3AF" strokeDasharray="3 3" />
          <Bar dataKey="profit" name="Profit / Loss">
            {
              data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#10B981' : '#EF4444'} />
              ))
            }
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      )}
    </div>
  );
};

export default ProfitLossChart;
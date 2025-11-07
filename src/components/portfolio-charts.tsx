// src/components/portfolio-charts.tsx (Simplified)
import { usePortfolioStore } from '../stores/portfolio-store';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

export const PortfolioCharts = () => {
  const { assets, getAssetsByCategory, calculateTotalValue } = usePortfolioStore();

  // Portfolio allocation by category - using any[] to bypass strict typing
  const allocationData: any[] = ['stock', 'crypto', 'etf'].map(category => {
    const categoryAssets = getAssetsByCategory(category as any);
    const totalValue = calculateTotalValue();
    const categoryValue = categoryAssets.reduce((sum: number, asset: any) => 
      sum + (asset.amount * asset.currentPrice), 0
    );
    
    return {
      name: category.toUpperCase(),
      value: categoryValue,
      percentage: totalValue > 0 ? (categoryValue / totalValue) * 100 : 0,
    };
  }).filter(item => item.value > 0);

  // Top performing assets
  const performanceData: any[] = assets.map(asset => {
    const profitLoss = ((asset.currentPrice - asset.buyPrice) / asset.buyPrice) * 100;
    return {
      symbol: asset.symbol,
      performance: profitLoss,
      value: asset.amount * asset.currentPrice,
    };
  }).sort((a: any, b: any) => b.performance - a.performance).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Allocation Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }: any) => `${name}: ${percentage?.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {allocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Value']} 
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Performance Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData}>
                  <XAxis dataKey="symbol" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => {
                      if (name === 'performance') return [`${value.toFixed(2)}%`, 'Return'];
                      return [`$${value.toFixed(2)}`, 'Value'];
                    }}
                  />
                  <Legend />
                  <Bar dataKey="performance" fill="#10b981" name="Return %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
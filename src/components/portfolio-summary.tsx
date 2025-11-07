// src/components/portfolio-summary.tsx
import { usePortfolioStore } from '../stores/portfolio-store';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';

export const PortfolioSummary = () => {
  const { 
    totalValue, 
    calculateTotalProfitLoss,
    assets 
  } = usePortfolioStore();

  const totalProfitLoss = calculateTotalProfitLoss();
  const investedValue = totalValue ;
  const profitLossPercent = investedValue > 0 ? (totalProfitLoss / investedValue) * 100 : 0;
  const isPositive = totalProfitLoss >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${totalValue.toFixed(2)}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            ${Math.abs(totalProfitLoss).toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground">
            {profitLossPercent.toFixed(2)}% overall return
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
          <PieChart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{assets.length}</div>
          <p className="text-xs text-muted-foreground">
            Across {new Set(assets.map(a => a.category)).size} categories
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Invested Value</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${investedValue.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            In {assets.length} assets
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
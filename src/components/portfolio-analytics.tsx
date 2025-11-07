// src/components/portfolio-analytics.tsx
import { usePortfolioStore } from '../stores/portfolio-store';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export const PortfolioAnalytics = () => {
  const getPortfolioMetrics = usePortfolioStore(state => state.getPortfolioMetrics);
  const metrics = getPortfolioMetrics();

  const formatPercentage = (value: number, decimals: number = 1) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(decimals)}%`;
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return value.toFixed(decimals);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Daily Return</span>
              <span className={`text-sm font-semibold ${
                metrics.dailyReturn >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(metrics.dailyReturn)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Weekly Return</span>
              <span className={`text-sm font-semibold ${
                metrics.weeklyReturn >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(metrics.weeklyReturn)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Monthly Return</span>
              <span className={`text-sm font-semibold ${
                metrics.monthlyReturn >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(metrics.monthlyReturn)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">YTD Return</span>
              <span className={`text-sm font-semibold ${
                metrics.ytdReturn >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(metrics.ytdReturn)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
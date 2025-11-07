import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/components/portfolio-charts.tsx (Simplified)
import { usePortfolioStore } from '../stores/portfolio-store';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
export const PortfolioCharts = () => {
    const { assets, getAssetsByCategory, calculateTotalValue } = usePortfolioStore();
    // Portfolio allocation by category - using any[] to bypass strict typing
    const allocationData = ['stock', 'crypto', 'etf'].map(category => {
        const categoryAssets = getAssetsByCategory(category);
        const totalValue = calculateTotalValue();
        const categoryValue = categoryAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);
        return {
            name: category.toUpperCase(),
            value: categoryValue,
            percentage: totalValue > 0 ? (categoryValue / totalValue) * 100 : 0,
        };
    }).filter(item => item.value > 0);
    // Top performing assets
    const performanceData = assets.map(asset => {
        const profitLoss = ((asset.currentPrice - asset.buyPrice) / asset.buyPrice) * 100;
        return {
            symbol: asset.symbol,
            performance: profitLoss,
            value: asset.amount * asset.currentPrice,
        };
    }).sort((a, b) => b.performance - a.performance).slice(0, 5);
    return (_jsx("div", { className: "space-y-6", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Portfolio Allocation" }) }), _jsx(CardContent, { children: _jsx("div", { className: "h-80", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(PieChart, { children: [_jsx(Pie, { data: allocationData, cx: "50%", cy: "50%", labelLine: false, label: ({ name, percentage }) => `${name}: ${percentage?.toFixed(1)}%`, outerRadius: 80, fill: "#8884d8", dataKey: "value", children: allocationData.map((entry, index) => (_jsx(Cell, { fill: COLORS[index % COLORS.length] }, `cell-${index}`))) }), _jsx(Tooltip, { formatter: (value) => [`$${value.toFixed(2)}`, 'Value'] }), _jsx(Legend, {})] }) }) }) })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Top Performers" }) }), _jsx(CardContent, { children: _jsx("div", { className: "h-80", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: performanceData, children: [_jsx(XAxis, { dataKey: "symbol" }), _jsx(YAxis, {}), _jsx(Tooltip, { formatter: (value, name) => {
                                                    if (name === 'performance')
                                                        return [`${value.toFixed(2)}%`, 'Return'];
                                                    return [`$${value.toFixed(2)}`, 'Value'];
                                                } }), _jsx(Legend, {}), _jsx(Bar, { dataKey: "performance", fill: "#10b981", name: "Return %" })] }) }) }) })] })] }) }));
};

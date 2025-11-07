import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/components/portfolio-analytics.tsx
import { usePortfolioStore } from '../stores/portfolio-store';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
export const PortfolioAnalytics = () => {
    const getPortfolioMetrics = usePortfolioStore(state => state.getPortfolioMetrics);
    const metrics = getPortfolioMetrics();
    const formatPercentage = (value, decimals = 1) => {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${value.toFixed(decimals)}%`;
    };
    const formatNumber = (value, decimals = 2) => {
        return value.toFixed(decimals);
    };
    return (_jsx("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Performance Metrics" }) }), _jsx(CardContent, { children: _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-sm font-medium", children: "Daily Return" }), _jsx("span", { className: `text-sm font-semibold ${metrics.dailyReturn >= 0 ? 'text-green-600' : 'text-red-600'}`, children: formatPercentage(metrics.dailyReturn) })] }), _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-sm font-medium", children: "Weekly Return" }), _jsx("span", { className: `text-sm font-semibold ${metrics.weeklyReturn >= 0 ? 'text-green-600' : 'text-red-600'}`, children: formatPercentage(metrics.weeklyReturn) })] }), _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-sm font-medium", children: "Monthly Return" }), _jsx("span", { className: `text-sm font-semibold ${metrics.monthlyReturn >= 0 ? 'text-green-600' : 'text-red-600'}`, children: formatPercentage(metrics.monthlyReturn) })] }), _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-sm font-medium", children: "YTD Return" }), _jsx("span", { className: `text-sm font-semibold ${metrics.ytdReturn >= 0 ? 'text-green-600' : 'text-red-600'}`, children: formatPercentage(metrics.ytdReturn) })] })] }) })] }) }));
};

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/components/assets-list.tsx
import { usePortfolioStore } from '../stores/portfolio-store';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from './ui/table';
import { Edit2, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
export const AssetsList = () => {
    const { assets, removeAsset, calculateProfitLoss, updateAsset } = usePortfolioStore();
    const handleRemove = (id) => {
        if (window.confirm('Are you sure you want to remove this asset?')) {
            removeAsset(id);
        }
    };
    const handleEdit = (id) => {
        const asset = usePortfolioStore.getState().getAsset(id);
        if (!asset)
            return;
        const newAmount = prompt('Enter new amount:', asset.amount.toString());
        if (newAmount) {
            updateAsset(id, { amount: parseFloat(newAmount) });
        }
    };
    if (assets.length === 0) {
        return (_jsx(Card, { children: _jsx(CardContent, { className: "p-6 text-center text-muted-foreground", children: "No assets in portfolio. Add your first asset to get started!" }) }));
    }
    return (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Your Assets" }) }), _jsx(CardContent, { children: _jsxs(Table, { children: [_jsx(TableHeader, { children: _jsxs(TableRow, { children: [_jsx(TableHead, { children: "Symbol" }), _jsx(TableHead, { children: "Name" }), _jsx(TableHead, { children: "Category" }), _jsx(TableHead, { children: "Amount" }), _jsx(TableHead, { children: "Buy Price" }), _jsx(TableHead, { children: "Current Price" }), _jsx(TableHead, { children: "Value" }), _jsx(TableHead, { children: "P&L" }), _jsx(TableHead, { className: "text-right", children: "Actions" })] }) }), _jsx(TableBody, { children: assets.map((asset) => {
                                const profitLoss = calculateProfitLoss(asset);
                                const profitLossPercent = ((asset.currentPrice - asset.buyPrice) / asset.buyPrice) * 100;
                                const isPositive = profitLoss >= 0;
                                const currentValue = asset.amount * asset.currentPrice;
                                return (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "font-medium", children: asset.symbol }), _jsx(TableCell, { children: asset.name }), _jsx(TableCell, { children: _jsx(Badge, { variant: "outline", className: "capitalize", children: asset.category }) }), _jsx(TableCell, { children: asset.amount }), _jsxs(TableCell, { children: ["$", asset.buyPrice.toFixed(2)] }), _jsxs(TableCell, { children: ["$", asset.currentPrice.toFixed(2)] }), _jsxs(TableCell, { children: ["$", currentValue.toFixed(2)] }), _jsx(TableCell, { children: _jsxs("div", { className: `flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`, children: [isPositive ? _jsx(TrendingUp, { size: 16 }) : _jsx(TrendingDown, { size: 16 }), _jsxs("span", { className: "font-medium", children: ["$", Math.abs(profitLoss).toFixed(2), " (", profitLossPercent.toFixed(2), "%)"] })] }) }), _jsx(TableCell, { className: "text-right", children: _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => handleEdit(asset.id), children: _jsx(Edit2, { className: "h-4 w-4" }) }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => handleRemove(asset.id), children: _jsx(Trash2, { className: "h-4 w-4" }) })] }) })] }, asset.id));
                            }) })] }) })] }));
};

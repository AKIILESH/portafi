import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/components/add-transaction-form.tsx
import { useState, useEffect } from 'react';
import { usePortfolioStore } from '../stores/portfolio-store';
import { yahooFinanceService } from '../services/yahoo-finance-service';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from './ui/select';
import { Plus, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
export const AddTransactionForm = () => {
    const { addTransaction } = usePortfolioStore();
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
        symbol: '',
        name: '',
        type: 'buy',
        amount: 0,
        price: 0,
        category: 'stock',
        date: new Date().toISOString().split('T')[0],
    });
    const [loadingPrice, setLoadingPrice] = useState(false);
    const [priceError, setPriceError] = useState(null);
    const [currentLivePrice, setCurrentLivePrice] = useState(null);
    // Helper function to get asset name
    const getAssetName = (symbol) => {
        const names = {
            AAPL: "Apple Inc.",
            GOOGL: "Alphabet Inc.",
            MSFT: "Microsoft Corp.",
            TSLA: "Tesla Inc.",
            "BTC-USD": "Bitcoin",
            "ETH-USD": "Ethereum",
            SPY: "S&P 500 ETF",
            QQQ: "NASDAQ 100 ETF",
            NVDA: "NVIDIA Corp.",
            AMZN: "Amazon.com Inc.",
            META: "Meta Platforms Inc.",
            NFLX: "Netflix Inc.",
        };
        return names[symbol] || symbol;
    };
    // Helper function to get asset category
    const getAssetCategory = (symbol) => {
        if (["BTC-USD", "ETH-USD"].includes(symbol))
            return "crypto";
        if (["SPY", "QQQ"].includes(symbol))
            return "etf";
        return "stock";
    };
    // Fetch live price when symbol changes
    useEffect(() => {
        const fetchLivePrice = async () => {
            if (!formData.symbol.trim()) {
                setCurrentLivePrice(null);
                setPriceError(null);
                return;
            }
            setLoadingPrice(true);
            setPriceError(null);
            try {
                const symbol = formData.symbol.toUpperCase();
                const priceData = await yahooFinanceService.fetchSinglePrice(symbol);
                if (priceData) {
                    setCurrentLivePrice(priceData.price);
                    // Auto-fill name and category if empty
                    if (!formData.name) {
                        setFormData(prev => ({
                            ...prev,
                            name: getAssetName(symbol),
                            category: getAssetCategory(symbol)
                        }));
                    }
                    // Auto-fill price if it's 0
                    if (formData.price === 0) {
                        setFormData(prev => ({
                            ...prev,
                            price: priceData.price
                        }));
                    }
                }
                else {
                    setPriceError(`Could not fetch price for ${symbol}`);
                    setCurrentLivePrice(null);
                }
            }
            catch (error) {
                console.error('Error fetching live price:', error);
                setPriceError('Failed to fetch live price');
                setCurrentLivePrice(null);
            }
            finally {
                setLoadingPrice(false);
            }
        };
        // Debounce the price fetch
        const timeoutId = setTimeout(fetchLivePrice, 500);
        return () => clearTimeout(timeoutId);
    }, [formData.symbol, formData.name]);
    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };
    const handleUseLivePrice = () => {
        if (currentLivePrice) {
            setFormData(prev => ({ ...prev, price: currentLivePrice }));
        }
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        // Use live price if available and manual price is 0
        const finalPrice = formData.price === 0 && currentLivePrice ? currentLivePrice : formData.price;
        addTransaction({
            ...formData,
            price: finalPrice,
        });
        setFormData({
            symbol: '',
            name: '',
            type: 'buy',
            amount: 0,
            price: 0,
            category: 'stock',
            date: new Date().toISOString().split('T')[0],
        });
        setOpen(false);
        setCurrentLivePrice(null);
        setPriceError(null);
    };
    return (_jsxs(Dialog, { open: open, onOpenChange: setOpen, children: [_jsx(DialogTrigger, { asChild: true, children: _jsxs(Button, { id: "add-transaction-dialog", className: "hidden", children: [_jsx(Plus, { className: "mr-2 h-4 w-4" }), "Add Transaction"] }) }), _jsxs(DialogContent, { className: "sm:max-w-[425px]", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Add Transaction" }), _jsx(DialogDescription, { children: "Record a new buy or sell transaction with live prices." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "type", children: "Type" }), _jsxs(Select, { value: formData.type, onValueChange: (value) => handleChange('type', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "buy", children: "Buy" }), _jsx(SelectItem, { value: "sell", children: "Sell" })] })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "category", children: "Category" }), _jsxs(Select, { value: formData.category, onValueChange: (value) => handleChange('category', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "stock", children: "Stock" }), _jsx(SelectItem, { value: "crypto", children: "Crypto" }), _jsx(SelectItem, { value: "etf", children: "ETF" })] })] })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "symbol", children: "Symbol" }), _jsxs("div", { className: "relative", children: [_jsx(Input, { id: "symbol", value: formData.symbol, onChange: (e) => handleChange('symbol', e.target.value.toUpperCase()), placeholder: "e.g., AAPL, BTC-USD", required: true }), loadingPrice && (_jsx(RefreshCw, { className: "absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" }))] }), formData.symbol && (_jsx("div", { className: "text-sm", children: loadingPrice ? (_jsx("div", { className: "text-muted-foreground", children: "Fetching live price..." })) : priceError ? (_jsxs("div", { className: "text-red-500 flex items-center gap-1", children: [_jsx(AlertCircle, { className: "w-4 h-4" }), priceError] })) : currentLivePrice ? (_jsxs("div", { className: "text-green-600 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(CheckCircle2, { className: "w-4 h-4" }), "Live: $", currentLivePrice.toFixed(2)] }), _jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: handleUseLivePrice, children: "Use Live Price" })] })) : null }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "name", children: "Name" }), _jsx(Input, { id: "name", value: formData.name, onChange: (e) => handleChange('name', e.target.value), placeholder: "e.g., Apple Inc., Bitcoin", required: true })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "amount", children: "Amount" }), _jsx(Input, { id: "amount", type: "number", value: formData.amount, onChange: (e) => handleChange('amount', parseFloat(e.target.value) || 0), min: "0", step: "0.001", required: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "price", children: "Price ($)" }), _jsx(Input, { id: "price", type: "number", value: formData.price, onChange: (e) => handleChange('price', parseFloat(e.target.value) || 0), min: "0", step: "0.01", required: true })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "date", children: "Date" }), _jsx(Input, { id: "date", type: "date", value: formData.date, onChange: (e) => handleChange('date', e.target.value), required: true })] }), _jsx(Button, { type: "submit", className: "w-full", children: "Add Transaction" })] })] })] }));
};

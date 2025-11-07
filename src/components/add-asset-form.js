import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/components/add-asset-form.tsx
import { useState, useEffect } from "react";
import { usePortfolioStore } from "../stores/portfolio-store";
import { yahooFinanceService } from "../services/yahoo-finance-service";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from "./ui/dialog";
import { Plus, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, } from "./ui/command";
// --- Helper functions ---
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
const getAssetCategory = (symbol) => {
    if (["BTC-USD", "ETH-USD"].includes(symbol))
        return "crypto";
    if (["SPY", "QQQ"].includes(symbol))
        return "etf";
    return "stock";
};
// --- Component ---
export const AddAssetForm = () => {
    const [formData, setFormData] = useState({
        symbol: "",
        name: "",
        amount: 0,
        buyPrice: 0,
        category: "stock",
    });
    const [searchQuery, setSearchQuery] = useState("");
    const [assetList, setAssetList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successCount, setSuccessCount] = useState(0);
    const { addAsset, addTransaction } = usePortfolioStore();
    // ✅ Load live prices from Yahoo Finance and Binance
    const loadRealPrices = async () => {
        setLoading(true);
        setError(null);
        setSuccessCount(0);
        const symbols = [
            "AAPL", "GOOGL", "MSFT", "TSLA",
            "BTC-USD", "ETH-USD",
            "SPY", "QQQ", "NVDA", "AMZN", "META", "NFLX",
        ];
        try {
            console.log("🔄 Fetching prices from Yahoo Finance & Binance...");
            const prices = await yahooFinanceService.fetchMultiplePrices(symbols);
            const mappedAssets = prices.map((p) => ({
                symbol: p.symbol,
                name: getAssetName(p.symbol),
                category: getAssetCategory(p.symbol),
                price: p.price,
                source: p.source,
            }));
            setAssetList(mappedAssets);
            setSuccessCount(prices.length);
            if (prices.length > 0) {
                console.log(`✅ Loaded ${prices.length}/${symbols.length} prices successfully`);
                if (prices.length < symbols.length) {
                    setError(`Loaded ${prices.length}/${symbols.length} prices (some failed)`);
                }
            }
            else {
                setError("No prices could be loaded");
            }
        }
        catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load prices';
            setError(errorMessage);
            console.error("❌ Failed to fetch prices:", err);
            setAssetList([]);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadRealPrices();
    }, []);
    // --- Filtering and form actions ---
    const filteredAssets = assetList.filter((asset) => asset.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const handleSelectAsset = (asset) => {
        setFormData({
            symbol: asset.symbol,
            name: asset.name,
            buyPrice: asset.price,
            amount: 0,
            category: asset.category,
        });
    };
    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.symbol)
            return;
        // Add to assets
        addAsset(formData);
        // Also add as a transaction
        addTransaction({
            symbol: formData.symbol,
            name: formData.name,
            type: 'buy',
            amount: formData.amount,
            price: formData.buyPrice,
            category: formData.category,
            date: new Date().toISOString(),
        });
        setFormData({ symbol: "", name: "", amount: 0, buyPrice: 0, category: "stock" });
    };
    // Get source display info - updated for Yahoo/Binance
    const getSourceInfo = (source) => {
        const sourceConfig = {
            yahoo: { color: "text-green-600", icon: "📈", label: "Yahoo Finance" },
            proxy: { color: "text-blue-600", icon: "🔄", label: "Yahoo Finance" },
            binance: { color: "text-orange-600", icon: "🪙", label: "Binance" },
        };
        return sourceConfig[source] ||
            { color: "text-gray-600", icon: "●", label: source };
    };
    // --- UI ---
    return (_jsxs(Dialog, { children: [_jsx(DialogTrigger, { asChild: true, children: _jsxs(Button, { className: "mb-6", children: [_jsx(Plus, { className: "mr-2 h-4 w-4" }), "Add New Asset"] }) }), _jsxs(DialogContent, { className: "sm:max-w-[450px]", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Add New Asset" }), _jsx(DialogDescription, { asChild: true, children: _jsxs("div", { className: "space-y-2", children: [_jsx("div", { children: "Search for an asset and enter your purchase details." }), successCount > 0 && (_jsxs("div", { className: "text-green-600 text-sm flex items-center", children: [_jsx(CheckCircle2, { className: "w-4 h-4 mr-1" }), "Loaded ", successCount, " real-time prices"] })), error && (_jsxs("div", { className: "text-red-500 text-sm flex items-center", children: [_jsx(AlertCircle, { className: "w-4 h-4 mr-1" }), error] }))] }) })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx(Label, { children: "Search Asset" }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: loadRealPrices, disabled: loading, children: [_jsx(RefreshCw, { className: `w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}` }), "Refresh"] })] }), loading ? (_jsxs("div", { className: "flex items-center justify-center p-4", children: [_jsx(RefreshCw, { className: "w-4 h-4 animate-spin mr-2" }), _jsx("span", { className: "text-sm text-muted-foreground", children: "Loading real-time prices..." })] })) : assetList.length === 0 ? (_jsxs("div", { className: "text-center p-4 text-red-500 text-sm", children: [_jsx(AlertCircle, { className: "w-4 h-4 inline mr-1" }), "No prices available. Check console for errors."] })) : (_jsxs(Command, { children: [_jsx(CommandInput, { placeholder: "Search by name or symbol...", value: searchQuery, onValueChange: setSearchQuery }), _jsxs(CommandList, { children: [_jsx(CommandEmpty, { children: "No results found." }), _jsx(CommandGroup, { heading: "Real-time Prices", children: filteredAssets.map((asset) => {
                                                            const sourceInfo = getSourceInfo(asset.source);
                                                            return (_jsx(CommandItem, { onSelect: () => handleSelectAsset(asset), children: _jsxs("div", { className: "flex justify-between w-full items-center", children: [_jsxs("div", { children: [_jsxs("div", { className: "font-medium", children: [asset.name, " (", asset.symbol, ")"] }), _jsx("div", { className: "text-xs text-muted-foreground capitalize", children: asset.category })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: `text-sm font-medium ${sourceInfo.color}`, children: ["$", asset.price.toFixed(2)] }), _jsxs("div", { className: "text-xs text-muted-foreground flex items-center justify-end", children: [_jsx("span", { className: "mr-1", children: sourceInfo.icon }), sourceInfo.label] })] })] }) }, asset.symbol));
                                                        }) })] })] }))] }), formData.symbol && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { children: "Selected Asset" }), _jsxs("div", { className: "p-2 border rounded-md", children: [_jsxs("p", { className: "font-medium", children: [formData.name, " (", formData.symbol, ")"] }), _jsxs("p", { className: "text-sm text-muted-foreground", children: ["Current Price: $", formData.buyPrice.toFixed(2)] }), _jsxs("p", { className: "text-sm capitalize text-muted-foreground", children: ["Category: ", formData.category] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "amount", children: "Amount Bought" }), _jsx(Input, { id: "amount", type: "number", value: formData.amount, onChange: (e) => handleChange("amount", parseFloat(e.target.value) || 0), min: "0", step: "0.001", required: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "buyPrice", children: "Buy Price ($)" }), _jsx(Input, { id: "buyPrice", type: "number", value: formData.buyPrice, onChange: (e) => handleChange("buyPrice", parseFloat(e.target.value) || 0), min: "0", step: "0.01", required: true })] })] }), _jsx(Button, { type: "submit", className: "w-full", children: "Add Asset" })] }))] })] })] }));
};

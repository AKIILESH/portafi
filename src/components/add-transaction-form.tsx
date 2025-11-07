// src/components/add-transaction-form.tsx
import { useState, useEffect } from 'react';
import { usePortfolioStore } from '../stores/portfolio-store';
import { yahooFinanceService } from '../services/yahoo-finance-service';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Plus, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

export const AddTransactionForm = () => {
  const { addTransaction } = usePortfolioStore();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    symbol: '',
    name: '',
    type: 'buy' as 'buy' | 'sell',
    amount: 0,
    price: 0,
    category: 'stock' as 'stock' | 'crypto' | 'etf',
    date: new Date().toISOString().split('T')[0],
  });
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [currentLivePrice, setCurrentLivePrice] = useState<number | null>(null);

  // Helper function to get asset name
  const getAssetName = (symbol: string): string => {
    const names: Record<string, string> = {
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
  const getAssetCategory = (symbol: string): 'stock' | 'crypto' | 'etf' => {
    if (["BTC-USD", "ETH-USD"].includes(symbol)) return "crypto";
    if (["SPY", "QQQ"].includes(symbol)) return "etf";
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
        } else {
          setPriceError(`Could not fetch price for ${symbol}`);
          setCurrentLivePrice(null);
        }
      } catch (error) {
        console.error('Error fetching live price:', error);
        setPriceError('Failed to fetch live price');
        setCurrentLivePrice(null);
      } finally {
        setLoadingPrice(false);
      }
    };

    // Debounce the price fetch
    const timeoutId = setTimeout(fetchLivePrice, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.symbol, formData.name]);

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleUseLivePrice = () => {
    if (currentLivePrice) {
      setFormData(prev => ({ ...prev, price: currentLivePrice }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button id="add-transaction-dialog" className="hidden">
          <Plus className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Record a new buy or sell transaction with live prices.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select value={formData.type} onValueChange={(value: 'buy' | 'sell') => handleChange('type', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value: 'stock' | 'crypto' | 'etf') => handleChange('category', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stock">Stock</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="etf">ETF</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="symbol">Symbol</Label>
            <div className="relative">
              <Input
                id="symbol"
                value={formData.symbol}
                onChange={(e) => handleChange('symbol', e.target.value.toUpperCase())}
                placeholder="e.g., AAPL, BTC-USD"
                required
              />
              {loadingPrice && (
                <RefreshCw className="absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
            
            {/* Live Price Display */}
            {formData.symbol && (
              <div className="text-sm">
                {loadingPrice ? (
                  <div className="text-muted-foreground">Fetching live price...</div>
                ) : priceError ? (
                  <div className="text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {priceError}
                  </div>
                ) : currentLivePrice ? (
                  <div className="text-green-600 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Live: ${currentLivePrice.toFixed(2)}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleUseLivePrice}
                    >
                      Use Live Price
                    </Button>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Apple Inc., Bitcoin"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
                min="0"
                step="0.001"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Add Transaction
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
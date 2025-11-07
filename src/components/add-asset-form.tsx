// src/components/add-asset-form.tsx
import { useState, useEffect } from "react"
import { usePortfolioStore } from "../stores/portfolio-store"
import type { Asset } from "../types/portfolio"
import { yahooFinanceService } from "../services/yahoo-finance-service"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { Plus, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command"

// --- Helper functions ---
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
  }
  return names[symbol] || symbol
}

const getAssetCategory = (symbol: string): Asset["category"] => {
  if (["BTC-USD", "ETH-USD"].includes(symbol)) return "crypto"
  if (["SPY", "QQQ"].includes(symbol)) return "etf"
  return "stock"
}

// Update the interface to match the service
interface AssetListItem {
  symbol: string
  name: string
  category: Asset["category"]
  price: number
  source: 'yahoo' | 'proxy' | 'binance'
}

// --- Component ---
export const AddAssetForm = () => {
  const [formData, setFormData] = useState({
    symbol: "",
    name: "",
    amount: 0,
    buyPrice: 0,
    category: "stock" as Asset["category"],
  })
  const [searchQuery, setSearchQuery] = useState("")
  const [assetList, setAssetList] = useState<AssetListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successCount, setSuccessCount] = useState<number>(0)
  const { addAsset, addTransaction } = usePortfolioStore()

  // ✅ Load live prices from Yahoo Finance and Binance
  const loadRealPrices = async () => {
    setLoading(true)
    setError(null)
    setSuccessCount(0)

    const symbols = [
      "AAPL", "GOOGL", "MSFT", "TSLA", 
      "BTC-USD", "ETH-USD",
      "SPY", "QQQ", "NVDA", "AMZN", "META", "NFLX",
    ]

    try {
      console.log("🔄 Fetching prices from Yahoo Finance & Binance...")
      const prices = await yahooFinanceService.fetchMultiplePrices(symbols)

      const mappedAssets = prices.map((p) => ({
        symbol: p.symbol,
        name: getAssetName(p.symbol),
        category: getAssetCategory(p.symbol),
        price: p.price,
        source: p.source,
      }))

      setAssetList(mappedAssets)
      setSuccessCount(prices.length)
      
      if (prices.length > 0) {
        console.log(`✅ Loaded ${prices.length}/${symbols.length} prices successfully`)
        
        if (prices.length < symbols.length) {
          setError(`Loaded ${prices.length}/${symbols.length} prices (some failed)`)
        }
      } else {
        setError("No prices could be loaded")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load prices'
      setError(errorMessage)
      console.error("❌ Failed to fetch prices:", err)
      setAssetList([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRealPrices()
  }, [])

  // --- Filtering and form actions ---
  const filteredAssets = assetList.filter(
    (asset) =>
      asset.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSelectAsset = (asset: AssetListItem) => {
    setFormData({
      symbol: asset.symbol,
      name: asset.name,
      buyPrice: asset.price,
      amount: 0,
      category: asset.category,
    })
  }

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.symbol) return
    
    // Add to assets
    addAsset(formData)
    
    // Also add as a transaction
    addTransaction({
      symbol: formData.symbol,
      name: formData.name,
      type: 'buy',
      amount: formData.amount,
      price: formData.buyPrice,
      category: formData.category,
      date: new Date().toISOString(),
    })
    
    setFormData({ symbol: "", name: "", amount: 0, buyPrice: 0, category: "stock" })
  }

  // Get source display info - updated for Yahoo/Binance
  const getSourceInfo = (source: string) => {
    const sourceConfig = {
      yahoo: { color: "text-green-600", icon: "📈", label: "Yahoo Finance" },
      proxy: { color: "text-blue-600", icon: "🔄", label: "Yahoo Finance" },
      binance: { color: "text-orange-600", icon: "🪙", label: "Binance" },
    }
    
    return sourceConfig[source as keyof typeof sourceConfig] || 
           { color: "text-gray-600", icon: "●", label: source }
  }

  // --- UI ---
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="mb-6">
          <Plus className="mr-2 h-4 w-4" />
          Add New Asset
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Add New Asset</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-2">
              <div>Search for an asset and enter your purchase details.</div>
              {successCount > 0 && (
                <div className="text-green-600 text-sm flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Loaded {successCount} real-time prices
                </div>
              )}
              {error && (
                <div className="text-red-500 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {error}
                </div>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Search Dropdown */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Search Asset</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={loadRealPrices}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center p-4">
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                <span className="text-sm text-muted-foreground">Loading real-time prices...</span>
              </div>
            ) : assetList.length === 0 ? (
              <div className="text-center p-4 text-red-500 text-sm">
                <AlertCircle className="w-4 h-4 inline mr-1" />
                No prices available. Check console for errors.
              </div>
            ) : (
              <Command>
                <CommandInput
                  placeholder="Search by name or symbol..."
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                />
                <CommandList>
                  <CommandEmpty>No results found.</CommandEmpty>
                  <CommandGroup heading="Real-time Prices">
                    {filteredAssets.map((asset) => {
                      const sourceInfo = getSourceInfo(asset.source)
                      return (
                        <CommandItem
                          key={asset.symbol}
                          onSelect={() => handleSelectAsset(asset)}
                        >
                          <div className="flex justify-between w-full items-center">
                            <div>
                              <div className="font-medium">
                                {asset.name} ({asset.symbol})
                              </div>
                              <div className="text-xs text-muted-foreground capitalize">
                                {asset.category}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className={`text-sm font-medium ${sourceInfo.color}`}>
                                ${asset.price.toFixed(2)}
                              </div>
                              <div className="text-xs text-muted-foreground flex items-center justify-end">
                                <span className="mr-1">{sourceInfo.icon}</span>
                                {sourceInfo.label}
                              </div>
                            </div>
                          </div>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            )}
          </div>

          {/* Auto-filled details */}
          {formData.symbol && (
            <>
              <div className="space-y-2">
                <Label>Selected Asset</Label>
                <div className="p-2 border rounded-md">
                  <p className="font-medium">
                    {formData.name} ({formData.symbol})
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Current Price: ${formData.buyPrice.toFixed(2)}
                  </p>
                  <p className="text-sm capitalize text-muted-foreground">
                    Category: {formData.category}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount Bought</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      handleChange("amount", parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    step="0.001"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="buyPrice">Buy Price ($)</Label>
                  <Input
                    id="buyPrice"
                    type="number"
                    value={formData.buyPrice}
                    onChange={(e) =>
                      handleChange("buyPrice", parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full">
                Add Asset
              </Button>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  )
}
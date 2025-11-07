// src/services/yahoo-finance-service.ts
export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
  source: 'yahoo' | 'proxy' | 'binance';
}

class YahooFinanceService {
  private subscribers: ((prices: PriceUpdate[]) => void)[] = [];
  private intervalId: number | null = null;
  private priceCache: Map<string, PriceUpdate> = new Map();
  private isProcessing = false;

  /** 🔹 CORS proxy URLs */
  private readonly CORS_PROXIES = [
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?',
    'https://api.codetabs.com/v1/proxy?quest='
  ];

  private getProxyUrl(url: string): string {
    return this.CORS_PROXIES[0] + encodeURIComponent(url);
  }

  /** 🔹 Fetch a single stock or crypto price */
  public async fetchSinglePrice(symbol: string): Promise<PriceUpdate> {
    console.log(`🔍 Fetching price for: ${symbol}`);

    // Handle crypto symbols with Binance
    if (symbol === 'BTC-USD' || symbol === 'ETH-USD') {
      return this.fetchBinancePrice(symbol);
    }

    // For stocks, use Yahoo Finance with proxy
    return this.fetchYahooStockPrice(symbol);
  }

  /** 🔹 Fetch stock prices from Yahoo Finance with CORS proxy */
  private async fetchYahooStockPrice(symbol: string): Promise<PriceUpdate> {
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1m&range=1d`;
    const proxyUrl = this.getProxyUrl(yahooUrl);

    try {
      console.log(`🌐 Trying Yahoo Finance via proxy for ${symbol}`);
      const response = await fetch(proxyUrl);
      
      if (!response.ok) {
        throw new Error(`Yahoo API error: ${response.status}`);
      }

      const data = await response.json();
      return this.extractYahooPrice(symbol, data, 'proxy');
    } catch (err) {
      console.error(`❌ Yahoo Finance failed for ${symbol}:`, err);
      throw new Error(`Failed to fetch ${symbol}: ${err}`);
    }
  }

  /** 🔹 Fetch crypto prices from Binance */
  private async fetchBinancePrice(symbol: string): Promise<PriceUpdate> {
    const cryptoMap: { [key: string]: string } = {
      'BTC-USD': 'BTC',
      'ETH-USD': 'ETH',
    };

    const coinSymbol = cryptoMap[symbol];
    
    try {
      console.log(`🪙 Fetching ${symbol} from Binance`);
      const response = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${coinSymbol}USDT`);
      
      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status}`);
      }

      const data = await response.json();
      const price = parseFloat(data.price);

      // Get 24h change data
      const changeResponse = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${coinSymbol}USDT`);
      let change = 0;
      let changePercent = 0;

      if (changeResponse.ok) {
        const changeData = await changeResponse.json();
        change = parseFloat(changeData.priceChange);
        changePercent = parseFloat(changeData.priceChangePercent);
      }

      const update: PriceUpdate = {
        symbol,
        price,
        change,
        changePercent,
        lastUpdated: new Date().toISOString(),
        source: 'binance'
      };

      this.priceCache.set(symbol, update);
      console.log(`✅ BINANCE: ${symbol} - $${price}`);
      return update;
    } catch (error) {
      console.error(`❌ Binance failed for ${symbol}:`, error);
      throw new Error(`Failed to fetch ${symbol} from Binance: ${error}`);
    }
  }

  /** 🔹 Extract price from Yahoo Finance response */
  private extractYahooPrice(symbol: string, data: any, source: 'yahoo' | 'proxy'): PriceUpdate {
    // Check for API errors
    if (data?.chart?.error) {
      throw new Error(data.chart.error.description || 'Yahoo API error');
    }

    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta) {
      throw new Error('Invalid Yahoo Finance response structure');
    }

    const price = meta.regularMarketPrice;
    const prevClose = meta.previousClose;

    if (!price || price === 0 || !prevClose) {
      throw new Error('Missing or invalid price data from Yahoo');
    }

    const change = price - prevClose;
    const changePercent = (change / prevClose) * 100;

    const update: PriceUpdate = {
      symbol,
      price,
      change,
      changePercent,
      lastUpdated: new Date().toISOString(),
      source,
    };

    console.log(`✅ ${source.toUpperCase()}: ${symbol} - $${price}`);
    this.priceCache.set(symbol, update);
    return update;
  }

  /** 🔹 Fetch multiple symbols - continue even if some fail */
  public async fetchMultiplePrices(symbols: string[]): Promise<PriceUpdate[]> {
    console.log(`🔄 Fetching prices for: ${symbols.join(', ')}`);
    
    const results = await Promise.allSettled(
      symbols.map((symbol) => this.fetchSinglePrice(symbol))
    );

    const prices: PriceUpdate[] = [];
    const errors: string[] = [];
    
    results.forEach((result, index) => {
      const symbol = symbols[index];
      
      if (result.status === 'fulfilled') {
        prices.push(result.value);
        console.log(`✅ ${symbol}: $${result.value.price} (${result.value.source})`);
      } else {
        const error = `Failed to fetch ${symbol}: ${result.reason}`;
        console.error(`❌ ${error}`);
        errors.push(error);
      }
    });

    // Return successful prices even if some failed
    if (prices.length === 0 && errors.length > 0) {
      throw new Error(`All price fetches failed: ${errors.join('; ')}`);
    }

    if (errors.length > 0) {
      console.warn(`⚠️ Some prices failed, but returning ${prices.length} successful ones`);
    }

    return prices;
  }

  /** 🔹 Subscribe to live updates */
  public subscribeToPrices(symbols: string[], callback: (prices: PriceUpdate[]) => void) {
    this.subscribers.push(callback);
    
    // Initial update - don't throw errors to subscribers
    this.safeBatchUpdate(symbols);

    // Update every 30 seconds
    if (!this.intervalId) {
      this.intervalId = window.setInterval(() => {
        this.safeBatchUpdate(symbols);
      }, 30000);
    }

    return () => {
      this.subscribers = this.subscribers.filter((cb) => cb !== callback);
      if (this.subscribers.length === 0 && this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
    };
  }

  /** 🔹 Safe batch update that doesn't throw */
  private async safeBatchUpdate(symbols: string[]): Promise<void> {
    if (this.isProcessing) return;

    this.isProcessing = true;
    try {
      const updates = await this.fetchMultiplePrices(symbols);
      if (updates.length > 0) {
        this.subscribers.forEach((cb) => cb(updates));
      }
    } catch (error) {
      console.error('❌ Batch update failed:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /** 🔹 Get cached price */
  getCachedPrice(symbol: string): PriceUpdate | undefined {
    return this.priceCache.get(symbol);
  }

  /** 🔹 Clear cache */
  clearCache(): void {
    console.log('🧹 Clearing price cache');
    this.priceCache.clear();
  }
}

export const yahooFinanceService = new YahooFinanceService();
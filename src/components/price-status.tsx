// src/services/real-price-service.ts
interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

class RealPriceService {
  private subscribers: ((prices: PriceUpdate[]) => void)[] = [];
  private intervalId: number | null = null;
  private priceCache: Map<string, number> = new Map();

  public async fetchSinglePrice(symbol: string): Promise<PriceUpdate | null> {
    try {
      const apiKey = 'T4143VBTWFUDR73F';
      const response = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`
      );
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data['Global Quote']) {
        const quote = data['Global Quote'];
        return {
          symbol: quote['01. symbol'],
          price: parseFloat(quote['05. price']),
          change: parseFloat(quote['09. change']),
          changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
        };
      } else if (data['Note']) {
        console.warn('Alpha Vantage API rate limit reached:', data['Note']);
        throw new Error('API rate limit reached');
      } else if (data['Error Message']) {
        console.error('Alpha Vantage API error:', data['Error Message']);
        throw new Error(data['Error Message']);
      }
      
      throw new Error('Invalid API response');
    } catch (error) {
      console.error(`Failed to fetch price for ${symbol}:`, error);
      throw error;
    }
  }

  subscribeToPrices(symbols: string[], callback: (prices: PriceUpdate[]) => void) {
    this.subscribers.push(callback);
    
    // Initial update
    this.updatePrices(symbols);
    
    // Start updates if not already running
    if (!this.intervalId) {
      this.intervalId = window.setInterval(() => this.updatePrices(symbols), 60000);
    }

    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
      if (this.subscribers.length === 0 && this.intervalId) {
        window.clearInterval(this.intervalId);
        this.intervalId = null;
      }
    };
  }

  private async updatePrices(symbols: string[]) {
    try {
      const updates: PriceUpdate[] = []; // Explicitly type the array
      
      for (const symbol of symbols) {
        try {
          const priceData = await this.fetchSinglePrice(symbol);
          if (priceData) {
            updates.push(priceData);
            this.priceCache.set(symbol, priceData.price);
          }
        } catch (error) {
          console.error(`Error fetching price for ${symbol}:`, error);
          const cachedPrice = this.priceCache.get(symbol);
          if (cachedPrice) {
            updates.push(this.createPriceUpdate(symbol, cachedPrice));
          } else {
            updates.push(this.getMockPriceUpdate(symbol));
          }
        }
      }
      
      this.subscribers.forEach(callback => callback(updates));
    } catch (error) {
      console.error('Error updating prices:', error);
      const updates: PriceUpdate[] = symbols.map(symbol => this.getMockPriceUpdate(symbol));
      this.subscribers.forEach(callback => callback(updates));
    }
  }

  private createPriceUpdate(symbol: string, price: number): PriceUpdate {
    return {
      symbol,
      price,
      change: 0,
      changePercent: 0,
    };
  }

  private getMockPriceUpdate(symbol: string): PriceUpdate {
    const basePrices: { [key: string]: number } = {
      'AAPL': 185.43, 'GOOGL': 138.21, 'MSFT': 374.51, 'TSLA': 248.42,
      'BTC': 43422.50, 'ETH': 2285.75, 'SPY': 456.78, 'QQQ': 389.12,
    };

    const currentPrice = basePrices[symbol] || 100;
    const changePercent = (Math.random() - 0.5) * 2;
    const newPrice = currentPrice * (1 + changePercent / 100);
    const change = newPrice - currentPrice;

    return {
      symbol,
      price: Number(newPrice.toFixed(2)),
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
    };
  }

  async fetchPrices(symbols: string[]): Promise<PriceUpdate[]> {
    const prices: PriceUpdate[] = [];
    
    for (const symbol of symbols) {
      try {
        const priceData = await this.fetchSinglePrice(symbol);
        if (priceData) {
          prices.push(priceData);
          this.priceCache.set(symbol, priceData.price);
        }
      } catch (error) {
        console.error(`Failed to fetch price for ${symbol}:`, error);
        prices.push(this.getMockPriceUpdate(symbol));
      }
    }
    
    return prices;
  }

  getCachedPrice(symbol: string): number | undefined {
    return this.priceCache.get(symbol);
  }

  async preloadCommonPrices() {
    const commonSymbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'SPY', 'QQQ'];
    try {
      await this.fetchPrices(commonSymbols);
      console.log('Preloaded prices for common symbols');
    } catch (error) {
      console.error('Failed to preload common prices:', error);
    }
  }
}

export const realPriceService = new RealPriceService();
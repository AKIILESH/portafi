// src/services/price-service.ts
import type { PriceUpdate } from '../types/portfolio';

// Mock API service - Replace with real API like Alpha Vantage, Yahoo Finance, etc.
class PriceService {
  private subscribers: ((prices: PriceUpdate[]) => void)[] = [];
  private intervalId: number | null = null; // Changed from NodeJS.Timeout to number

  // Mock price data - In real app, fetch from API
  private mockPrices: { [symbol: string]: number } = {
    'AAPL': 185.43,
    'GOOGL': 138.21,
    'MSFT': 374.51,
    'TSLA': 248.42,
    'BTC': 43422.50,
    'ETH': 2285.75,
    'SPY': 456.78,
    'QQQ': 389.12,
  };

  subscribeToPrices(symbols: string[], callback: (prices: PriceUpdate[]) => void) {
    this.subscribers.push(callback);
    
    // Initial update
    this.updatePrices(symbols);
    
    // Start updates if not already running
    if (!this.intervalId) {
      this.intervalId = window.setInterval(() => this.updatePrices(symbols), 5000); // Use window.setInterval
    }

    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
      if (this.subscribers.length === 0 && this.intervalId) {
        window.clearInterval(this.intervalId); // Use window.clearInterval
        this.intervalId = null;
      }
    };
  }

  private updatePrices(symbols: string[]) {
    const updates: PriceUpdate[] = symbols.map(symbol => {
      const currentPrice = this.mockPrices[symbol] || 100;
      // Simulate price movement (±2%)
      const changePercent = (Math.random() - 0.5) * 4;
      const newPrice = currentPrice * (1 + changePercent / 100);
      const change = newPrice - currentPrice;
      
      // Update mock price
      this.mockPrices[symbol] = newPrice;

      return {
        symbol,
        price: Number(newPrice.toFixed(2)),
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
      };
    });

    // Notify all subscribers
    this.subscribers.forEach(callback => callback(updates));
  }

  // Fetch current prices (one-time)
  async fetchPrices(symbols: string[]): Promise<PriceUpdate[]> {
    return symbols.map(symbol => {
      const price = this.mockPrices[symbol] || 100;
      return {
        symbol,
        price,
        change: 0,
        changePercent: 0,
      };
    });
  }

  // Add a method to manually update specific symbols (for testing)
  setMockPrice(symbol: string, price: number) {
    this.mockPrices[symbol] = price;
  }

  // Get current mock prices (for debugging)
  getMockPrices() {
    return { ...this.mockPrices };
  }
}

export const priceService = new PriceService();
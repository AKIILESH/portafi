// src/types/portfolio.ts
export interface Transaction {
  id: string;
  symbol: string;
  name: string;
  type: 'buy' | 'sell';
  amount: number;
  price: number;
  total: number;
  date: string;
  category: Asset['category'];
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  amount: number;
  buyPrice: number;
  currentPrice: number;
  category: 'stock' | 'crypto' | 'etf';
  lastUpdated: string;
}

export interface Portfolio {
  assets: Asset[];
  totalValue: number;
  transactions: Transaction[];
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}


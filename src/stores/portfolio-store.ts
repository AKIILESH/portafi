// src/stores/portfolio-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type Asset, type Portfolio, type Transaction } from './../types/portfolio';
import { AnalyticsService } from '../services/analytics-service';

interface PortfolioState extends Portfolio {
  // CREATE
  addAsset: (asset: Omit<Asset, 'id' | 'currentPrice' | 'lastUpdated'>) => void;
  
  // READ
  getAsset: (id: string) => Asset | undefined;
  getAssetsByCategory: (category: Asset['category']) => Asset[];
  
  // UPDATE
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  updateAssetPrice: (symbol: string, price: number) => void;
  updatePrices: (updates: { symbol: string; price: number }[]) => void;
  
  // DELETE
  removeAsset: (id: string) => void;
  
  // Calculations
  calculateTotalValue: () => number;
  calculateProfitLoss: (asset: Asset) => number;
  calculateTotalProfitLoss: () => number;
  getPortfolioMetrics: () => ReturnType<typeof AnalyticsService.calculatePortfolioMetrics>;

  // Transaction methods
  addTransaction: (transaction: Omit<Transaction, 'id' | 'total'>) => void;
  getTransactions: () => Transaction[];
  getTransactionsBySymbol: (symbol: string) => Transaction[];
  getTransactionsByType: (type: Transaction['type']) => Transaction[];
  getTransactionsByDateRange: (startDate: string, endDate: string) => Transaction[];
  deleteTransaction: (id: string) => void;
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      assets: [],
      cashBalance: 0,
      totalValue: 0,
      transactions: [],

      // CREATE - Add new asset
      addAsset: (newAsset) => set((state) => {
        const asset: Asset = {
          ...newAsset,
          id: Math.random().toString(36).substr(2, 9),
          currentPrice: newAsset.buyPrice,
          lastUpdated: new Date().toISOString(),
        };

        const updatedAssets = [...state.assets, asset];
        const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

        return {
          assets: updatedAssets,
          totalValue,
        };
      }),

      // READ - Get asset by ID
      getAsset: (id) => {
        return get().assets.find(asset => asset.id === id);
      },

      // READ - Get assets by category
      getAssetsByCategory: (category) => {
        return get().assets.filter(asset => asset.category === category);
      },

      // UPDATE - Modify asset
      updateAsset: (id, updates) => set((state) => {
        const updatedAssets = state.assets.map(asset =>
          asset.id === id ? { ...asset, ...updates } : asset
        );

        const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

        return {
          assets: updatedAssets,
          totalValue,
        };
      }),

      // UPDATE - Update single asset price
      updateAssetPrice: (symbol, price) => set((state) => {
        const updatedAssets = state.assets.map(asset =>
          asset.symbol === symbol 
            ? { 
                ...asset, 
                currentPrice: price, 
                lastUpdated: new Date().toISOString() 
              }
            : asset
        );

        const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

        return {
          assets: updatedAssets,
          totalValue,
        };
      }),

      // UPDATE - Batch update prices
      updatePrices: (updates) => set((state) => {
        const priceMap = new Map(updates.map(update => [update.symbol, update.price]));
        const now = new Date().toISOString();

        const updatedAssets = state.assets.map(asset => {
          const newPrice = priceMap.get(asset.symbol);
          return newPrice 
            ? { ...asset, currentPrice: newPrice, lastUpdated: now }
            : asset;
        });

        const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

        return {
          assets: updatedAssets,
          totalValue,
        };
      }),

      // DELETE - Remove asset
      removeAsset: (id) => set((state) => {
        const assetToRemove = state.assets.find(asset => asset.id === id);
        if (!assetToRemove) return state;

        const updatedAssets = state.assets.filter(asset => asset.id !== id);
        const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

        return {
          assets: updatedAssets,
          totalValue,
        };
      }),

      // Calculate total portfolio value
      calculateTotalValue: () => {
        const state = get();
        return state.assets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);
      },

      // Calculate profit/loss for single asset
      calculateProfitLoss: (asset) => {
        return (asset.currentPrice - asset.buyPrice) * asset.amount;
      },

      // Calculate total profit/loss
      calculateTotalProfitLoss: () => {
        const state = get();
        return state.assets.reduce((sum, asset) => 
          sum + ((asset.currentPrice - asset.buyPrice) * asset.amount), 0
        );
      },

      getPortfolioMetrics: () => {
        const state = get();
        return AnalyticsService.calculatePortfolioMetrics(state.assets, state.totalValue);
      },

      // ADD TRANSACTION
      addTransaction: (transactionData) => set((state) => {
        const transaction: Transaction = {
          ...transactionData,
          id: Math.random().toString(36).substr(2, 9),
          total: transactionData.amount * transactionData.price,
          date: transactionData.date || new Date().toISOString(),
        };

        // For BUY transactions - always add/update assets
        if (transaction.type === 'buy') {
          const existingAsset = state.assets.find(asset => 
            asset.symbol === transaction.symbol && asset.category === transaction.category
          );
          
          if (existingAsset) {
            // Update existing asset - calculate weighted average buy price
            const totalAmount = existingAsset.amount + transaction.amount;
            const totalCost = (existingAsset.amount * existingAsset.buyPrice) + (transaction.amount * transaction.price);
            const averageBuyPrice = totalCost / totalAmount;

            const updatedAssets = state.assets.map(asset =>
              asset.id === existingAsset.id
                ? {
                    ...asset,
                    amount: totalAmount,
                    buyPrice: averageBuyPrice,
                    // Keep current price if it exists, otherwise use transaction price
                    currentPrice: asset.currentPrice || transaction.price,
                    lastUpdated: new Date().toISOString(),
                  }
                : asset
            );
            
            const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

            return {
              transactions: [...state.transactions, transaction],
              assets: updatedAssets,
              totalValue,
            };
          } else {
            // Add new asset for buy transaction
            const newAsset: Asset = {
              id: Math.random().toString(36).substr(2, 9),
              symbol: transaction.symbol,
              name: transaction.name,
              amount: transaction.amount,
              buyPrice: transaction.price,
              currentPrice: transaction.price, // Set current price same as buy price initially
              category: transaction.category,
              lastUpdated: new Date().toISOString(),
            };

            const updatedAssets = [...state.assets, newAsset];
            const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

            return {
              transactions: [...state.transactions, transaction],
              assets: updatedAssets,
              totalValue,
            };
          }
        } 
        // For SELL transactions - only reduce amount if asset exists
        else if (transaction.type === 'sell') {
          const existingAsset = state.assets.find(asset => 
            asset.symbol === transaction.symbol && asset.category === transaction.category
          );
          
          if (existingAsset) {
            if (existingAsset.amount >= transaction.amount) {
              const updatedAssets = state.assets.map(asset =>
                asset.id === existingAsset.id
                  ? { 
                      ...asset, 
                      amount: asset.amount - transaction.amount,
                      lastUpdated: new Date().toISOString()
                    }
                  : asset
              ).filter(asset => asset.amount > 0); // Remove assets with 0 amount

              const totalValue = updatedAssets.reduce((sum, asset) => sum + (asset.amount * asset.currentPrice), 0);

              return {
                transactions: [...state.transactions, transaction],
                assets: updatedAssets,
                totalValue,
              };
            } else {
              // Not enough assets to sell - just record transaction without affecting assets
              console.warn(`Not enough ${transaction.symbol} to sell. Available: ${existingAsset.amount}, Trying to sell: ${transaction.amount}`);
              return {
                transactions: [...state.transactions, transaction],
              };
            }
          } else {
            // No asset found for sell transaction - just record the transaction
            console.warn(`No asset found for symbol: ${transaction.symbol}`);
            return {
              transactions: [...state.transactions, transaction],
            };
          }
        }

        // For any other case, just add the transaction
        return {
          transactions: [...state.transactions, transaction],
        };
      }),

      // GET ALL TRANSACTIONS
      getTransactions: () => {
        return get().transactions;
      },

      // GET TRANSACTIONS BY SYMBOL
      getTransactionsBySymbol: (symbol) => {
        return get().transactions.filter(transaction => transaction.symbol === symbol);
      },

      // GET TRANSACTIONS BY TYPE
      getTransactionsByType: (type) => {
        return get().transactions.filter(transaction => transaction.type === type);
      },

      // GET TRANSACTIONS BY DATE RANGE
      getTransactionsByDateRange: (startDate, endDate) => {
        return get().transactions.filter(transaction => 
          transaction.date >= startDate && transaction.date <= endDate
        );
      },

      // DELETE TRANSACTION
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter(transaction => transaction.id !== id)
      })),
    }),
    {
      name: 'portfolio-storage',
    }
  )
);
// src/components/price-updater.tsx
import { useEffect, useCallback } from 'react';
import { usePortfolioStore } from '../stores/portfolio-store';
import { yahooFinanceService } from '../services/yahoo-finance-service';
import type { PriceUpdate } from '../services/yahoo-finance-service';

export const PriceUpdater = () => {
  const { assets, updatePrices } = usePortfolioStore();

  const handlePriceUpdates = useCallback((updates: PriceUpdate[]) => {
    console.log('📈 Price updates received:', updates);
    const priceUpdates = updates.map(update => ({
      symbol: update.symbol,
      price: update.price,
    }));
    updatePrices(priceUpdates);
  }, [updatePrices]);

  useEffect(() => {
    const symbols = assets.map(asset => asset.symbol);
    
    if (symbols.length === 0) return;

    console.log('🔔 Subscribing to price updates for:', symbols);
    const unsubscribe = yahooFinanceService.subscribeToPrices(symbols, handlePriceUpdates);

    return unsubscribe;
  }, [assets.map(asset => asset.symbol).join(','), handlePriceUpdates]);

  return null;
};
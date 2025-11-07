// src/hooks/use-real-prices.ts
import { useEffect, useState } from 'react';
import { realPriceService } from '../services/real-price-service';
export const useRealPrices = (symbols) => {
    const [prices, setPrices] = useState(new Map());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        setLoading(true);
        // Initial fetch
        realPriceService.fetchPrices(symbols)
            .then(updates => {
            const priceMap = new Map();
            updates.forEach(update => {
                priceMap.set(update.symbol, update.price);
            });
            setPrices(priceMap);
            setLoading(false);
        })
            .catch(err => {
            setError(err.message);
            setLoading(false);
        });
        // Subscribe to updates
        const unsubscribe = realPriceService.subscribeToPrices(symbols, (updates) => {
            const priceMap = new Map();
            updates.forEach(update => {
                priceMap.set(update.symbol, update.price);
            });
            setPrices(priceMap);
        });
        return unsubscribe;
    }, [symbols.join(',')]);
    return { prices, loading, error };
};

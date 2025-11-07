// src/hooks/use-stock-data.ts
import { useGetStockQuote } from '../api/generated';

export const useStockData = () => {
  // For single symbol
  const useSingleStock = (symbol: string) => {
    const params = {
      function: 'GLOBAL_QUOTE' as const,
      symbol: symbol,
      apikey: 'dummy', // Will be overridden by customInstance
    };

    // Use the second overload signature (without initialData)
    return useGetStockQuote(params, {
      query: {
        enabled: !!symbol,
        refetchInterval: 30000,
        staleTime: 25000,
        retry: 2,
      },
    });
  };

  return {
    useSingleStock,
  };
};

// Helper to transform API response to our format
export const transformStockData = (apiData: any) => {
  if (apiData?.['Global Quote']) {
    const quote = apiData['Global Quote'];
    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      previousClose: parseFloat(quote['08. previous close']),
    };
  }
  return null;
};

// Simple hook for direct usage
export const useLiveStockPrice = (symbol: string) => {
  const { useSingleStock } = useStockData();
  const query = useSingleStock(symbol);
  
  return {
    data: query.data ? transformStockData(query.data) : null,
    isLoading: query.isLoading,
    error: query.error,
    isError: query.isError,
    refetch: query.refetch,
  };
};
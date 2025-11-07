class UniversalPriceService {
    subscribers = [];
    intervalId = null;
    priceCache = new Map();
    isProcessing = false;
    // API Keys (use demo keys for now)
    API_KEYS = {
        twelvedata: 'demo',
        financialmodelingprep: 'demo',
        alphavantage: 'T4143VBTWFUDR73F' // Your existing key
    };
    /** 🔹 Fetch a single stock or crypto price */
    async fetchSinglePrice(symbol) {
        console.log(`🔍 Fetching price for: ${symbol}`);
        // Handle crypto symbols with Binance (this works!)
        if (symbol === 'BTC-USD' || symbol === 'ETH-USD') {
            return this.fetchBinancePrice(symbol);
        }
        // For stocks, try multiple APIs
        return this.fetchStockPrice(symbol);
    }
    /** 🔹 Fetch crypto prices from Binance */
    async fetchBinancePrice(symbol) {
        const cryptoMap = {
            'BTC-USD': 'BTC',
            'ETH-USD': 'ETH',
        };
        const coinSymbol = cryptoMap[symbol];
        const response = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${coinSymbol}USDT`);
        if (!response.ok) {
            throw new Error(`Binance API error: ${response.status}`);
        }
        const data = await response.json();
        const price = parseFloat(data.price);
        // Get 24h change for crypto
        const ticker24h = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${coinSymbol}USDT`);
        let change = 0;
        let changePercent = 0;
        if (ticker24h.ok) {
            const changeData = await ticker24h.json();
            change = parseFloat(changeData.priceChange);
            changePercent = parseFloat(changeData.priceChangePercent);
        }
        const update = {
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
    }
    /** 🔹 Fetch stock prices with multiple fallback APIs */
    async fetchStockPrice(symbol) {
        const endpoints = [
            // Twelve Data API
            {
                url: `https://api.twelvedata.com/price?symbol=${symbol}&apikey=${this.API_KEYS.twelvedata}`,
                parser: (data) => data.price ? parseFloat(data.price) : null
            },
            // Financial Modeling Prep
            {
                url: `https://financialmodelingprep.com/api/v3/quote/${symbol}?apikey=${this.API_KEYS.financialmodelingprep}`,
                parser: (data) => data[0]?.price || null
            },
            // Alpha Vantage (your existing key)
            {
                url: `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.API_KEYS.alphavantage}`,
                parser: (data) => data['Global Quote']?.['05. price'] ? parseFloat(data['Global Quote']['05. price']) : null
            }
        ];
        for (const endpoint of endpoints) {
            try {
                console.log(`🌐 Trying ${endpoint.url.split('/')[2]} for ${symbol}`);
                const response = await fetch(endpoint.url);
                if (!response.ok)
                    continue;
                const data = await response.json();
                const price = endpoint.parser(data);
                if (price && price > 0) {
                    const update = {
                        symbol,
                        price,
                        change: 0, // Simple APIs don't always provide change data
                        changePercent: 0,
                        lastUpdated: new Date().toISOString(),
                        source: endpoint.url.includes('twelvedata') ? 'twelvedata' :
                            endpoint.url.includes('financialmodelingprep') ? 'financialmodelingprep' : 'alphavantage'
                    };
                    this.priceCache.set(symbol, update);
                    console.log(`✅ ${update.source.toUpperCase()}: ${symbol} - $${price}`);
                    return update;
                }
            }
            catch (error) {
                console.warn(`❌ ${endpoint.url.split('/')[2]} failed for ${symbol}:`, error);
                continue;
            }
        }
        throw new Error(`All stock APIs failed for ${symbol}`);
    }
    /** 🔹 Fetch multiple symbols - continue even if some fail */
    async fetchMultiplePrices(symbols) {
        console.log(`🔄 Fetching prices for: ${symbols.join(', ')}`);
        const results = await Promise.allSettled(symbols.map((symbol) => this.fetchSinglePrice(symbol)));
        const prices = [];
        results.forEach((result, index) => {
            const symbol = symbols[index];
            if (result.status === 'fulfilled') {
                prices.push(result.value);
            }
            else {
                console.error(`❌ Failed to fetch ${symbol}:`, result.reason);
            }
        });
        if (prices.length === 0) {
            throw new Error('No prices could be loaded from any API');
        }
        console.log(`✅ Loaded ${prices.length}/${symbols.length} prices`);
        return prices;
    }
    /** 🔹 Subscribe to live updates */
    subscribeToPrices(symbols, callback) {
        this.subscribers.push(callback);
        // Initial update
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
    async safeBatchUpdate(symbols) {
        if (this.isProcessing)
            return;
        this.isProcessing = true;
        try {
            const updates = await this.fetchMultiplePrices(symbols);
            if (updates.length > 0) {
                this.subscribers.forEach((cb) => cb(updates));
            }
        }
        catch (error) {
            console.error('❌ Batch update failed:', error);
        }
        finally {
            this.isProcessing = false;
        }
    }
    /** 🔹 Get cached price */
    getCachedPrice(symbol) {
        return this.priceCache.get(symbol);
    }
    /** 🔹 Clear cache */
    clearCache() {
        console.log('🧹 Clearing price cache');
        this.priceCache.clear();
    }
}
export const universalPriceService = new UniversalPriceService();

export class AnalyticsService {
    // Mock historical data - in real app, fetch from API
    static mockHistoricalData = {
        'AAPL': { daily: 0.023, weekly: -0.012, monthly: 0.058, ytd: 0.154 },
        'GOOGL': { daily: 0.015, weekly: -0.008, monthly: 0.042, ytd: 0.128 },
        'MSFT': { daily: 0.018, weekly: 0.005, monthly: 0.065, ytd: 0.189 },
        'TSLA': { daily: -0.012, weekly: -0.045, monthly: -0.023, ytd: 0.067 },
        'BTC': { daily: 0.034, weekly: 0.087, monthly: 0.156, ytd: 0.234 },
        'ETH': { daily: 0.028, weekly: 0.065, monthly: 0.134, ytd: 0.198 },
        'SPY': { daily: 0.008, weekly: 0.012, monthly: 0.045, ytd: 0.123 },
        'QQQ': { daily: 0.011, weekly: 0.018, monthly: 0.067, ytd: 0.156 },
    };
    // Calculate weighted portfolio returns
    static calculatePortfolioMetrics(assets, totalPortfolioValue) {
        if (assets.length === 0 || totalPortfolioValue === 0) {
            return this.getDefaultMetrics();
        }
        // Calculate weighted returns based on asset allocation
        let dailyReturn = 0;
        let weeklyReturn = 0;
        let monthlyReturn = 0;
        let ytdReturn = 0;
        assets.forEach(asset => {
            const assetValue = asset.amount * asset.currentPrice;
            const weight = assetValue / totalPortfolioValue;
            const assetMetrics = this.mockHistoricalData[asset.symbol] ||
                { daily: 0, weekly: 0, monthly: 0, ytd: 0 };
            dailyReturn += assetMetrics.daily * weight;
            weeklyReturn += assetMetrics.weekly * weight;
            monthlyReturn += assetMetrics.monthly * weight;
            ytdReturn += assetMetrics.ytd * weight;
        });
        // Calculate risk metrics
        const volatility30d = this.calculateVolatility(assets, totalPortfolioValue);
        const sharpeRatio = this.calculateSharpeRatio(dailyReturn, volatility30d);
        const maxDrawdown = this.calculateMaxDrawdown(assets);
        const beta = this.calculateBeta(assets, totalPortfolioValue);
        return {
            dailyReturn: dailyReturn * 100, // Convert to percentage
            weeklyReturn: weeklyReturn * 100,
            monthlyReturn: monthlyReturn * 100,
            ytdReturn: ytdReturn * 100,
            volatility30d: volatility30d * 100,
            sharpeRatio,
            maxDrawdown: maxDrawdown * 100,
            beta,
        };
    }
    static calculateVolatility(assets, totalValue) {
        // Simplified volatility calculation based on asset weights and mock volatilities
        const assetVolatilities = {
            'AAPL': 0.22, 'GOOGL': 0.25, 'MSFT': 0.18, 'TSLA': 0.45,
            'BTC': 0.65, 'ETH': 0.72, 'SPY': 0.15, 'QQQ': 0.18
        };
        let portfolioVolatility = 0;
        assets.forEach(asset => {
            const weight = (asset.amount * asset.currentPrice) / totalValue;
            const volatility = assetVolatilities[asset.symbol] || 0.20;
            portfolioVolatility += Math.pow(weight * volatility, 2);
        });
        return Math.sqrt(portfolioVolatility);
    }
    static calculateSharpeRatio(dailyReturn, volatility) {
        const riskFreeRate = 0.0001; // Approximate daily risk-free rate (~3.65% annual)
        return volatility > 0 ? (dailyReturn - riskFreeRate) / volatility : 0;
    }
    static calculateMaxDrawdown(assets) {
        // Mock max drawdown calculation
        const maxDrawdowns = {
            'AAPL': 0.12, 'GOOGL': 0.15, 'MSFT': 0.08, 'TSLA': 0.35,
            'BTC': 0.45, 'ETH': 0.52, 'SPY': 0.07, 'QQQ': 0.09
        };
        let maxPortfolioDrawdown = 0;
        assets.forEach(asset => {
            const drawdown = maxDrawdowns[asset.symbol] || 0.10;
            maxPortfolioDrawdown = Math.max(maxPortfolioDrawdown, drawdown);
        });
        return maxPortfolioDrawdown;
    }
    static calculateBeta(assets, totalValue) {
        // Beta relative to S&P 500
        const assetBetas = {
            'AAPL': 1.15, 'GOOGL': 1.05, 'MSFT': 0.95, 'TSLA': 1.85,
            'BTC': 2.10, 'ETH': 2.35, 'SPY': 1.00, 'QQQ': 1.08
        };
        let portfolioBeta = 0;
        assets.forEach(asset => {
            const weight = (asset.amount * asset.currentPrice) / totalValue;
            const beta = assetBetas[asset.symbol] || 1.00;
            portfolioBeta += weight * beta;
        });
        return portfolioBeta;
    }
    static getDefaultMetrics() {
        return {
            dailyReturn: 0,
            weeklyReturn: 0,
            monthlyReturn: 0,
            ytdReturn: 0,
            volatility30d: 0,
            sharpeRatio: 0,
            maxDrawdown: 0,
            beta: 1.0,
        };
    }
}

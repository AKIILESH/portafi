// src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { PortfolioTracker } from './components/portfolio-tracker';
import { PriceUpdater } from './components/price-updater';
import { TransactionsPage } from './components/transactions-page';
import { AddTransactionForm } from './components/add-transaction-form';
import { Button } from './components/ui/button';
import { Home, BarChart3 } from 'lucide-react';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-background">
          <div className="container mx-auto py-8">
            {/* Header with Navigation */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-2">Portfolio Tracker</h1>
              <p className="text-muted-foreground mb-6">
                Track your investments with real-time prices and analytics
              </p>
              
              {/* Navigation */}
              <div className="flex justify-center gap-4 mb-6">
                <Button asChild variant="outline">
                  <Link to="/" className="flex items-center gap-2">
                    <Home className="w-4 h-4" />
                    Portfolio
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/transactions" className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Transactions
                  </Link>
                </Button>
              </div>
            </div>

            <PriceUpdater />
            
            <Routes>
              <Route path="/" element={
                <>
                  <PortfolioTracker />
                  <AddTransactionForm />
                </>
              } />
              <Route path="/transactions" element={
                <>
                  <TransactionsPage />
                  <AddTransactionForm />
                </>
              } />
            </Routes>
          </div>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
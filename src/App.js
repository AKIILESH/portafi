import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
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
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsx(Router, { children: _jsx("div", { className: "min-h-screen bg-background", children: _jsxs("div", { className: "container mx-auto py-8", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("h1", { className: "text-4xl font-bold mb-2", children: "Portfolio Tracker" }), _jsx("p", { className: "text-muted-foreground mb-6", children: "Track your investments with real-time prices and analytics" }), _jsxs("div", { className: "flex justify-center gap-4 mb-6", children: [_jsx(Button, { asChild: true, variant: "outline", children: _jsxs(Link, { to: "/", className: "flex items-center gap-2", children: [_jsx(Home, { className: "w-4 h-4" }), "Portfolio"] }) }), _jsx(Button, { asChild: true, variant: "outline", children: _jsxs(Link, { to: "/transactions", className: "flex items-center gap-2", children: [_jsx(BarChart3, { className: "w-4 h-4" }), "Transactions"] }) })] })] }), _jsx(PriceUpdater, {}), _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsxs(_Fragment, { children: [_jsx(PortfolioTracker, {}), _jsx(AddTransactionForm, {})] }) }), _jsx(Route, { path: "/transactions", element: _jsxs(_Fragment, { children: [_jsx(TransactionsPage, {}), _jsx(AddTransactionForm, {})] }) })] })] }) }) }) }));
}
export default App;

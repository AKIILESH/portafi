import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/components/transactions-page.tsx
import { useState, useMemo } from 'react';
import { usePortfolioStore } from '../stores/portfolio-store';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from './ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from './ui/dropdown-menu';
import { Badge } from './ui/badge';
import { Search, Filter, ArrowUpDown, Plus, Trash2, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
export const TransactionsPage = () => {
    const { transactions, deleteTransaction } = usePortfolioStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [sortField, setSortField] = useState('date');
    const [sortDirection, setSortDirection] = useState('desc');
    // Filter and sort transactions
    const filteredTransactions = useMemo(() => {
        let filtered = transactions;
        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(transaction => transaction.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                transaction.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        // Apply type filter
        if (typeFilter !== 'all') {
            filtered = filtered.filter(transaction => transaction.type === typeFilter);
        }
        // Apply category filter
        if (categoryFilter !== 'all') {
            filtered = filtered.filter(transaction => transaction.category === categoryFilter);
        }
        // Apply sorting
        filtered.sort((a, b) => {
            let aValue = a[sortField];
            let bValue = b[sortField];
            if (sortField === 'date') {
                aValue = new Date(aValue).getTime();
                bValue = new Date(bValue).getTime();
            }
            if (sortDirection === 'asc') {
                return aValue > bValue ? 1 : -1;
            }
            else {
                return aValue < bValue ? 1 : -1;
            }
        });
        return filtered;
    }, [transactions, searchTerm, typeFilter, categoryFilter, sortField, sortDirection]);
    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        }
        else {
            setSortField(field);
            setSortDirection('desc');
        }
    };
    const handleDeleteTransaction = (id) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            deleteTransaction(id);
        }
    };
    const getTypeIcon = (type) => {
        return type === 'buy' ?
            _jsx(TrendingUp, { className: "w-4 h-4 text-green-600" }) :
            _jsx(TrendingDown, { className: "w-4 h-4 text-red-600" });
    };
    const getTypeBadge = (type) => {
        return type === 'buy' ?
            _jsx(Badge, { variant: "default", className: "bg-green-100 text-green-800 hover:bg-green-100", children: "Buy" }) :
            _jsx(Badge, { variant: "default", className: "bg-red-100 text-red-800 hover:bg-red-100", children: "Sell" });
    };
    const getCategoryBadge = (category) => {
        const config = {
            stock: { color: 'bg-blue-100 text-blue-800', label: 'Stock' },
            crypto: { color: 'bg-orange-100 text-orange-800', label: 'Crypto' },
            etf: { color: 'bg-purple-100 text-purple-800', label: 'ETF' },
        };
        const categoryConfig = config[category] || { color: 'bg-gray-100 text-gray-800', label: category };
        return (_jsx(Badge, { variant: "secondary", className: categoryConfig.color, children: categoryConfig.label }));
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold", children: "Transactions" }), _jsxs("p", { className: "text-muted-foreground", children: [filteredTransactions.length, " transaction", filteredTransactions.length !== 1 ? 's' : '', " found"] })] }), _jsxs(Button, { onClick: () => document.getElementById('add-transaction-dialog')?.click(), children: [_jsx(Plus, { className: "w-4 h-4 mr-2" }), "Add Transaction"] })] }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-4", children: [_jsxs("div", { className: "flex-1", children: [_jsx(Label, { htmlFor: "search", className: "sr-only", children: "Search" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-3 top-3 h-4 w-4 text-muted-foreground" }), _jsx(Input, { id: "search", placeholder: "Search by symbol or name...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value), className: "pl-10" })] })] }), _jsxs(Select, { value: typeFilter, onValueChange: (value) => setTypeFilter(value), children: [_jsxs(SelectTrigger, { className: "w-[140px]", children: [_jsx(Filter, { className: "w-4 h-4 mr-2" }), _jsx(SelectValue, { placeholder: "Type" })] }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: "All Types" }), _jsx(SelectItem, { value: "buy", children: "Buy" }), _jsx(SelectItem, { value: "sell", children: "Sell" })] })] }), _jsxs(Select, { value: categoryFilter, onValueChange: (value) => setCategoryFilter(value), children: [_jsx(SelectTrigger, { className: "w-[140px]", children: _jsx(SelectValue, { placeholder: "Category" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: "All Categories" }), _jsx(SelectItem, { value: "stock", children: "Stocks" }), _jsx(SelectItem, { value: "crypto", children: "Crypto" }), _jsx(SelectItem, { value: "etf", children: "ETFs" })] })] })] }), _jsx("div", { className: "border rounded-lg", children: _jsxs(Table, { children: [_jsx(TableHeader, { children: _jsxs(TableRow, { children: [_jsx(TableHead, { children: _jsxs(Button, { variant: "ghost", onClick: () => handleSort('date'), className: "flex items-center space-x-1", children: [_jsx("span", { children: "Date" }), _jsx(ArrowUpDown, { className: "w-4 h-4" })] }) }), _jsx(TableHead, { children: _jsxs(Button, { variant: "ghost", onClick: () => handleSort('symbol'), className: "flex items-center space-x-1", children: [_jsx("span", { children: "Asset" }), _jsx(ArrowUpDown, { className: "w-4 h-4" })] }) }), _jsx(TableHead, { children: "Type" }), _jsx(TableHead, { children: "Category" }), _jsx(TableHead, { children: _jsxs(Button, { variant: "ghost", onClick: () => handleSort('amount'), className: "flex items-center space-x-1", children: [_jsx("span", { children: "Amount" }), _jsx(ArrowUpDown, { className: "w-4 h-4" })] }) }), _jsx(TableHead, { children: _jsxs(Button, { variant: "ghost", onClick: () => handleSort('price'), className: "flex items-center space-x-1", children: [_jsx("span", { children: "Price" }), _jsx(ArrowUpDown, { className: "w-4 h-4" })] }) }), _jsx(TableHead, { children: _jsxs(Button, { variant: "ghost", onClick: () => handleSort('total'), className: "flex items-center space-x-1", children: [_jsx("span", { children: "Total" }), _jsx(ArrowUpDown, { className: "w-4 h-4" })] }) }), _jsx(TableHead, { children: "Actions" })] }) }), _jsx(TableBody, { children: filteredTransactions.length === 0 ? (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 8, className: "text-center py-8 text-muted-foreground", children: _jsxs("div", { className: "flex flex-col items-center space-y-2", children: [_jsx(Calendar, { className: "w-12 h-12" }), _jsx("p", { children: "No transactions found" }), _jsx("p", { className: "text-sm", children: "Add your first transaction to get started" })] }) }) })) : (filteredTransactions.map((transaction) => (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "font-medium", children: new Date(transaction.date).toLocaleDateString() }), _jsx(TableCell, { children: _jsxs("div", { children: [_jsx("div", { className: "font-medium", children: transaction.symbol }), _jsx("div", { className: "text-sm text-muted-foreground", children: transaction.name })] }) }), _jsx(TableCell, { children: _jsxs("div", { className: "flex items-center space-x-2", children: [getTypeIcon(transaction.type), getTypeBadge(transaction.type)] }) }), _jsx(TableCell, { children: getCategoryBadge(transaction.category) }), _jsx(TableCell, { children: transaction.amount }), _jsxs(TableCell, { children: ["$", transaction.price.toFixed(2)] }), _jsxs(TableCell, { className: "font-medium", children: ["$", transaction.total.toFixed(2)] }), _jsx(TableCell, { children: _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "ghost", size: "sm", children: "\u2022\u2022\u2022" }) }), _jsx(DropdownMenuContent, { align: "end", children: _jsxs(DropdownMenuItem, { onClick: () => handleDeleteTransaction(transaction.id), className: "text-red-600", children: [_jsx(Trash2, { className: "w-4 h-4 mr-2" }), "Delete"] }) })] }) })] }, transaction.id)))) })] }) }), filteredTransactions.length > 0 && (_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "border rounded-lg p-4", children: [_jsx("div", { className: "text-sm text-muted-foreground", children: "Total Buys" }), _jsx("div", { className: "text-2xl font-bold text-green-600", children: filteredTransactions.filter(t => t.type === 'buy').length })] }), _jsxs("div", { className: "border rounded-lg p-4", children: [_jsx("div", { className: "text-sm text-muted-foreground", children: "Total Sells" }), _jsx("div", { className: "text-2xl font-bold text-red-600", children: filteredTransactions.filter(t => t.type === 'sell').length })] }), _jsxs("div", { className: "border rounded-lg p-4", children: [_jsx("div", { className: "text-sm text-muted-foreground", children: "Total Volume" }), _jsxs("div", { className: "text-2xl font-bold", children: ["$", filteredTransactions.reduce((sum, t) => sum + t.total, 0).toFixed(2)] })] })] }))] }));
};

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/components/portfolio-tracker.tsx
import { PortfolioSummary } from './portfolio-summary';
import { AddAssetForm } from './add-asset-form';
import { AssetsList } from './assets-list';
import { PortfolioCharts } from './portfolio-charts';
import { PortfolioAnalytics } from './portfolio-analytics';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
export const PortfolioTracker = () => {
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PortfolioSummary, {}), _jsx(AddAssetForm, {}), _jsxs(Tabs, { defaultValue: "assets", className: "space-y-6", children: [_jsxs(TabsList, { className: "grid w-full grid-cols-3", children: [_jsx(TabsTrigger, { value: "assets", children: "Assets" }), _jsx(TabsTrigger, { value: "charts", children: "Charts" }), _jsx(TabsTrigger, { value: "analytics", children: "Analytics" })] }), _jsx(TabsContent, { value: "assets", className: "space-y-6", children: _jsx(AssetsList, {}) }), _jsx(TabsContent, { value: "charts", className: "space-y-6", children: _jsx(PortfolioCharts, {}) }), _jsx(TabsContent, { value: "analytics", className: "space-y-6", children: _jsx(PortfolioAnalytics, {}) })] })] }));
};

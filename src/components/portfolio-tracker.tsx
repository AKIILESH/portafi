// src/components/portfolio-tracker.tsx
import { PortfolioSummary } from './portfolio-summary';
import { AddAssetForm } from './add-asset-form';
import { AssetsList } from './assets-list';
import { PortfolioCharts } from './portfolio-charts';
import { PortfolioAnalytics } from './portfolio-analytics';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent } from './ui/card';

export const PortfolioTracker = () => {
  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <PortfolioSummary />

      {/* Add Asset Form */}
      <AddAssetForm />

      {/* Main Content Tabs */}
      <Tabs defaultValue="assets" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Assets Tab */}
        <TabsContent value="assets" className="space-y-6">
          <AssetsList />
        </TabsContent>

        {/* Charts Tab */}
        <TabsContent value="charts" className="space-y-6">
          <PortfolioCharts />
        </TabsContent>

        {/* Analytics Tab */}
<TabsContent value="analytics" className="space-y-6">
  <PortfolioAnalytics />
</TabsContent>
      </Tabs>
    </div>
  );
};
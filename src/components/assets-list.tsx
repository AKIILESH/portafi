// src/components/assets-list.tsx
import { usePortfolioStore } from '../stores/portfolio-store';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Edit2, Trash2, TrendingUp, TrendingDown } from 'lucide-react';

export const AssetsList = () => {
  const { 
    assets, 
    removeAsset, 
    calculateProfitLoss,
    updateAsset 
  } = usePortfolioStore();

  const handleRemove = (id: string) => {
    if (window.confirm('Are you sure you want to remove this asset?')) {
      removeAsset(id);
    }
  };

  const handleEdit = (id: string) => {
    const asset = usePortfolioStore.getState().getAsset(id);
    if (!asset) return;

    const newAmount = prompt('Enter new amount:', asset.amount.toString());
    if (newAmount) {
      updateAsset(id, { amount: parseFloat(newAmount) });
    }
  };

  if (assets.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          No assets in portfolio. Add your first asset to get started!
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Assets</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Buy Price</TableHead>
              <TableHead>Current Price</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>P&L</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.map((asset) => {
              const profitLoss = calculateProfitLoss(asset);
              const profitLossPercent = ((asset.currentPrice - asset.buyPrice) / asset.buyPrice) * 100;
              const isPositive = profitLoss >= 0;
              const currentValue = asset.amount * asset.currentPrice;

              return (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.symbol}</TableCell>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className="capitalize"
                    >
                      {asset.category}
                    </Badge>
                  </TableCell>
                  <TableCell>{asset.amount}</TableCell>
                  <TableCell>${asset.buyPrice.toFixed(2)}</TableCell>
                  <TableCell>${asset.currentPrice.toFixed(2)}</TableCell>
                  <TableCell>${currentValue.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className={`flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                      {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      <span className="font-medium">
                        ${Math.abs(profitLoss).toFixed(2)} ({profitLossPercent.toFixed(2)}%)
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(asset.id)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemove(asset.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
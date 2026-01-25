import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

export default function ReportsPage() {
  const [summary, setSummary] = useState({
    totalTopup: 0,
    totalPurchase: 0,
    totalBillPayment: 0,
  });
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [summaryRes, listRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/reports/export'),
      ]);
      setSummary(summaryRes.data);
      setTransactions(listRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleExport = () => {
    // Simple CSV conversion
    const headers = ['Date', 'Type', 'Amount', 'Status', 'Reference'];
    const rows = transactions.map((t: any) => [
       t.createdAt, t.type, t.amount, t.status, t.referenceId || '-'
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(e => e.join(",")).join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "transactions.csv");
    document.body.appendChild(link);
    link.click();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(Math.abs(value)); // Show absolute value for cleaner UI
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Financial Reports</h2>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Topup (Income)</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+{formatCurrency(summary.totalTopup)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spend (Merchant Revenue)</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">-{formatCurrency(summary.totalPurchase)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bill Payments (School Income)</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(summary.totalBillPayment)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Reference</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t: any) => (
              <TableRow key={t.id}>
                <TableCell>{format(new Date(t.createdAt), 'dd MMM yyyy HH:mm')}</TableCell>
                <TableCell>{t.type}</TableCell>
                <TableCell className={Number(t.amount) > 0 ? 'text-green-600' : 'text-red-600'}>
                  {formatCurrency(Number(t.amount))}
                </TableCell>
                <TableCell>{t.status}</TableCell>
                <TableCell className="font-mono text-xs">{t.referenceId || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

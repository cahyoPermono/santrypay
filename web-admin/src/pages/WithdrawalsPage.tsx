import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Withdrawal {
  id: string;
  amount: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  bankDetails: string;
  createdAt: string;
  merchant: {
    name: string;
    username: string;
    school: {
      name: string;
    }
  }
}

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  const fetchWithdrawals = async () => {
    try {
      const res = await api.get('/withdrawals/admin');
      setWithdrawals(res.data);
    } catch (error) {
      toast.error('Failed to fetch withdrawals');
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleStatusUpdate = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/withdrawals/${id}/status`, { status });
      toast.success(`Withdrawal ${status.toLowerCase()}`);
      fetchWithdrawals();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  // Helper formatter
  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(Number(value));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Withdrawal Requests</h2>
        <Button variant="outline" onClick={fetchWithdrawals}>Refresh</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Merchant</TableHead>
              <TableHead>School</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Bank Details</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdrawals.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{format(new Date(item.createdAt), 'dd MMM yyyy HH:mm')}</TableCell>
                <TableCell>
                  <div className="font-medium">{item.merchant.name}</div>
                  <div className="text-sm text-gray-500">@{item.merchant.username}</div>
                </TableCell>
                <TableCell>{item.merchant.school.name}</TableCell>
                <TableCell className="font-bold">{formatCurrency(item.amount)}</TableCell>
                <TableCell className="max-w-xs truncate" title={item.bankDetails}>{item.bankDetails}</TableCell>
                <TableCell>
                  <Badge variant={item.status === 'APPROVED' ? 'default' : item.status === 'REJECTED' ? 'destructive' : 'secondary'}>
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell className="space-x-2">
                  {item.status === 'PENDING' && (
                    <>
                      <Button size="sm" onClick={() => handleStatusUpdate(item.id, 'APPROVED')}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleStatusUpdate(item.id, 'REJECTED')}>Reject</Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {withdrawals.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24">No withdrawal requests found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

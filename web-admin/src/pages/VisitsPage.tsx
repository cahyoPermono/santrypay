import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Visit {
  id: string;
  visitDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes: string;
  student: {
    name: string;
    nis: string;
    school: {
      name: string;
    }
  }
}

export default function VisitsPage() {
  const [visits, setVisits] = useState<Visit[]>([]);

  const fetchVisits = async () => {
    try {
      const res = await api.get('/visits/admin');
      setVisits(res.data);
    } catch (error) {
      toast.error('Failed to fetch visits');
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const handleStatusUpdate = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/visits/${id}/status`, { status });
      toast.success(`Visit ${status.toLowerCase()}`);
      fetchVisits();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Visit Requests</h2>
        <Button variant="outline" onClick={fetchVisits}>Refresh</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>School</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visits.map((visit) => (
              <TableRow key={visit.id}>
                <TableCell>{format(new Date(visit.visitDate), 'dd MMM yyyy')}</TableCell>
                <TableCell>
                  <div className="font-medium">{visit.student.name}</div>
                  <div className="text-sm text-gray-500">{visit.student.nis}</div>
                </TableCell>
                <TableCell>{visit.student.school.name}</TableCell>
                <TableCell>{visit.notes || '-'}</TableCell>
                <TableCell>
                  <Badge variant={visit.status === 'APPROVED' ? 'default' : visit.status === 'REJECTED' ? 'destructive' : 'secondary'}>
                    {visit.status}
                  </Badge>
                </TableCell>
                <TableCell className="space-x-2">
                  {visit.status === 'PENDING' && (
                    <>
                      <Button size="sm" onClick={() => handleStatusUpdate(visit.id, 'APPROVED')}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleStatusUpdate(visit.id, 'REJECTED')}>Reject</Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {visits.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24">No visit requests found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

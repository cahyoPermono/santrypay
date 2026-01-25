import { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface Attendance {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  status: string;
  student: {
    name: string;
    nis: string;
  };
}

export default function AttendancePage() {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendances();
  }, []);

  const fetchAttendances = async () => {
    try {
      // In real app, schoolId should be from auth context
      const response = await fetch('http://localhost:3000/attendance/report?schoolId=b0ecd246-0f18-43fa-8d69-4cd77fa66250');
      const data = await response.json();
      setAttendances(data);
    } catch (error) {
      console.error('Failed to fetch attendance', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Laporan Absensi</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Absensi Hari Ini</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Santri</TableHead>
                <TableHead>NIS</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Jam Masuk</TableHead>
                <TableHead>Jam Pulang</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendances.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.student.name}</TableCell>
                  <TableCell>{item.student.nis}</TableCell>
                  <TableCell>
                    {format(new Date(item.date), 'dd MMMM yyyy', { locale: id })}
                  </TableCell>
                  <TableCell>
                    {format(new Date(item.checkIn), 'HH:mm', { locale: id })}
                  </TableCell>
                  <TableCell>
                    {item.checkOut
                      ? format(new Date(item.checkOut), 'HH:mm', { locale: id })
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        item.status === 'PRESENT'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
              {attendances.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    Belum ada data absensi hari ini.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

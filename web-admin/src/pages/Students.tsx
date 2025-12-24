import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface Student {
  id: string;
  name: string;
  nis: string;
  cardUid: string | null;
  wallet: { balance: number };
  school: { name: string };
}

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  // Default school ID for simplicity, typically would select from dropdown
  const [formData, setFormData] = useState({ name: '', nis: '', parentPhone: '', schoolId: '', cardUid: '' });
  const [schools, setSchools] = useState<any[]>([]);

  const fetchStudents = async () => {
    const res = await api.get('/students');
    setStudents(res.data);
  };

  const fetchSchools = async () => {
    const res = await api.get('/schools');
    setSchools(res.data);
    if (res.data.length > 0) {
      setFormData(prev => ({ ...prev, schoolId: res.data[0].id }));
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchSchools();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', formData);
      setIsOpen(false);
      fetchStudents();
      toast.success('Student created successfully');
      setFormData({ name: '', nis: '', parentPhone: '', schoolId: schools[0]?.id || '', cardUid: '' });
    } catch (err) {
      toast.error('Failed to create student');
    }
  };

  const handleAssignCard = async (studentId: string, cardUid: string) => {
    if (!cardUid) return;
    try {
      await api.put(`/students/${studentId}`, { cardUid });
      fetchStudents();
      toast.success('Card assigned');
    } catch (err) {
      toast.error('Failed to assign card');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Students</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>Add Student</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Student</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div>
                <Label htmlFor="nis">NIS</Label>
                <Input id="nis" value={formData.nis} onChange={(e) => setFormData({ ...formData, nis: e.target.value })} required />
              </div>
              <div>
                <Label htmlFor="parentPhone">Parent Phone</Label>
                <Input id="parentPhone" value={formData.parentPhone} onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })} required />
              </div>
              <div>
                <Label htmlFor="school">School</Label>
                <select 
                  id="school"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.schoolId}
                  onChange={(e) => setFormData({ ...formData, schoolId: e.target.value })}
                >
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <Button type="submit" className="w-full">Create</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>NIS</TableHead>
              <TableHead>School</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Card UID</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell>{student.name}</TableCell>
                <TableCell>{student.nis}</TableCell>
                <TableCell>{student.school?.name}</TableCell>
                <TableCell>Rp {student.wallet?.balance?.toLocaleString() || 0}</TableCell>
                <TableCell>
                  {student.cardUid ? (
                    <span className="font-mono bg-green-100 text-green-800 px-2 py-1 rounded">{student.cardUid}</span>
                  ) : (
                    <span className="text-gray-400 italic">Not Paired</span>
                  )}
                </TableCell>
                <TableCell>
                  {!student.cardUid && (
                    <div className="flex gap-2">
                       <Input 
                         placeholder="Paste UID" 
                         className="w-32 h-8" 
                         onBlur={(e) => handleAssignCard(student.id, e.target.value)}
                         onKeyDown={(e) => {
                           if (e.key === 'Enter') handleAssignCard(student.id, e.currentTarget.value);
                         }}
                       />
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

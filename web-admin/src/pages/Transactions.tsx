
import { useEffect, useState } from 'react';
import { apiFunctions } from '../lib/api';
import { CheckCircle, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';

interface Topup {
  id: string;
  amount: number;
  reference_id: string;
  created_at: string;
  student_name: string;
  nis: string;
}

export function Transactions() {
  const [topups, setTopups] = useState<Topup[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiFunctions.fetchPendingTopups();
      setTopups(data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await apiFunctions.approveTopup(id);
      toast.success('Topup approved successfully');
      loadData(); // Refresh list
    } catch (error) {
      toast.error('Failed to approve topup');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Pending Top-ups</h2>
        <button
          onClick={loadData}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
        >
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 font-semibold text-gray-600">Date</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Reference ID</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Student</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Amount</th>
                <th className="px-6 py-4 font-semibold text-gray-600 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {topups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No pending top-ups found.
                  </td>
                </tr>
              ) : (
                topups.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(t.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-sm">
                      {t.reference_id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{t.student_name}</div>
                      <div className="text-xs text-gray-500">NIS: {t.nis}</div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-green-600">
                      Rp {t.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleApprove(t.id)}
                        className="inline-flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Approve</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

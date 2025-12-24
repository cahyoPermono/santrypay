import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
});

export const apiFunctions = {
  async fetchStats() {
    const res = await api.get('/schools/stats');
    return res.data;
  },

  async fetchPendingTopups() {
    const res = await api.get('/transactions/pending-topups');
    return res.data;
  },

  async approveTopup(id: string) {
    const res = await api.post(`/transactions/${id}/approve`);
    return res.data;
  },
};

// Export as default or named matching usage in pages
export default apiFunctions;

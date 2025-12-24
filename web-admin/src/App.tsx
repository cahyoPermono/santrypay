import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import Schools from './pages/Schools';
import Students from './pages/Students';
import Pairing from './pages/Pairing';
import { Transactions } from './pages/Transactions';
import { Toaster } from '@/components/ui/sonner';

function Dashboard() {
  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">Dashboard</h2>
      <p>Welcome to SantriPay Admin</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="schools" element={<Schools />} />
          <Route path="students" element={<Students />} />
          <Route path="pairing" element={<Pairing />} />
          <Route path="transactions" element={<Transactions />} />
        </Route>
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

export default App;

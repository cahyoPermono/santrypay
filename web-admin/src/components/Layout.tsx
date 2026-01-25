import { Link, Outlet } from 'react-router-dom';
import { Home, School, Users, CreditCard, Calendar, Wallet, Receipt, BarChart, Clock } from 'lucide-react';

export function Layout() {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800">SantriPay</h1>
        </div>
        <nav className="mt-6">
          <Link to="/" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <Home className="mr-3 h-5 w-5" />
            Dashboard
          </Link>
          <Link to="/schools" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <School className="mr-3 h-5 w-5" />
            Schools
          </Link>
          <Link to="/students" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <Users className="mr-3 h-5 w-5" />
            Students
          </Link>
          <Link to="/pairing" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <CreditCard className="mr-3 h-5 w-5" />
            Pairing Mode
          </Link>
          <Link to="/transactions" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <CreditCard className="mr-3 h-5 w-5" />
            Transactions
          </Link>
          <Link to="/visits" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <Calendar className="mr-3 h-5 w-5" />
            Visits
          </Link>
          <Link to="/withdrawals" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <Wallet className="mr-3 h-5 w-5" />
            Withdrawals
          </Link>
          <Link to="/bills" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <Receipt className="mr-3 h-5 w-5" />
            Bills
          </Link>
          <Link to="/reports" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <BarChart className="mr-3 h-5 w-5" />
            Reports
          </Link>
          <Link to="/attendance" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100">
            <Clock className="mr-3 h-5 w-5" />
            Attendance
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}

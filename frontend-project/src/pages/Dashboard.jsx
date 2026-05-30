import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Spinner from '../components/Spinner';

const StatCard = ({ label, value, icon, color }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-4`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [partsRes, stockInRes, stockOutRes] = await Promise.all([
          api.get('/spareparts'),
          api.get('/stockin'),
          api.get('/stockout'),
        ]);

        const parts = partsRes.data;
        const totalStockValue = parts.reduce((sum, p) => sum + (p.TotalPrice || 0), 0);

        setStats({
          totalParts: parts.length,
          totalStockIn: stockInRes.data.length,
          totalStockOut: stockOutRes.data.length,
          totalStockValue,
        });
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(val);

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of SmartPark stock inventory</p>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Total Spare Parts"
              value={stats.totalParts}
              icon="🔧"
              color="bg-green-100"
            />
            <StatCard
              label="Total Stock-In Records"
              value={stats.totalStockIn}
              icon="📥"
              color="bg-blue-100"
            />
            <StatCard
              label="Total Stock-Out Records"
              value={stats.totalStockOut}
              icon="📤"
              color="bg-orange-100"
            />
            <StatCard
              label="Total Stock Value"
              value={formatCurrency(stats.totalStockValue)}
              icon="💰"
              color="bg-purple-100"
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-base font-semibold text-slate-700 mb-2">Quick Summary</h2>
            <p className="text-sm text-slate-500">
              SmartPark currently has <strong>{stats.totalParts}</strong> spare part{stats.totalParts !== 1 ? 's' : ''} registered,
              with a total inventory value of <strong>{formatCurrency(stats.totalStockValue)}</strong>.
              There have been <strong>{stats.totalStockIn}</strong> stock-in and <strong>{stats.totalStockOut}</strong> stock-out transactions recorded.
            </p>
          </div>
        </>
      )}
    </Layout>
  );
};

export default Dashboard;

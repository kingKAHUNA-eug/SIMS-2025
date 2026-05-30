import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const today = () => new Date().toISOString().split('T')[0];

// ── Tab 1: Stock Status Report ──────────────────────────────────────────────
const StockStatusReport = ({ showToast }) => {
  const [report, setReport] = useState([]);
  const [grandTotal, setGrandTotal] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/stock-status');
      setReport(res.data.report);
      setGrandTotal(res.data.grandTotal);
    } catch {
      showToast('Failed to load stock status report.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4 no-print">
        <p className="text-sm text-slate-500">Live stock status for all registered spare parts</p>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          🖨 Print Report
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : report.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">No data available.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-green-700 text-white text-xs uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Spare Part Name</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-right">Stored Qty (Total In)</th>
                <th className="px-4 py-3 text-right">StockOut Qty (Total Out)</th>
                <th className="px-4 py-3 text-right">Remaining Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.map((row, idx) => (
                <tr key={row._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{row.Name}</td>
                  <td className="px-4 py-3">
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">{row.Category}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-blue-700 font-medium">{row.StoredQuantity}</td>
                  <td className="px-4 py-3 text-right text-orange-600 font-medium">{row.StockOutQuantity}</td>
                  <td className="px-4 py-3 text-right font-bold text-green-700">{row.RemainingQuantity}</td>
                </tr>
              ))}
            </tbody>
            {grandTotal && (
              <tfoot>
                <tr className="bg-green-50 font-bold border-t-2 border-green-300">
                  <td className="px-4 py-3" colSpan={3}>
                    <span className="text-green-800 uppercase text-xs tracking-wide">Grand Total</span>
                  </td>
                  <td className="px-4 py-3 text-right text-blue-700">{grandTotal.StoredQuantity}</td>
                  <td className="px-4 py-3 text-right text-orange-600">{grandTotal.StockOutQuantity}</td>
                  <td className="px-4 py-3 text-right text-green-700">{grandTotal.RemainingQuantity}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
};

// ── Tab 2: Daily Stock-Out Report ───────────────────────────────────────────
const DailyStockOutReport = ({ showToast }) => {
  const [date, setDate] = useState(today());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(val);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB');

  const fetchReport = async () => {
    if (!date) { showToast('Please select a date.', 'warning'); return; }
    setLoading(true);
    try {
      const res = await api.get(`/reports/stockout-daily?date=${date}`);
      setReport(res.data);
    } catch {
      showToast('Failed to load daily stock-out report.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Date picker */}
      <div className="flex flex-wrap items-end gap-3 mb-6 no-print">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Select Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <button
          onClick={fetchReport}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {loading ? <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '🔍'}
          Generate Report
        </button>
        {report && (
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            🖨 Print
          </button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : report ? (
        report.stockOuts.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            No stock-out records found for <strong>{date}</strong>.
          </div>
        ) : (
          <>
            <div className="mb-3 text-sm text-slate-600">
              Showing stock-out records for <strong>{new Date(date).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-orange-600 text-white text-xs uppercase tracking-wide">
                  <tr>
                    <th className="px-4 py-3 text-left">#</th>
                    <th className="px-4 py-3 text-left">Spare Part Name</th>
                    <th className="px-4 py-3 text-right">Qty Out</th>
                    <th className="px-4 py-3 text-right">Unit Price</th>
                    <th className="px-4 py-3 text-right">Total Price</th>
                    <th className="px-4 py-3 text-left">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.stockOuts.map((row, idx) => (
                    <tr key={row._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{row.SparePart?.Name || '—'}</td>
                      <td className="px-4 py-3 text-right text-orange-600 font-medium">{row.StockOutQuantity}</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(row.StockOutUnitPrice)}</td>
                      <td className="px-4 py-3 text-right font-semibold">{formatCurrency(row.StockOutTotalPrice)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(row.StockOutDate)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-orange-50 font-bold border-t-2 border-orange-300">
                    <td className="px-4 py-3" colSpan={4}>
                      <span className="text-orange-800 uppercase text-xs tracking-wide">Total Value for {date}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-orange-700 text-base">{formatCurrency(report.totalValue)}</td>
                    <td className="px-4 py-3" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )
      ) : (
        <div className="text-center py-12 text-slate-400 text-sm">Select a date and click "Generate Report".</div>
      )}
    </div>
  );
};

// ── Main Reports Page ───────────────────────────────────────────────────────
const Reports = () => {
  const [activeTab, setActiveTab] = useState('status');
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => setToast({ message, type });

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
        <p className="text-slate-500 text-sm mt-1">Stock status and daily stock-out reports</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-100 no-print">
          <button
            onClick={() => setActiveTab('status')}
            className={`flex-1 sm:flex-none px-6 py-3.5 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'status'
                ? 'border-green-600 text-green-700 bg-green-50'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            📊 Daily Stock Status
          </button>
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex-1 sm:flex-none px-6 py-3.5 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'daily'
                ? 'border-orange-500 text-orange-700 bg-orange-50'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            📅 Daily Stock-Out
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'status' ? (
            <StockStatusReport showToast={showToast} />
          ) : (
            <DailyStockOutReport showToast={showToast} />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Reports;

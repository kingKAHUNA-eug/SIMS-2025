import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const today = () => new Date().toISOString().split('T')[0];
const initialForm = { SparePart: '', StockInQuantity: '', StockInDate: today() };

const StockIn = () => {
  const [records, setRecords] = useState([]);
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchData = useCallback(async () => {
    try {
      const [partsRes, recordsRes] = await Promise.all([
        api.get('/spareparts'),
        api.get('/stockin'),
      ]);
      setParts(partsRes.data);
      setRecords(recordsRes.data);
    } catch {
      showToast('Failed to load data.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const validate = () => {
    const errs = {};
    if (!form.SparePart) errs.SparePart = 'Please select a spare part.';
    if (!form.StockInQuantity || isNaN(form.StockInQuantity)) errs.StockInQuantity = 'Valid quantity is required.';
    else if (Number(form.StockInQuantity) < 1) errs.StockInQuantity = 'Quantity must be at least 1.';
    if (!form.StockInDate) errs.StockInDate = 'Date is required.';
    return errs;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await api.post('/stockin', {
        SparePart: form.SparePart,
        StockInQuantity: Number(form.StockInQuantity),
        StockInDate: form.StockInDate,
      });
      showToast('Stock-in recorded successfully.');
      setForm(initialForm);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record stock-in.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'
    }`;

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB');

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Stock In</h1>
        <p className="text-slate-500 text-sm mt-1">Record incoming stock for spare parts</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">Record Stock In</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Spare Part *</label>
              <select name="SparePart" value={form.SparePart} onChange={handleChange} className={inputClass('SparePart')}>
                <option value="">-- Select Spare Part --</option>
                {parts.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.Name} (Qty: {p.Quantity})
                  </option>
                ))}
              </select>
              {errors.SparePart && <p className="mt-1 text-xs text-red-600">{errors.SparePart}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Stock In Quantity *</label>
              <input name="StockInQuantity" type="number" min="1" value={form.StockInQuantity} onChange={handleChange} placeholder="0" className={inputClass('StockInQuantity')} />
              {errors.StockInQuantity && <p className="mt-1 text-xs text-red-600">{errors.StockInQuantity}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Stock In Date *</label>
              <input name="StockInDate" type="date" value={form.StockInDate} onChange={handleChange} className={inputClass('StockInDate')} />
              {errors.StockInDate && <p className="mt-1 text-xs text-red-600">{errors.StockInDate}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors flex items-center gap-2"
          >
            {submitting ? (
              <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : '+ Record Stock In'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-700">Stock-In Records ({records.length})</h2>
        </div>
        {loading ? (
          <Spinner />
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">No stock-in records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Spare Part</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-right">Qty In</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec, idx) => (
                  <tr key={rec._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{rec.SparePart?.Name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{rec.SparePart?.Category || '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-green-700">+{rec.StockInQuantity}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(rec.StockInDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StockIn;

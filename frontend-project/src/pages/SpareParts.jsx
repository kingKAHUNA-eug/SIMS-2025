import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const initialForm = { Name: '', Category: '', Quantity: '', UnitPrice: '' };

const SpareParts = () => {
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchParts = useCallback(async () => {
    try {
      const res = await api.get('/spareparts');
      setParts(res.data);
    } catch {
      showToast('Failed to load spare parts.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchParts(); }, [fetchParts]);

  const totalPrice = () => {
    const q = parseFloat(form.Quantity) || 0;
    const u = parseFloat(form.UnitPrice) || 0;
    return q * u;
  };

  const validate = () => {
    const errs = {};
    if (!form.Name.trim()) errs.Name = 'Name is required.';
    if (!form.Category.trim()) errs.Category = 'Category is required.';
    if (form.Quantity === '' || isNaN(form.Quantity)) errs.Quantity = 'Valid quantity is required.';
    else if (Number(form.Quantity) < 0) errs.Quantity = 'Quantity cannot be negative.';
    if (form.UnitPrice === '' || isNaN(form.UnitPrice)) errs.UnitPrice = 'Valid unit price is required.';
    else if (Number(form.UnitPrice) < 0) errs.UnitPrice = 'Unit price cannot be negative.';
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
      await api.post('/spareparts', {
        Name: form.Name.trim(),
        Category: form.Category.trim(),
        Quantity: Number(form.Quantity),
        UnitPrice: Number(form.UnitPrice),
      });
      showToast('Spare part added successfully.');
      setForm(initialForm);
      fetchParts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add spare part.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(val);

  const inputClass = (field) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'
    }`;

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Spare Parts</h1>
        <p className="text-slate-500 text-sm mt-1">Register new spare parts into the system</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">Add New Spare Part</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
              <input name="Name" value={form.Name} onChange={handleChange} placeholder="e.g. Brake Pad" className={inputClass('Name')} />
              {errors.Name && <p className="mt-1 text-xs text-red-600">{errors.Name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category *</label>
              <input name="Category" value={form.Category} onChange={handleChange} placeholder="e.g. Brakes" className={inputClass('Category')} />
              {errors.Category && <p className="mt-1 text-xs text-red-600">{errors.Category}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Quantity *</label>
              <input name="Quantity" type="number" min="0" value={form.Quantity} onChange={handleChange} placeholder="0" className={inputClass('Quantity')} />
              {errors.Quantity && <p className="mt-1 text-xs text-red-600">{errors.Quantity}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Unit Price (RWF) *</label>
              <input name="UnitPrice" type="number" min="0" step="0.01" value={form.UnitPrice} onChange={handleChange} placeholder="0.00" className={inputClass('UnitPrice')} />
              {errors.UnitPrice && <p className="mt-1 text-xs text-red-600">{errors.UnitPrice}</p>}
            </div>
          </div>

          {/* Auto-calculated total */}
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 flex items-center gap-2">
              <span className="text-xs text-green-700 font-medium">Total Price (auto):</span>
              <span className="text-sm font-bold text-green-800">{formatCurrency(totalPrice())}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors flex items-center gap-2"
          >
            {submitting ? (
              <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : '+ Add Spare Part'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-700">All Spare Parts ({parts.length})</h2>
        </div>
        {loading ? (
          <Spinner />
        ) : parts.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">No spare parts registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-right">Unit Price</th>
                  <th className="px-4 py-3 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parts.map((part, idx) => (
                  <tr key={part._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{part.Name}</td>
                    <td className="px-4 py-3">
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">{part.Category}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{part.Quantity}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(part.UnitPrice)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-700">{formatCurrency(part.TotalPrice)}</td>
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

export default SpareParts;

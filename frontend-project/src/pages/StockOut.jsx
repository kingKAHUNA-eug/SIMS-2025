import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const today = () => new Date().toISOString().split('T')[0];
const initialForm = { SparePart: '', StockOutQuantity: '', StockOutUnitPrice: '', StockOutDate: today() };

// ── Edit Modal ──────────────────────────────────────────────────────────────
const EditModal = ({ record, parts, onClose, onSaved, showToast }) => {
  const [form, setForm] = useState({
    SparePart: record.SparePart?._id || '',
    StockOutQuantity: record.StockOutQuantity,
    StockOutUnitPrice: record.StockOutUnitPrice,
    StockOutDate: record.StockOutDate?.split('T')[0] || today(),
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const totalPrice = () => {
    const q = parseFloat(form.StockOutQuantity) || 0;
    const u = parseFloat(form.StockOutUnitPrice) || 0;
    return q * u;
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(val);

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    if (e.target.name === 'SparePart') {
      const selected = parts.find((p) => p._id === e.target.value);
      if (selected) updated.StockOutUnitPrice = selected.UnitPrice;
    }
    setForm(updated);
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.SparePart) errs.SparePart = 'Please select a spare part.';
    if (!form.StockOutQuantity || isNaN(form.StockOutQuantity) || Number(form.StockOutQuantity) < 1)
      errs.StockOutQuantity = 'Quantity must be at least 1.';
    if (form.StockOutUnitPrice === '' || isNaN(form.StockOutUnitPrice) || Number(form.StockOutUnitPrice) < 0)
      errs.StockOutUnitPrice = 'Valid unit price is required.';
    if (!form.StockOutDate) errs.StockOutDate = 'Date is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await api.put(`/stockout/${record._id}`, {
        SparePart: form.SparePart,
        StockOutQuantity: Number(form.StockOutQuantity),
        StockOutUnitPrice: Number(form.StockOutUnitPrice),
        StockOutDate: form.StockOutDate,
      });
      showToast('Stock-out updated successfully.');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update stock-out.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-800">Edit Stock-Out Record</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">✕</button>
        </div>
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Spare Part *</label>
            <select name="SparePart" value={form.SparePart} onChange={handleChange} className={inputClass('SparePart')}>
              <option value="">-- Select Spare Part --</option>
              {parts.map((p) => (
                <option key={p._id} value={p._id}>{p.Name} (Qty: {p.Quantity})</option>
              ))}
            </select>
            {errors.SparePart && <p className="mt-1 text-xs text-red-600">{errors.SparePart}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Quantity *</label>
              <input name="StockOutQuantity" type="number" min="1" value={form.StockOutQuantity} onChange={handleChange} className={inputClass('StockOutQuantity')} />
              {errors.StockOutQuantity && <p className="mt-1 text-xs text-red-600">{errors.StockOutQuantity}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Unit Price (RWF) *</label>
              <input name="StockOutUnitPrice" type="number" min="0" step="0.01" value={form.StockOutUnitPrice} onChange={handleChange} className={inputClass('StockOutUnitPrice')} />
              {errors.StockOutUnitPrice && <p className="mt-1 text-xs text-red-600">{errors.StockOutUnitPrice}</p>}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Total Price (auto)</label>
            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm font-semibold text-green-800">
              {formatCurrency(totalPrice())}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Date *</label>
            <input name="StockOutDate" type="date" value={form.StockOutDate} onChange={handleChange} className={inputClass('StockOutDate')} />
            {errors.StockOutDate && <p className="mt-1 text-xs text-red-600">{errors.StockOutDate}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2">
              {submitting ? <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Delete Confirm ──────────────────────────────────────────────────────────
const DeleteConfirm = ({ record, onClose, onDeleted, showToast }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/stockout/${record._id}`);
      showToast('Stock-out record deleted and quantity restored.');
      onDeleted();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete record.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
        <div className="text-center mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">🗑</div>
          <h3 className="text-base font-semibold text-slate-800">Delete Stock-Out Record?</h3>
          <p className="text-sm text-slate-500 mt-1">
            This will delete the record for <strong>{record.SparePart?.Name}</strong> and restore{' '}
            <strong>{record.StockOutQuantity}</strong> units back to stock.
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleDelete} disabled={deleting} className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2">
            {deleting ? <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Deleting...</> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ───────────────────────────────────────────────────────────────
const StockOut = () => {
  const [records, setRecords] = useState([]);
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const [deleteRecord, setDeleteRecord] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchData = useCallback(async () => {
    try {
      const [partsRes, recordsRes] = await Promise.all([
        api.get('/spareparts'),
        api.get('/stockout'),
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

  const totalPrice = () => {
    const q = parseFloat(form.StockOutQuantity) || 0;
    const u = parseFloat(form.StockOutUnitPrice) || 0;
    return q * u;
  };

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    if (e.target.name === 'SparePart') {
      const selected = parts.find((p) => p._id === e.target.value);
      if (selected) updated.StockOutUnitPrice = selected.UnitPrice;
    }
    setForm(updated);
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.SparePart) errs.SparePart = 'Please select a spare part.';
    if (!form.StockOutQuantity || isNaN(form.StockOutQuantity) || Number(form.StockOutQuantity) < 1)
      errs.StockOutQuantity = 'Quantity must be at least 1.';
    if (form.StockOutUnitPrice === '' || isNaN(form.StockOutUnitPrice) || Number(form.StockOutUnitPrice) < 0)
      errs.StockOutUnitPrice = 'Valid unit price is required.';
    if (!form.StockOutDate) errs.StockOutDate = 'Date is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await api.post('/stockout', {
        SparePart: form.SparePart,
        StockOutQuantity: Number(form.StockOutQuantity),
        StockOutUnitPrice: Number(form.StockOutUnitPrice),
        StockOutDate: form.StockOutDate,
      });
      showToast('Stock-out recorded successfully.');
      setForm(initialForm);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record stock-out.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(val);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB');

  const inputClass = (field) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-300'
    }`;

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {editRecord && (
        <EditModal
          record={editRecord}
          parts={parts}
          onClose={() => setEditRecord(null)}
          onSaved={fetchData}
          showToast={showToast}
        />
      )}
      {deleteRecord && (
        <DeleteConfirm
          record={deleteRecord}
          onClose={() => setDeleteRecord(null)}
          onDeleted={fetchData}
          showToast={showToast}
        />
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Stock Out</h1>
        <p className="text-slate-500 text-sm mt-1">Record and manage outgoing stock</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">Record Stock Out</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Spare Part *</label>
              <select name="SparePart" value={form.SparePart} onChange={handleChange} className={inputClass('SparePart')}>
                <option value="">-- Select Spare Part --</option>
                {parts.map((p) => (
                  <option key={p._id} value={p._id}>{p.Name} (Qty: {p.Quantity})</option>
                ))}
              </select>
              {errors.SparePart && <p className="mt-1 text-xs text-red-600">{errors.SparePart}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Quantity *</label>
              <input name="StockOutQuantity" type="number" min="1" value={form.StockOutQuantity} onChange={handleChange} placeholder="0" className={inputClass('StockOutQuantity')} />
              {errors.StockOutQuantity && <p className="mt-1 text-xs text-red-600">{errors.StockOutQuantity}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Unit Price (RWF) *</label>
              <input name="StockOutUnitPrice" type="number" min="0" step="0.01" value={form.StockOutUnitPrice} onChange={handleChange} placeholder="Auto-filled" className={inputClass('StockOutUnitPrice')} />
              {errors.StockOutUnitPrice && <p className="mt-1 text-xs text-red-600">{errors.StockOutUnitPrice}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date *</label>
              <input name="StockOutDate" type="date" value={form.StockOutDate} onChange={handleChange} className={inputClass('StockOutDate')} />
              {errors.StockOutDate && <p className="mt-1 text-xs text-red-600">{errors.StockOutDate}</p>}
            </div>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-2 flex items-center gap-2">
              <span className="text-xs text-orange-700 font-medium">Total Price (auto):</span>
              <span className="text-sm font-bold text-orange-800">{formatCurrency(totalPrice())}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors flex items-center gap-2"
          >
            {submitting ? (
              <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : '+ Record Stock Out'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-700">Stock-Out Records ({records.length})</h2>
        </div>
        {loading ? (
          <Spinner />
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">No stock-out records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Spare Part</th>
                  <th className="px-4 py-3 text-right">Qty Out</th>
                  <th className="px-4 py-3 text-right">Unit Price</th>
                  <th className="px-4 py-3 text-right">Total Price</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec, idx) => (
                  <tr key={rec._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{rec.SparePart?.Name || '—'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-orange-600">-{rec.StockOutQuantity}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(rec.StockOutUnitPrice)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatCurrency(rec.StockOutTotalPrice)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(rec.StockOutDate)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditRecord(rec)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded text-xs font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteRecord(rec)}
                          className="px-3 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded text-xs font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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

export default StockOut;

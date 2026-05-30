import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ Username: '', Password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.Username.trim()) errs.Username = 'Username is required.';
    if (!form.Password.trim()) errs.Password = 'Password is required.';
    return errs;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      await login(form.Username, form.Password);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <span className="text-green-700 font-bold text-2xl">S</span>
          </div>
          <h1 className="text-3xl font-bold text-white">SIMS</h1>
          <p className="text-green-200 mt-1 text-sm">SmartPark Stock Inventory Management</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-slate-700 mb-6">Sign in to your account</h2>

          {apiError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
              <span>⚠</span> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-600 mb-1" htmlFor="Username">
                Username
              </label>
              <input
                id="Username"
                name="Username"
                type="text"
                autoComplete="username"
                value={form.Username}
                onChange={handleChange}
                placeholder="Enter your username"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
                  errors.Username ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              />
              {errors.Username && (
                <p className="mt-1 text-xs text-red-600">{errors.Username}</p>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-600 mb-1" htmlFor="Password">
                Password
              </label>
              <input
                id="Password"
                name="Password"
                type="password"
                autoComplete="current-password"
                value={form.Password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
                  errors.Password ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              />
              {errors.Password && (
                <p className="mt-1 text-xs text-red-600">{errors.Password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-green-300 text-xs mt-6">
          Rubavu District, Rwanda © {new Date().getFullYear()} SmartPark
        </p>
      </div>
    </div>
  );
};

export default Login;

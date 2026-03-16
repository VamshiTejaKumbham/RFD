import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../../redux/slices/authSlice';
import { getDefaultRoute } from '../../utils/roleRoutes';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', form);
      dispatch(loginSuccess(data));
      toast.success(`Welcome, ${data.user.fullName}!`);
      navigate(getDefaultRoute(data.user.role));
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch(loginFailure(msg));
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="bg-gray-900 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h1 className="text-yellow-400 text-2xl font-bold mb-1 text-center">
          ⛏ RockGuard
        </h1>
        <p className="text-gray-400 text-sm text-center mb-6">
          AI-Powered Rockfall Detection System
        </p>

        {/* Test Credentials Helper */}
        <div className="bg-gray-800 rounded-lg p-3 mb-5 text-xs text-gray-400 space-y-1">
          <p className="text-gray-300 font-semibold mb-2">🔑 Test Credentials</p>
          <p><span className="text-yellow-400">Miner:</span> miner1 / miner123</p>
          <p><span className="text-blue-400">Planner:</span> planner1 / planner123</p>
          <p><span className="text-green-400">Admin:</span> admin1 / admin123</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-gray-300 text-sm mb-1 block">Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              placeholder="Enter username"
              className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-lg
                border border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="text-gray-300 text-sm mb-1 block">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Enter password"
              className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-lg
                border border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold
              py-2.5 rounded-lg transition disabled:opacity-50 mt-2">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
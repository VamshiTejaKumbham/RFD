import { useState } from 'react';
import { Users, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ROLES } from '../../constants';

// Mock users — replace with API fetch in Phase 4
const mockUsers = [
  { id: 1, fullName: 'Arjun Mehta', username: 'arjun_m', role: 'miner', email: 'arjun@mine.com', active: true },
  { id: 2, fullName: 'Priya Sharma', username: 'priya_s', role: 'planner', email: 'priya@mine.com', active: true },
  { id: 3, fullName: 'Admin User', username: 'admin1', role: 'administrator', email: 'admin@mine.com', active: true },
  { id: 4, fullName: 'Ravi Kumar', username: 'ravi_k', role: 'miner', email: 'ravi@mine.com', active: false },
];

const roleBadge = {
  miner: 'bg-blue-100 text-blue-700',
  planner: 'bg-purple-100 text-purple-700',
  administrator: 'bg-green-100 text-green-700',
};

const UserManagement = () => {
  const [users, setUsers] = useState(mockUsers);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    fullName: '', username: '', email: '',
    password: '', role: ROLES.MINER,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      toast.success('User created successfully!');
      setShowForm(false);
      setForm({ fullName: '', username: '', email: '', password: '', role: ROLES.MINER });
    } catch {
      toast.error('Failed to create user.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    toast.success('User removed.');
  };

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users size={22} className="text-blue-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-800">User Management</h1>
            <p className="text-gray-500 text-sm">Create, update, and manage user accounts.</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 
            text-white text-sm px-4 py-2 rounded-lg transition">
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Cancel' : 'Add User'}
        </button>
      </div>

      {/* Create User Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <p className="text-sm font-semibold text-gray-700 mb-4">New User</p>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: 'fullName', label: 'Full Name', type: 'text' },
              { name: 'username', label: 'Username', type: 'text' },
              { name: 'email', label: 'Email', type: 'email' },
              { name: 'password', label: 'Password', type: 'password' },
            ].map(({ name, label, type }) => (
              <div key={name}>
                <label className="text-sm text-gray-600 mb-1 block">{label}</label>
                <input
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 
                    text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            ))}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Role</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400">
                <option value={ROLES.MINER}>Miner</option>
                <option value={ROLES.PLANNER}>Planner</option>
                <option value={ROLES.ADMIN}>Administrator</option>
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm 
                  px-6 py-2 rounded-lg transition disabled:opacity-50">
                {loading ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Username</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{u.fullName}</td>
                  <td className="px-4 py-3 text-gray-500">{u.username}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold capitalize
                      ${roleBadge[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold
                      ${u.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {u.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="text-red-500 hover:text-red-700 transition p-1 rounded">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
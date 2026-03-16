import { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ClipboardList, Plus, X } from 'lucide-react';
import { getRiskBadgeClass } from '../../utils/riskHelpers';

const STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];

const statusColors = {
  scheduled: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

// Mock assignments — replace with API fetch in Phase 4
const mockAssignments = [
  { _id: '1', workType: 'Blasting', zoneId: { zoneName: 'Zone A' },
    scheduledStart: '2025-02-17T08:00:00', scheduledEnd: '2025-02-17T12:00:00',
    status: 'in_progress', requiredEquipment: ['Helmet', 'PPE'] },
  { _id: '2', workType: 'Drilling', zoneId: { zoneName: 'Zone C' },
    scheduledStart: '2025-02-18T09:00:00', scheduledEnd: '2025-02-18T14:00:00',
    status: 'scheduled', requiredEquipment: ['Drill', 'Gloves'] },
  { _id: '3', workType: 'Surveying', zoneId: { zoneName: 'Zone B' },
    scheduledStart: '2025-02-16T07:00:00', scheduledEnd: '2025-02-16T11:00:00',
    status: 'completed', requiredEquipment: ['GPS', 'Helmet'] },
];

const WorkAssignments = () => {
  const [assignments] = useState(mockAssignments);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    workType: '', zoneId: '', scheduledStart: '',
    scheduledEnd: '', requiredEquipment: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/work-assignments', {
        ...form,
        requiredEquipment: form.requiredEquipment.split(',').map((s) => s.trim()),
      });
      toast.success('Assignment created!');
      setShowForm(false);
    } catch {
      toast.error('Failed to create assignment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardList size={22} className="text-blue-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-800">Work Assignments</h1>
            <p className="text-gray-500 text-sm">
              Manage work schedules and zone assignments.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 
            text-white text-sm px-4 py-2 rounded-lg transition">
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Cancel' : 'New Assignment'}
        </button>
      </div>

      {/* New Assignment Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <p className="text-sm font-semibold text-gray-700 mb-4">Create New Assignment</p>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Work Type</label>
              <input
                name="workType"
                value={form.workType}
                onChange={handleChange}
                required
                placeholder="e.g. Blasting, Drilling"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Zone ID</label>
              <input
                name="zoneId"
                value={form.zoneId}
                onChange={handleChange}
                required
                placeholder="Zone ID from system"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Start Time</label>
              <input
                type="datetime-local"
                name="scheduledStart"
                value={form.scheduledStart}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">End Time</label>
              <input
                type="datetime-local"
                name="scheduledEnd"
                value={form.scheduledEnd}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-gray-600 mb-1 block">
                Required Equipment <span className="text-gray-400">(comma separated)</span>
              </label>
              <input
                name="requiredEquipment"
                value={form.requiredEquipment}
                onChange={handleChange}
                placeholder="Helmet, PPE, Drill"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm 
                  px-6 py-2 rounded-lg transition disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Assignment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assignment Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Work Type</th>
                <th className="px-4 py-3 text-left">Zone</th>
                <th className="px-4 py-3 text-left">Start</th>
                <th className="px-4 py-3 text-left">End</th>
                <th className="px-4 py-3 text-left">Equipment</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {assignments.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{a.workType}</td>
                  <td className="px-4 py-3 text-gray-600">{a.zoneId?.zoneName || 'N/A'}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(a.scheduledStart).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(a.scheduledEnd).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {a.requiredEquipment?.join(', ')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold capitalize
                      ${statusColors[a.status]}`}>
                      {a.status.replace('_', ' ')}
                    </span>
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

export default WorkAssignments;
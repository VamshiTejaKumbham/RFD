import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ClipboardList, Plus, X } from 'lucide-react';

const statusColors = {
  scheduled: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

const EMPTY_FORM = {
  workType: '',
  zoneId: '',
  scheduledStart: '',
  scheduledEnd: '',
  requiredEquipment: '',
  assignedUserIds: '',
};

const WorkAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [zones, setZones] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Fetch assignments and zones on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignRes, zoneRes] = await Promise.all([
          api.get('/work-assignments'),
          api.get('/zones'),
        ]);
        setAssignments(assignRes.data.assignments || []);
        setZones(zoneRes.data.zones || []);
      } catch {
        toast.error('Failed to load data.');
      } finally {
        setFetching(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        workType: form.workType,
        zoneId: form.zoneId,
        scheduledStart: form.scheduledStart,
        scheduledEnd: form.scheduledEnd,
        requiredEquipment: form.requiredEquipment
          ? form.requiredEquipment
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        assignedUserIds: form.assignedUserIds
          ? form.assignedUserIds
              .split(',')
              .map((s) => parseInt(s.trim()))
              .filter((n) => !isNaN(n))
          : [],
      };

      const res = await api.post('/work-assignments', payload);
      // Prepend new assignment to list
      setAssignments((prev) => [res.data.assignment, ...prev]);
      toast.success('Assignment created!');
      setShowForm(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to create assignment.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardList size={22} className="text-blue-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-800">Work Assignments</h1>
            <p className="text-sm text-gray-500">Manage work schedules and zone assignments.</p>
          </div>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setForm(EMPTY_FORM);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition hover:bg-blue-700"
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Cancel' : 'New Assignment'}
        </button>
      </div>

      {/* New Assignment Form */}
      {showForm && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="mb-4 text-sm font-semibold text-gray-700">Create New Assignment</p>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Work Type */}
            <div>
              <label className="mb-1 block text-sm text-gray-600">Work Type</label>
              <input
                name="workType"
                value={form.workType}
                onChange={handleChange}
                required
                placeholder="e.g. Blasting, Drilling"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Zone — dropdown populated from API */}
            <div>
              <label className="mb-1 block text-sm text-gray-600">Zone</label>
              <select
                name="zoneId"
                value={form.zoneId}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select a zone</option>
                {zones.map((z) => (
                  <option key={z._id} value={z._id}>
                    {z.zoneName} {z.zoneType ? `(${z.zoneType})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Start Time */}
            <div>
              <label className="mb-1 block text-sm text-gray-600">Start Time</label>
              <input
                type="datetime-local"
                name="scheduledStart"
                value={form.scheduledStart}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* End Time */}
            <div>
              <label className="mb-1 block text-sm text-gray-600">End Time</label>
              <input
                type="datetime-local"
                name="scheduledEnd"
                value={form.scheduledEnd}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Assigned User IDs */}
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm text-gray-600">
                Assigned User IDs <span className="text-gray-400">(comma separated numbers)</span>
              </label>
              <input
                name="assignedUserIds"
                value={form.assignedUserIds}
                onChange={handleChange}
                placeholder="101, 102, 103"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Required Equipment */}
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm text-gray-600">
                Required Equipment <span className="text-gray-400">(comma separated)</span>
              </label>
              <input
                name="requiredEquipment"
                value={form.requiredEquipment}
                onChange={handleChange}
                placeholder="Helmet, PPE, Drill"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="flex justify-end md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-2 text-sm text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Assignment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assignment Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        {fetching ? (
          <div className="p-8 text-center text-sm text-gray-400">Loading assignments...</div>
        ) : assignments.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">No assignments found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Work Type</th>
                  <th className="px-4 py-3 text-left">Zone</th>
                  <th className="px-4 py-3 text-left">Start</th>
                  <th className="px-4 py-3 text-left">End</th>
                  <th className="px-4 py-3 text-left">Equipment</th>
                  <th className="px-4 py-3 text-left">Assigned Users</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {assignments.map((a) => (
                  <tr key={a._id} className="transition hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{a.workType}</td>
                    <td className="px-4 py-3 text-gray-600">{a.zoneId?.zoneName || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(a.scheduledStart).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(a.scheduledEnd).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {a.requiredEquipment?.join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {a.assignedUserIds?.join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${statusColors[a.status]}`}
                      >
                        {a.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkAssignments;

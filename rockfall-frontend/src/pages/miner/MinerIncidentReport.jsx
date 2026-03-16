import { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { FileText, MapPin, AlertTriangle } from 'lucide-react';

const INCIDENT_TYPES = ['rockfall', 'near_miss', 'false_alarm'];
const SEVERITIES = ['low', 'moderate', 'high', 'critical'];

const MinerIncidentReport = () => {
  const [form, setForm] = useState({
    incidentType: '',
    severity: '',
    description: '',
    location: { latitude: '', longitude: '' },
    investigationNotes: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'latitude' || name === 'longitude') {
      setForm((prev) => ({
        ...prev,
        location: { ...prev.location, [name]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          location: {
            latitude: pos.coords.latitude.toFixed(6),
            longitude: pos.coords.longitude.toFixed(6),
          },
        }));
        toast.success('Location captured!');
      },
      () => toast.error('Unable to fetch location.')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.incidentType || !form.severity || !form.description) {
      toast.error('Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/incidents', {
        ...form,
        location: {
          type: 'Point',
          coordinates: [
            parseFloat(form.location.longitude),
            parseFloat(form.location.latitude),
          ],
        },
      });
      toast.success('Incident reported successfully!');
      setSubmitted(true);
    } catch {
      toast.error('Failed to submit report. Try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-6 max-w-xl mx-auto flex flex-col items-center 
        justify-center gap-4 py-24 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center 
          justify-center text-green-600 text-3xl">✓</div>
        <h2 className="text-xl font-bold text-gray-800">Report Submitted</h2>
        <p className="text-gray-500 text-sm">
          Your incident has been logged. Safety team has been notified.
        </p>
        <button
          onClick={() => { setSubmitted(false); setForm({ incidentType: '', severity: '',
            description: '', location: { latitude: '', longitude: '' }, investigationNotes: '' }); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 
            rounded-lg text-sm transition">
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <FileText size={22} className="text-blue-600" />
        <div>
          <h1 className="text-xl font-bold text-gray-800">Report Incident</h1>
          <p className="text-gray-500 text-sm">
            Submit a rockfall event or near-miss report.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm 
        border p-6 flex flex-col gap-5">

        {/* Incident Type */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Incident Type <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3 flex-wrap">
            {INCIDENT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setForm((p) => ({ ...p, incidentType: type }))}
                className={`px-4 py-2 rounded-lg text-sm border transition capitalize
                  ${form.incidentType === type
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'}`}>
                {type.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Severity */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Severity <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3 flex-wrap">
            {SEVERITIES.map((s) => {
              const colors = {
                low: 'bg-green-500', moderate: 'bg-yellow-500',
                high: 'bg-orange-500', critical: 'bg-red-600',
              };
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, severity: s }))}
                  className={`px-4 py-2 rounded-lg text-sm border transition capitalize
                    ${form.severity === s
                      ? `${colors[s]} text-white border-transparent`
                      : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}`}>
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe what happened..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 
              text-sm outline-none focus:ring-2 focus:ring-blue-400 resize-none"
          />
        </div>

        {/* Location */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-medium text-gray-700">Location</label>
            <button
              type="button"
              onClick={handleGetLocation}
              className="flex items-center gap-1 text-xs text-blue-600 
                hover:text-blue-800 transition">
              <MapPin size={13} /> Use My Location
            </button>
          </div>
          <div className="flex gap-3">
            <input
              name="latitude"
              value={form.location.latitude}
              onChange={handleChange}
              placeholder="Latitude"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 
                text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              name="longitude"
              value={form.location.longitude}
              onChange={handleChange}
              placeholder="Longitude"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 
                text-sm outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>

        {/* Investigation Notes */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Additional Notes
          </label>
          <textarea
            name="investigationNotes"
            value={form.investigationNotes}
            onChange={handleChange}
            rows={2}
            placeholder="Any additional observations..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 
              text-sm outline-none focus:ring-2 focus:ring-blue-400 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold 
            py-2.5 rounded-lg text-sm transition disabled:opacity-50 
            flex items-center justify-center gap-2">
          <AlertTriangle size={16} />
          {loading ? 'Submitting...' : 'Submit Incident Report'}
        </button>
      </form>
    </div>
  );
};

export default MinerIncidentReport;
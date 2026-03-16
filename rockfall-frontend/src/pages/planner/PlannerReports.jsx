import { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import IncidentChart from '../../components/charts/IncidentChart';
import { FileText, Download } from 'lucide-react';

const REPORT_TYPES = [
  { id: 'risk_summary', label: 'Risk Summary Report' },
  { id: 'incident_log', label: 'Incident Log Report' },
  { id: 'zone_analysis', label: 'Zone Analysis Report' },
  { id: 'alert_history', label: 'Alert History Report' },
];

const PlannerReports = () => {
  const [form, setForm] = useState({
    reportType: 'risk_summary',
    startDate: '',
    endDate: '',
    riskLevel: 'all',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate) {
      toast.error('Please select a date range.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/reports/generate', form, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${form.reportType}_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch {
      toast.error('Report generation failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <FileText size={22} className="text-blue-600" />
        <div>
          <h1 className="text-xl font-bold text-gray-800">Reports</h1>
          <p className="text-gray-500 text-sm">Generate and download operational reports.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Report Generator */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <p className="text-sm font-semibold text-gray-700 mb-4">Generate Report</p>
          <form onSubmit={handleGenerate} className="flex flex-col gap-4">

            <div>
              <label className="text-sm text-gray-600 mb-1 block">Report Type</label>
              <select
                name="reportType"
                value={form.reportType}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400">
                {REPORT_TYPES.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 
                    text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 
                    text-sm outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600 mb-1 block">Filter by Risk Level</label>
              <select
                name="riskLevel"
                value={form.riskLevel}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 
                  text-sm outline-none focus:ring-2 focus:ring-blue-400">
                <option value="all">All Levels</option>
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-blue-600 
                hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg 
                text-sm transition disabled:opacity-50">
              <Download size={16} />
              {loading ? 'Generating...' : 'Generate & Download PDF'}
            </button>
          </form>
        </div>

        {/* Incident Chart */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">
            Incident History (Last 6 Months)
          </p>
          <div className="h-72">
            <IncidentChart />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlannerReports;
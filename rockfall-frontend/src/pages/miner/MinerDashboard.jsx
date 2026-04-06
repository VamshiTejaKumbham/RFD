import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import RiskMap from '../../components/map/RiskMap';
import AlertBanner from '../../components/common/AlertBanner';
import AIAssistant from '../../components/chatbot/AIAssistant';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { setZones } from '../../redux/slices/riskSlice';
import { setAlerts } from '../../redux/slices/alertSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Bot, X } from 'lucide-react';

const MinerDashboard = () => {
  const dispatch = useDispatch();
  const [aiOpen, setAiOpen] = useState(false);
  const alerts = useSelector((state) => state.alerts.alerts).slice(0, 3);
  const zones = useSelector((state) => state.risk.zones);
  const lastUpdated = useSelector((state) => state.risk.lastUpdated);
  const loading = useSelector((state) => state.risk.loading);

  // Fetch zones and alerts on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zonesRes, alertsRes] = await Promise.all([
          api.get('/zones'),
          api.get('/alerts/my'),
        ]);

        dispatch(setZones(zonesRes.data.zones || []));
        dispatch(setAlerts(alertsRes.data.alerts || []));
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error('Dashboard fetch error:', error);
      }
    };

    fetchData();
  }, [dispatch]);

  const highRiskCount = zones.filter(
    (z) => z.riskLevel === 'high' || z.riskLevel === 'critical'
  ).length;

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <div className="flex gap-4 p-4" style={{ height: 'calc(100vh - 7rem)' }}>
      {/* Left Panel */}
      <div className="flex w-72 shrink-0 flex-col gap-4">
        {/* Status Cards */}
        <div className="rounded-xl border border-white/20 bg-white/20 p-4 shadow-lg backdrop-blur-md">
          <p className="text-gray mb-1 text-xs font-semibold uppercase">High Risk Zones</p>
          <p className="text-3xl font-bold text-red-500">{highRiskCount}</p>
        </div>
        <div className="rounded-xl border border-white/20 bg-white/20 p-4 shadow-lg backdrop-blur-md">
          <p className="text-gray mb-1 text-xs font-semibold uppercase">Last Updated</p>
          <p className="text-sm font-medium text-gray-700">
            {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'N/A'}
          </p>
        </div>

        {/* Recent Alerts */}
        <div className="flex-1 overflow-auto rounded-xl border border-white/20 bg-white/20 p-4 shadow-lg backdrop-blur-xl">
          <p className="text-gray mb-3 text-xs font-semibold uppercase">Recent Alerts</p>
          {alerts.length === 0 ? (
            <p className="text-xs text-gray-400">No active alerts</p>
          ) : (
            alerts.map((a) => <AlertBanner key={a._id} alert={a} />)
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 overflow-hidden rounded-xl border border-white/20 shadow-sm backdrop-blur-md">
        <RiskMap />
      </div>

      {/* AI Assistant */}
      <button
        onClick={() => setAiOpen((prev) => !prev)}
        className="text-gray fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full border border-white/20 bg-white/20 px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition hover:bg-white/30 active:scale-95"
      >
        <Bot size={18} />
        {!aiOpen && <span>AI Assistant</span>}
        {aiOpen && <X size={16} />}
      </button>

      {/* Floating AI Panel */}
      <div
        className={`fixed bottom-20 right-6 z-40 w-80 rounded-2xl border border-white/10 bg-white shadow-2xl transition-all duration-300 ease-out ${
          aiOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
        style={{ height: '480px' }}
      >
        <AIAssistant />
      </div>
    </div>
  );
};

export default MinerDashboard;
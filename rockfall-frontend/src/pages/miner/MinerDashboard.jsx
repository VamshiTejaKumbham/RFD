import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import RiskMap from '../../components/map/RiskMap';
import AlertBanner from '../../components/common/AlertBanner';
import AIAssistant from '../../components/chatbot/AIAssistant';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { setZones } from '../../redux/slices/riskSlice';
import { setAlerts } from '../../redux/slices/alertSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const MinerDashboard = () => {
  const dispatch = useDispatch();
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
    <div className="flex gap-4 p-4 h-full">
      {/* Left Panel */}
      <div className="flex flex-col gap-4 w-72 shrink-0">
        {/* Status Cards */}
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">High Risk Zones</p>
          <p className="text-3xl font-bold text-red-500">{highRiskCount}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Last Updated</p>
          <p className="text-sm font-medium text-gray-700">
            {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'N/A'}
          </p>
        </div>

        {/* Recent Alerts */}
        <div className="bg-white rounded-xl p-4 shadow-sm border flex-1 overflow-auto">
          <p className="text-sm font-semibold text-gray-700 mb-3">Recent Alerts</p>
          {alerts.length === 0 ? (
            <p className="text-xs text-gray-400">No active alerts</p>
          ) : (
            alerts.map((a) => <AlertBanner key={a._id} alert={a} />)
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 rounded-xl overflow-hidden shadow-sm border bg-white">
        <RiskMap />
      </div>

      {/* AI Assistant */}
      <div className="w-72 shrink-0">
        <AIAssistant />
      </div>
    </div>
  );
};

export default MinerDashboard;
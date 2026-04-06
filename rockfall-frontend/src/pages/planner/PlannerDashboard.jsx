import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import RiskMap from '../../components/map/RiskMap';
import { getRiskBadgeClass, getRiskLabel, formatTimestamp } from '../../utils/riskHelpers';
import { BarChart2, AlertTriangle, Map, CheckSquare } from 'lucide-react';
import RiskTrendChart from '../../components/charts/RiskTrendChart';
import AIAssistant from '../../components/chatbot/AIAssistant';
import { setZones } from '../../redux/slices/riskSlice';
import { setAlerts } from '../../redux/slices/alertSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Bot, X } from 'lucide-react';


const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-xl p-4 shadow-sm border flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const PlannerDashboard = () => {
  const dispatch = useDispatch();
    const [aiOpen, setAiOpen] = useState(false);
  const zones = useSelector((state) => state.risk.zones);
  const alerts = useSelector((state) => state.alerts.alerts);
  const lastUpdated = useSelector((state) => state.risk.lastUpdated);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zonesRes, alertsRes] = await Promise.all([
          api.get('/zones'),
          api.get('/alerts'),
        ]);

        dispatch(setZones(zonesRes.data.zones || []));
        dispatch(setAlerts(alertsRes.data.alerts || []));
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error(error);
      }
    };

    fetchData();
  }, [dispatch]);

  const criticalZones = zones.filter((z) => z.riskLevel === 'critical').length;
  const highZones = zones.filter((z) => z.riskLevel === 'high').length;
  const unacknowledged = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Planner Dashboard</h1>
        <p className="text-sm text-gray-500">
          Risk analytics and operational overview.{' '}
          {lastUpdated && (
            <span className="text-blue-500">Last updated: {formatTimestamp(lastUpdated)}</span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={Map} label="Total Zones" value={zones.length} color="bg-blue-500" />
        <StatCard
          icon={AlertTriangle}
          label="Critical Zones"
          value={criticalZones}
          color="bg-red-600"
        />
        <StatCard
          icon={BarChart2}
          label="High Risk Zones"
          value={highZones}
          color="bg-orange-500"
        />
        <StatCard
          icon={CheckSquare}
          label="Unacknowledged Alerts"
          value={unacknowledged}
          color="bg-yellow-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="h-80 overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="border-b px-4 py-3">
            <p className="text-sm font-semibold text-gray-700">Live Risk Map</p>
          </div>
          <div className="h-[calc(100%-48px)]">
            <RiskMap />
          </div>
        </div>

        <div className="h-80 rounded-xl border bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm font-semibold text-gray-700">Risk Trend (Last 7 Days)</p>
          <RiskTrendChart />
        </div>

        <div className="rounded-xl border bg-white shadow-sm">
          <div className="border-b px-4 py-3">
            <p className="text-sm font-semibold text-gray-700">Zone Risk Summary</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Zone Name</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Risk Level</th>
                  <th className="px-4 py-3 text-left">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {zones.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                      No zones loaded yet.
                    </td>
                  </tr>
                ) : (
                  zones.map((zone) => (
                    <tr key={zone._id} className="transition hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{zone.zoneName}</td>
                      <td className="px-4 py-3 capitalize text-gray-500">
                        {zone.zoneType?.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${getRiskBadgeClass(zone.riskLevel)}`}
                        >
                          {getRiskLabel(zone.riskLevel)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {zone.confidenceScore
                          ? `${(zone.confidenceScore * 100).toFixed(1)}%`
                          : 'N/A'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <button
        onClick={() => setAiOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-blue-700 active:scale-95"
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

export default PlannerDashboard;
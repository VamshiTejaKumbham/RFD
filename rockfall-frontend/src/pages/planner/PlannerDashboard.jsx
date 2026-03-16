import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import RiskMap from '../../components/map/RiskMap';
import { getRiskBadgeClass, getRiskLabel, formatTimestamp } from '../../utils/riskHelpers';
import { BarChart2, AlertTriangle, Map, CheckSquare } from 'lucide-react';
import RiskTrendChart from '../../components/charts/RiskTrendChart';
import { setZones } from '../../redux/slices/riskSlice';
import { setAlerts } from '../../redux/slices/alertSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';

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
    <div className="p-6 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Planner Dashboard</h1>
        <p className="text-gray-500 text-sm">
          Risk analytics and operational overview.{' '}
          {lastUpdated && (
            <span className="text-blue-500">
              Last updated: {formatTimestamp(lastUpdated)}
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Map} label="Total Zones" value={zones.length} color="bg-blue-500" />
        <StatCard icon={AlertTriangle} label="Critical Zones" value={criticalZones} color="bg-red-600" />
        <StatCard icon={BarChart2} label="High Risk Zones" value={highZones} color="bg-orange-500" />
        <StatCard icon={CheckSquare} label="Unacknowledged Alerts" value={unacknowledged} color="bg-yellow-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden h-80">
          <div className="px-4 py-3 border-b">
            <p className="text-sm font-semibold text-gray-700">Live Risk Map</p>
          </div>
          <div className="h-[calc(100%-48px)]">
            <RiskMap />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-4 h-80">
          <p className="text-sm font-semibold text-gray-700 mb-3">Risk Trend (Last 7 Days)</p>
          <RiskTrendChart />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="px-4 py-3 border-b">
          <p className="text-sm font-semibold text-gray-700">Zone Risk Summary</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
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
                  <tr key={zone._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {zone.zoneName}
                    </td>
                    <td className="px-4 py-3 text-gray-500 capitalize">
                      {zone.zoneType?.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold
                        ${getRiskBadgeClass(zone.riskLevel)}`}>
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
  );
};

export default PlannerDashboard;
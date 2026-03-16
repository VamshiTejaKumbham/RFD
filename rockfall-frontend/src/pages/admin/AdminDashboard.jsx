import { Activity, Users, Cpu, AlertTriangle } from 'lucide-react';
import RiskTrendChart from '../../components/charts/RiskTrendChart';
import IncidentChart from '../../components/charts/IncidentChart';

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-white rounded-xl p-4 shadow-sm border flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

// Mock system stats — replace with API in Phase 4
const stats = {
  totalUsers: 48,
  activeSensors: 32,
  totalSensors: 35,
  unresolvedAlerts: 7,
  systemUptime: '99.8%',
};

const AdminDashboard = () => (
  <div className="p-6 flex flex-col gap-6">
    <div>
      <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
      <p className="text-gray-500 text-sm">System overview and performance metrics.</p>
    </div>

    {/* Stat Cards */}
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard icon={Users} label="Total Users" value={stats.totalUsers}
        sub="Across all roles" color="bg-blue-500" />
      <StatCard icon={Cpu} label="Active Sensors"
        value={`${stats.activeSensors}/${stats.totalSensors}`}
        sub="LiDAR & Seismic" color="bg-green-500" />
      <StatCard icon={AlertTriangle} label="Unresolved Alerts"
        value={stats.unresolvedAlerts} sub="Requires attention" color="bg-red-500" />
      <StatCard icon={Activity} label="System Uptime"
        value={stats.systemUptime} sub="Last 30 days" color="bg-purple-500" />
    </div>

    {/* Charts */}
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <div className="bg-white rounded-xl shadow-sm border p-4 h-72">
        <p className="text-sm font-semibold text-gray-700 mb-3">Risk Trend (Last 7 Days)</p>
        <RiskTrendChart />
      </div>
      <div className="bg-white rounded-xl shadow-sm border p-4 h-72">
        <p className="text-sm font-semibold text-gray-700 mb-3">Incident History</p>
        <IncidentChart />
      </div>
    </div>
  </div>
);

export default AdminDashboard;
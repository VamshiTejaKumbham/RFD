import { Activity, Server, Database, Wifi } from 'lucide-react';
import { useSelector } from 'react-redux';

const HealthCard = ({ icon: Icon, label, value, status, color }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <div className="flex-1">
      <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
      <p className="text-xl font-bold text-gray-800 mt-0.5">{value}</p>
    </div>
    <span className={`text-xs px-2 py-1 rounded-full font-semibold
      ${status === 'Healthy' ? 'bg-green-100 text-green-700' :
        status === 'Warning' ? 'bg-yellow-100 text-yellow-700' :
        'bg-red-100 text-red-700'}`}>
      {status}
    </span>
  </div>
);

// Mock metrics — replace with API in Phase 4
const mockMetrics = {
  cpuUsage: '42%',
  memoryUsage: '61%',
  dbResponseTime: '18ms',
  apiResponseTime: '124ms',
  activeSessions: 14,
};

const SystemHealth = () => {
  const connected = useSelector((state) => state.socket.connected);

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Activity size={22} className="text-blue-600" />
        <div>
          <h1 className="text-xl font-bold text-gray-800">System Health</h1>
          <p className="text-gray-500 text-sm">Monitor server and database performance metrics.</p>
        </div>
      </div>

      {/* Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <HealthCard icon={Server} label="CPU Usage"
          value={mockMetrics.cpuUsage} status="Healthy" color="bg-blue-500" />
        <HealthCard icon={Server} label="Memory Usage"
          value={mockMetrics.memoryUsage} status="Warning" color="bg-yellow-500" />
        <HealthCard icon={Database} label="DB Response Time"
          value={mockMetrics.dbResponseTime} status="Healthy" color="bg-green-500" />
        <HealthCard icon={Activity} label="API Response Time"
          value={mockMetrics.apiResponseTime} status="Healthy" color="bg-purple-500" />
        <HealthCard icon={Wifi} label="WebSocket"
          value={connected ? 'Connected' : 'Disconnected'}
          status={connected ? 'Healthy' : 'Critical'} color="bg-indigo-500" />
        <HealthCard icon={Activity} label="Active Sessions"
          value={mockMetrics.activeSessions} status="Healthy" color="bg-teal-500" />
      </div>

      {/* System Log Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border p-5">
        <p className="text-sm font-semibold text-gray-700 mb-3">Recent System Logs</p>
        <div className="flex flex-col gap-2 font-mono text-xs text-gray-600">
          {[
            { time: '14:32:01', level: 'INFO', msg: 'Risk assessment completed for Zone A' },
            { time: '14:31:45', level: 'INFO', msg: 'LiDAR data ingested from sensor LDR-001' },
            { time: '14:30:12', level: 'WARN', msg: 'Sensor SES-002 missed heartbeat' },
            { time: '14:29:55', level: 'INFO', msg: 'Alert generated for Zone C - High Risk' },
            { time: '14:28:30', level: 'INFO', msg: 'User arjun_m acknowledged alert #ALT-084' },
          ].map((log, i) => (
            <div key={i} className="flex items-start gap-3 py-1.5 border-b last:border-0">
              <span className="text-gray-400 shrink-0">{log.time}</span>
              <span className={`shrink-0 font-bold 
                ${log.level === 'WARN' ? 'text-yellow-600' :
                  log.level === 'ERROR' ? 'text-red-600' : 'text-green-600'}`}>
                [{log.level}]
              </span>
              <span>{log.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SystemHealth;
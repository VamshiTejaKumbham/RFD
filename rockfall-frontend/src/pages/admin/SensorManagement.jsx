import { Cpu, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { formatTimestamp } from '../../utils/riskHelpers';

// Mock sensors — replace with API fetch in Phase 4
const mockSensors = [
  { _id: '1', sensorId: 'LDR-001', sensorType: 'lidar', status: 'active', lastCommunication: new Date().toISOString() },
  { _id: '2', sensorId: 'LDR-002', sensorType: 'lidar', status: 'maintenance', lastCommunication: new Date(Date.now() - 36e5).toISOString() },
  { _id: '3', sensorId: 'SES-001', sensorType: 'seismic', status: 'active', lastCommunication: new Date().toISOString() },
  { _id: '4', sensorId: 'SES-002', sensorType: 'seismic', status: 'inactive', lastCommunication: new Date(Date.now() - 72e5).toISOString() },
  { _id: '5', sensorId: 'SES-003', sensorType: 'seismic', status: 'active', lastCommunication: new Date().toISOString() },
];

const statusIcon = {
  active: <CheckCircle size={15} className="text-green-500" />,
  maintenance: <Clock size={15} className="text-yellow-500" />,
  inactive: <AlertCircle size={15} className="text-red-500" />,
};

const statusBadge = {
  active: 'bg-green-100 text-green-700',
  maintenance: 'bg-yellow-100 text-yellow-700',
  inactive: 'bg-red-100 text-red-700',
};

const SensorManagement = () => {
  const active = mockSensors.filter((s) => s.status === 'active').length;
  const maintenance = mockSensors.filter((s) => s.status === 'maintenance').length;
  const inactive = mockSensors.filter((s) => s.status === 'inactive').length;

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Cpu size={22} className="text-blue-600" />
        <div>
          <h1 className="text-xl font-bold text-gray-800">Sensor Management</h1>
          <p className="text-gray-500 text-sm">Monitor and configure LiDAR and seismic sensors.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active', value: active, color: 'bg-green-500' },
          { label: 'Maintenance', value: maintenance, color: 'bg-yellow-500' },
          { label: 'Inactive', value: inactive, color: 'bg-red-500' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl p-4 shadow-sm border flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${color}`} />
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">{label}</p>
              <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sensor Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Sensor ID</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Last Communication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mockSensors.map((s) => (
                <tr key={s._id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{s.sensorId}</td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{s.sensorType}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 
                      rounded-full font-semibold capitalize ${statusBadge[s.status]}`}>
                      {statusIcon[s.status]}
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {formatTimestamp(s.lastCommunication)}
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

export default SensorManagement;
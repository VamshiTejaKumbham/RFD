import { useSelector, useDispatch } from 'react-redux';
import { acknowledgeAlert } from '../../redux/slices/alertSlice';
import { getRiskBadgeClass, formatTimestamp } from '../../utils/riskHelpers';
import { Bell, CheckCircle } from 'lucide-react';

const MinerAlerts = () => {
  const dispatch = useDispatch();
  const alerts = useSelector((state) => state.alerts.alerts);

  const sorted = [...alerts].sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt)
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Bell size={22} className="text-blue-600" />
        <div>
          <h1 className="text-xl font-bold text-gray-800">My Alerts</h1>
          <p className="text-gray-500 text-sm">All alerts assigned to your location.</p>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
          <CheckCircle size={48} />
          <p className="text-lg font-medium">No alerts at this time</p>
          <p className="text-sm">Your area is currently safe. Stay alert.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((alert) => (
            <div
              key={alert._id}
              className={`p-4 rounded-xl border shadow-sm bg-white flex 
                items-start justify-between gap-4
                ${alert.alertLevel === 'critical' ? 'border-l-4 border-l-red-700' :
                  alert.alertLevel === 'danger' ? 'border-l-4 border-l-orange-500' :
                  'border-l-4 border-l-yellow-400'}`}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full 
                    ${getRiskBadgeClass(alert.alertLevel)}`}>
                    {alert.alertLevel.toUpperCase()}
                  </span>
                  {alert.acknowledged && (
                    <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle size={12} /> Acknowledged
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-800 mt-1">{alert.alertMessage}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatTimestamp(alert.generatedAt)}
                </p>
              </div>
              {!alert.acknowledged && (
                <button
                  onClick={() => dispatch(acknowledgeAlert(alert._id))}
                  className="shrink-0 text-xs bg-blue-600 hover:bg-blue-700 
                    text-white px-3 py-1.5 rounded-lg transition">
                  Acknowledge
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MinerAlerts;
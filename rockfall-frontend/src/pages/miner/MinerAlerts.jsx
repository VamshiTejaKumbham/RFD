import { useSelector, useDispatch } from 'react-redux';
import { acknowledgeAlertAsync, fetchMyAlerts } from '../../redux/slices/alertSlice';
import { getRiskBadgeClass, formatTimestamp } from '../../utils/riskHelpers';
import { Bell, CheckCircle } from 'lucide-react';
import { useEffect } from 'react';

const MinerAlerts = () => {
  const dispatch = useDispatch();
  const alerts = useSelector((state) => state.alerts.alerts);

  useEffect(() => {
    dispatch(fetchMyAlerts()); 
  }, [dispatch]);  

  const sorted = [...alerts].sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt)
  );

  return (
    <div className="mx-auto max-w-3xl border p-6">
      <div className="mb-6 flex items-center gap-2">
        <Bell size={22} className="text-blue-600" />
        <div>
          <h1 className="text-xl font-bold text-gray-800">My Alerts</h1>
          <p className="text-sm text-gray-500">All alerts assigned to your location.</p>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400">
          <CheckCircle size={48} />
          <p className="text-lg font-medium">No alerts at this time</p>
          <p className="text-sm">Your area is currently safe. Stay alert.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((alert) => (
            <div
              key={alert._id}
              className={`flex items-start justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm ${
                alert.alertLevel === 'critical'
                  ? 'border-l-4 border-l-red-700'
                  : alert.alertLevel === 'danger'
                    ? 'border-l-4 border-l-orange-500'
                    : 'border-l-4 border-l-yellow-400'
              }`}
            >
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${getRiskBadgeClass(alert.alertLevel)}`}
                  >
                    {alert.alertLevel.toUpperCase()}
                  </span>
                  {alert.acknowledged && (
                    <span className="flex items-center gap-1 text-xs font-medium text-green-600">
                      <CheckCircle size={12} /> Acknowledged
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-800">{alert.alertMessage}</p>
                <p className="mt-1 text-xs text-gray-400">{formatTimestamp(alert.generatedAt)}</p>
              </div>
              {!alert.acknowledged && (
                <button
                  onClick={() => dispatch(acknowledgeAlertAsync(alert._id))}
                  className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs text-white transition hover:bg-blue-700"
                >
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
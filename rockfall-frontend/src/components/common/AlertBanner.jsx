import { getRiskBadgeClass, formatTimestamp } from '../../utils/riskHelpers';
import { useDispatch } from 'react-redux';
import { acknowledgeAlert } from '../../redux/slices/alertSlice';

const AlertBanner = ({ alert }) => {
  const dispatch = useDispatch();

  return (
    <div className={`flex items-start justify-between p-4 rounded-lg border mb-2 
      ${alert.alertLevel === 'critical' ? 'border-red-700 bg-red-50' :
        alert.alertLevel === 'danger' ? 'border-orange-500 bg-orange-50' :
        'border-yellow-400 bg-yellow-50'}`}>
      <div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full 
          ${getRiskBadgeClass(alert.alertLevel)}`}>
          {alert.alertLevel.toUpperCase()}
        </span>
        <p className="mt-2 text-sm text-gray-800">{alert.alertMessage}</p>
        <p className="text-xs text-gray-500 mt-1">{formatTimestamp(alert.generatedAt)}</p>
      </div>
      {!alert.acknowledged && (
        <button
          onClick={() => dispatch(acknowledgeAlert(alert._id))}
          className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 ml-4 shrink-0">
          Acknowledge
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
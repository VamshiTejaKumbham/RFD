import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Bell, CheckCircle, X } from 'lucide-react';
import { acknowledgeAlert } from '../../redux/slices/alertSlice';
import { getRiskBadgeClass, formatTimestamp } from '../../utils/riskHelpers';
import api from '../../api/axios';

const NotificationPanel = () => {
  const dispatch = useDispatch();
  const alerts = useSelector((state) => state.alerts.alerts);
  const unreadCount = useSelector((state) => state.alerts.unreadCount);
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleAcknowledge = async (alertId) => {
    try {
      await api.post(`/alerts/${alertId}/acknowledge`);
      dispatch(acknowledgeAlert(alertId));
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-800 rounded-lg transition">
        <Bell size={20} className="text-white" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white
            text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-96 bg-white rounded-xl shadow-2xl
          border border-gray-200 z-50 max-h-96 overflow-hidden flex flex-col">
          
          {/* Header */}
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-800 text-sm">Notifications</p>
              <p className="text-xs text-gray-500">
                {unreadCount} unread alert{unreadCount !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-gray-200 rounded transition">
              <X size={16} className="text-gray-500" />
            </button>
          </div>

          {/* Alert List */}
          <div className="flex-1 overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <CheckCircle size={48} className="mb-2 opacity-50" />
                <p className="text-sm font-medium">No notifications</p>
                <p className="text-xs">You're all caught up!</p>
              </div>
            ) : (
              alerts.slice(0, 10).map((alert) => (
                <div
                  key={alert._id}
                  className={`px-4 py-3 border-b hover:bg-gray-50 transition
                    ${!alert.acknowledged ? 'bg-blue-50' : ''}`}>
                  
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                      ${getRiskBadgeClass(alert.alertLevel)}`}>
                      {alert.alertLevel?.toUpperCase()}
                    </span>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => handleAcknowledge(alert._id)}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                        Mark Read
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-gray-800 mb-1">{alert.alertMessage}</p>
                  
                  <p className="text-xs text-gray-400">
                    {formatTimestamp(alert.generatedAt)}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {alerts.length > 0 && (
            <div className="px-4 py-2 border-t bg-gray-50">
              <button
                onClick={() => setIsOpen(false)}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium w-full text-center">
                View All Alerts
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Bell, CheckCircle, X } from 'lucide-react';
import { acknowledgeAlert } from '../../redux/slices/alertSlice';
import { getRiskBadgeClass, formatTimestamp } from '../../utils/riskHelpers';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import AllAlertsPanel from './AllAlertsPanel';

const NotificationPanel = () => {
  const dispatch = useDispatch();
const navigate = useNavigate();
  const alerts = useSelector((state) => state.alerts.alerts);
  const unreadCount = useSelector((state) => state.alerts.unreadCount);
  const user = useSelector((state) => state.auth.user);
  const [isOpen, setIsOpen] = useState(false);
  const [allAlertsOpen, setAllAlertsOpen] = useState(false);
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
    const handleViewAll = () => {
      setIsOpen(false);
      if (user?.role === 'miner') {
        navigate('/miner/alerts'); // takes miner to their full alerts page
      } else {
        setAllAlertsOpen(true); // opens slide-over for planner/admin
      }
    };
  return (
    <>
      <div className="relative" ref={panelRef}>
        {/* Bell Icon Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative rounded-xl p-2 transition hover:bg-white/10"
        >
          <Bell size={20} className="text-white" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown Panel */}
        {isOpen && (
          <div className="absolute right-0 top-12 z-50 flex max-h-96 w-96 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b bg-gray-50 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-gray-800">Notifications</p>
                <p className="text-xs text-gray-500">
                  {unreadCount} unread alert{unreadCount !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded p-1 transition hover:bg-gray-200"
              >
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
                    className={`border-b px-4 py-3 transition hover:bg-gray-50 ${!alert.acknowledged ? 'bg-blue-50' : ''}`}
                  >
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${getRiskBadgeClass(alert.alertLevel)}`}
                      >
                        {alert.alertLevel?.toUpperCase()}
                      </span>
                      {!alert.acknowledged && (
                        <button
                          onClick={() => handleAcknowledge(alert._id)}
                          className="text-xs font-medium text-blue-600 hover:text-blue-800"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>

                    <p className="mb-1 text-sm text-gray-800">{alert.alertMessage}</p>

                    <p className="text-xs text-gray-400">{formatTimestamp(alert.generatedAt)}</p>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {alerts.length > 0 && (
              <div className="border-t bg-gray-50 px-4 py-2">
                <button
                  onClick={handleViewAll}
                  className="w-full text-center text-xs font-medium text-blue-600 hover:text-blue-800"
                >
                  View All Alerts
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <AllAlertsPanel isOpen={allAlertsOpen} onClose={() => setAllAlertsOpen(false)} />
    </>
  );
};

export default NotificationPanel;
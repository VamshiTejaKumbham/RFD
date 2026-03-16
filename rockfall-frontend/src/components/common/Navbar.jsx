import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { useSelector } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import NotificationPanel from './NotificationPanel';

const Navbar = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const connected = useSelector((state) => state.socket.connected);

  return (
    <nav className="bg-gray-900 text-white h-14 flex items-center justify-between px-6 shadow-md">
      <div className="flex items-center gap-3">
        <span className="text-yellow-400 font-bold text-lg">⛏ RockGuard</span>
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          connected ? 'bg-green-600' : 'bg-red-600'}`}>
          {connected ? 'Live' : 'Offline'}
        </span>
      </div>

      <div className="flex items-center gap-5">
        {/* Notification Panel */}
        <NotificationPanel />

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center
            justify-center text-sm font-bold">
            {user?.fullName?.[0] || 'U'}
          </div>
          <div className="text-sm">
            <p className="font-medium">{user?.fullName}</p>
            <p className="text-gray-400 text-xs capitalize">{user?.role}</p>
          </div>
        </div>

        <button
          onClick={() => dispatch(logout())}
          className="text-sm bg-red-600 hover:bg-red-700 px-3 py-1 rounded">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
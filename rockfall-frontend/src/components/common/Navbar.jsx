import { useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import { useSelector } from "react-redux";
import useAuth from "../../hooks/useAuth";
import NotificationPanel from "./NotificationPanel";
import { linksByRole, profilePath } from "./Sidebar"; // reuse existing config
import { NavLink } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';


const AnimatedNavLink = ({ to, label, Icon }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex inline-flex h-5 items-center gap-2 overflow-hidden text-sm transition ${
          isActive ? 'text-white' : 'text-white'
        }`
      }
    >
      <Icon size={16} className="shrink-0" />

      {/* Text slide animation */}
      <div className="relative h-5 overflow-hidden">
        <div className="duration-400 flex flex-col transition-transform ease-out group-hover:-translate-y-1/2">
          <span className="flex h-5 items-center leading-none">
            {label}</span>
          <span className="flex h-5 items-center leading-none text-white">{label}</span>
        </div>
      </div>

      {/* <span className="transition-transform duration-300 group-hover:-translate-y-full">{label}</span>
      <span>{label}</span> */}
    </NavLink>
  );
};


const Navbar = () => {
const navigate = useNavigate();

  const dispatch = useDispatch();
  const { user, role } = useAuth();
  const connected = useSelector((state) => state.socket.connected);

   const links = linksByRole[role] || [];

  

  return (
    <header className="fixed left-1/2 top-6 z-50 w-[calc(100%-2rem)] max-w-6xl -translate-x-1/2">
      <nav
        style={{ backgroundColor: 'rgba(183, 96, 35, 0.6)' }}
        className="flex items-center justify-between rounded-full border border-white/10 px-6 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
      >
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="relative h-5 w-5">
            <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gray-300" />
            <span className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-gray-300" />
            <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-gray-300" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gray-300" />
          </div>

          <span className="text-lg font-semibold tracking-wide text-white">RFD</span>

          {/* Status */}
          <span
            className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
              connected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}
          >
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>

        <div className="hidden items-center gap-6 space-x-6 sm:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <AnimatedNavLink key={to} to={to} label={label} Icon={Icon} />
          ))}
        </div>

        <div className="flex items-center gap-5">
          {/* Notification Panel */}
          <NotificationPanel />

          <div
            onClick={() => navigate(profilePath[role])}
            className="hidden cursor-pointer items-center gap-2 rounded-full px-2 py-2 transition hover:bg-white/10 sm:flex"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5e2903] text-sm font-bold text-white">
              {user?.fullName?.[0] || 'U'}
            </div>
            <div className="text-sm leading-tight">
              <p className="font-medium text-white">{user?.fullName}</p>
              <p className="text-xs capitalize text-white">{user?.role}</p>
            </div>
          </div>

          <button
            onClick={() => dispatch(logout())}
            className="rounded-full border border-[#ab0a0a]/10 bg-white/5 px-3 py-1.5 text-sm text-white transition hover:border-[#ab0a0a]/50 hover:bg-[#ab0a0a]/10 hover:text-white"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useSelector } from 'react-redux';
import ProfileSettings from './pages/settings/ProfileSettings';

import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';

import Login from './pages/auth/Login';
import Unauthorized from './pages/auth/Unauthorized';

import MinerDashboard from './pages/miner/MinerDashboard';
import MinerAlerts from './pages/miner/MinerAlerts';
import MinerIncidentReport from './pages/miner/MinerIncidentReport';

import PlannerDashboard from './pages/planner/PlannerDashboard';
import PlannerReports from './pages/planner/PlannerReports';
import WorkAssignments from './pages/planner/WorkAssignments';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import SensorManagement from './pages/admin/SensorManagement';
import SystemHealth from './pages/admin/SystemHealth';

import useSocket from './hooks/useSocket';
import { ROLES } from './constants';

const AppLayout = ({ children }) => (
  <div className="flex flex-col h-screen bg-gray-100">
    <Navbar />
    <div className="flex flex-1 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  </div>
);

const App = () => {
  const token = useSelector((state) => state.auth.token);
  useSocket(token); // Initialize WebSocket connection

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Miner Routes */}
        <Route path="/miner/*" element={
          <ProtectedRoute allowedRoles={[ROLES.MINER]}>
            <AppLayout>
              <Routes>
                <Route path="dashboard" element={<MinerDashboard />} />
                <Route path="alerts" element={<MinerAlerts />} />
                <Route path="report" element={<MinerIncidentReport />} />
                <Route path="profile" element={<ProfileSettings />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Planner Routes */}
        <Route path="/planner/*" element={
          <ProtectedRoute allowedRoles={[ROLES.PLANNER]}>
            <AppLayout>
              <Routes>
                <Route path="dashboard" element={<PlannerDashboard />} />
                <Route path="assignments" element={<WorkAssignments />} />
                <Route path="reports" element={<PlannerReports />} />
                <Route path="profile" element={<ProfileSettings />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AppLayout>
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="sensors" element={<SensorManagement />} />
                <Route path="health" element={<SystemHealth />} />
                <Route path="profile" element={<ProfileSettings />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
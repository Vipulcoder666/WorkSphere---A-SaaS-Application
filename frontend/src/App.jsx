import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import AttendancePage from './pages/AttendancePage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import LeavesPage from './pages/LeavesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SettingsPage from './pages/SettingsPage';
import UsersPage from './pages/UsersPage';
import api from './services/api';

export default function App() {
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => {
    const handleColdStart = (e) => setWakingUp(Boolean(e.detail));
    window.addEventListener('api:cold-start', handleColdStart);

    // Pre-warm backend on initial app load
    api.get('/health').catch(() => {});

    return () => window.removeEventListener('api:cold-start', handleColdStart);
  }, []);

  return (
    <AuthProvider>
      {wakingUp && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 px-4 py-2.5 text-center text-xs sm:text-sm font-medium">
          Waking up backend server (free-tier cold start can take ~30s)... retrying automatically
        </div>
      )}
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/attendance" element={<AttendancePage />} />
            <Route path="/leaves" element={<LeavesPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

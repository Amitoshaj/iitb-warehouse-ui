import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { WarehouseMapPage } from './pages/WarehouseMapPage';
import { ShuttleStatusPage } from './pages/ShuttleStatusPage';
import { AuditorDashboardPage } from './pages/AuditorDashboardPage';
import { UserManagementPage } from './pages/UserManagementPage';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-sm">
        Initializing terminal session...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Admin Only Guard
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { canManageUsers } = useAuth();
  if (!canManageUsers) {
    return <Navigate to="/warehouse" replace />;
  }
  return <>{children}</>;
};

// Auditor or Admin Guard
const AuditorRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { canViewAuditorDashboard } = useAuth();
  if (!canViewAuditorDashboard) {
    return <Navigate to="/warehouse" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public login route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Authenticated operational routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="warehouse" element={<WarehouseMapPage />} />
            <Route path="shuttle" element={<ShuttleStatusPage />} />
            <Route
              path="auditor"
              element={
                <AuditorRoute>
                  <AuditorDashboardPage />
                </AuditorRoute>
              }
            />
            <Route
              path="users"
              element={
                <AdminRoute>
                  <UserManagementPage />
                </AdminRoute>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

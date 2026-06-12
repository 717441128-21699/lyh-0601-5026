import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from '@/store/useUserStore';
import { MainLayout } from '@/components/Layout/MainLayout';

const LoginPage = React.lazy(() => import('@/pages/LoginPage'));
const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'));
const ApplicationsPage = React.lazy(() => import('@/pages/ApplicationsPage'));
const MorningCheckPage = React.lazy(() => import('@/pages/MorningCheckPage'));
const WarningsPage = React.lazy(() => import('@/pages/WarningsPage'));
const NutritionPage = React.lazy(() => import('@/pages/NutritionPage'));
const SchedulePage = React.lazy(() => import('@/pages/SchedulePage'));
const EnvironmentPage = React.lazy(() => import('@/pages/EnvironmentPage'));
const GrowthPage = React.lazy(() => import('@/pages/GrowthPage'));
const ReportsPage = React.lazy(() => import('@/pages/ReportsPage'));
const NotificationsPage = React.lazy(() => import('@/pages/NotificationsPage'));
const ProfilePage = React.lazy(() => import('@/pages/ProfilePage'));

interface PrivateRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, roles }) => {
  const { currentUser, isAuthenticated } = useUserStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (roles && currentUser && !roles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

export const AppRouter: React.FC = () => {
  const { isAuthenticated } = useUserStore();

  return (
    <BrowserRouter>
      <React.Suspense
        fallback={
          <div className="flex h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-white to-health-50">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-health-400 flex items-center justify-center mx-auto mb-4 animate-pulse shadow-lg">
                <span className="text-white font-display text-3xl">托</span>
              </div>
              <p className="text-gray-500">正在加载...</p>
            </div>
          </div>
        }
      >
        <Routes>
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
          />

          <Route
            path="/"
            element={
              <PrivateRoute>
                <MainLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route
              path="morning-check"
              element={
                <PrivateRoute roles={['admin', 'director', 'doctor', 'teacher']}>
                  <MorningCheckPage />
                </PrivateRoute>
              }
            />
            <Route
              path="warnings"
              element={
                <PrivateRoute roles={['admin', 'director', 'doctor', 'teacher']}>
                  <WarningsPage />
                </PrivateRoute>
              }
            />
            <Route path="nutrition" element={<NutritionPage />} />
            <Route
              path="schedule"
              element={
                <PrivateRoute roles={['admin', 'director', 'teacher']}>
                  <SchedulePage />
                </PrivateRoute>
              }
            />
            <Route
              path="environment"
              element={
                <PrivateRoute roles={['admin', 'director', 'doctor']}>
                  <EnvironmentPage />
                </PrivateRoute>
              }
            />
            <Route path="growth" element={<GrowthPage />} />
            <Route
              path="reports"
              element={
                <PrivateRoute roles={['admin', 'director']}>
                  <ReportsPage />
                </PrivateRoute>
              }
            />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </React.Suspense>
    </BrowserRouter>
  );
};

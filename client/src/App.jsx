import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './stores/authStore';
import { FullPageLoader } from './components/ui/Spinner';
import { AppLayout } from './components/layout/AppLayout';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OrgSelectPage from './pages/auth/OrgSelectPage';
import AcceptInvitePage from './pages/auth/AcceptInvitePage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// App pages
import DashboardPage from './pages/dashboard/DashboardPage';
import TicketsPage from './pages/tickets/TicketsPage';
import TicketDetailPage from './pages/tickets/TicketDetailPage';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import MembersPage from './pages/members/MembersPage';
import SettingsPage from './pages/settings/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function OrgRoute({ children }) {
  const { user, org, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (!org) return <Navigate to="/setup" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public auth */}
      <Route path="/login"           element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register"        element={<GuestRoute><RegisterPage /></GuestRoute>} />
      <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
      <Route path="/reset-password"  element={<ResetPasswordPage />} />
      <Route path="/accept-invite"   element={<AcceptInvitePage />} />
      <Route path="/setup"           element={<ProtectedRoute><OrgSelectPage /></ProtectedRoute>} />

      {/* Protected app */}
      <Route element={<OrgRoute><AppLayout /></OrgRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"            element={<DashboardPage />} />
        <Route path="/tickets"              element={<TicketsPage />} />
        <Route path="/tickets/:ticketId"    element={<TicketDetailPage />} />
        <Route path="/analytics"            element={<AnalyticsPage />} />
        <Route path="/members"              element={<MembersPage />} />
        <Route path="/settings"             element={<SettingsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster
            position="bottom-right"
            toastOptions={{
              classNames: {
                toast: 'font-sans text-sm',
              },
            }}
            richColors
            closeButton
          />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

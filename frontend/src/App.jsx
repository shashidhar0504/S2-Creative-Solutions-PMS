import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';

// Layouts & Guards
import AuthLayout from './components/layouts/AuthLayout';
import AdminLayout from './components/layouts/AdminLayout';
import ClientLayout from './components/layouts/ClientLayout';
import RoleGuard from './utils/RoleGuard';

// Pages
import Login from './pages/Login';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import Clients from './pages/admin/Clients';
import AdminProjects from './pages/admin/Projects';
import AdminProjectDetail from './pages/admin/ProjectDetail';
import AdminTimeline from './pages/admin/Timeline';
import AdminBilling from './pages/admin/Billing';
import AdminMessages from './pages/admin/Messages';
import AdminFiles from './pages/admin/Files';
import AdminLogs from './pages/admin/Logs';
import AdminReports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';

// Client Pages
import ClientDashboard from './pages/client/Dashboard';
import ClientProjects from './pages/client/Projects';
import ClientProjectDetail from './pages/client/ProjectDetail';
import ClientInvoices from './pages/client/Invoices';
import ClientMessages from './pages/client/Messages';
import ClientProfile from './pages/client/Profile';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-dark-bg text-text-light font-sans">
            <Toaster position="top-right" toastOptions={{
              style: { background: '#13132A', color: '#E2E8F0', border: '1px solid #2A2A4A' },
              success: { iconTheme: { primary: '#00D4FF', secondary: '#13132A' } },
              error: { iconTheme: { primary: '#FF4D4D', secondary: '#13132A' } },
            }} />
            
            <BrowserRouter>
              <Routes>
                {/* Auth Routes */}
                <Route path="/" element={<AuthLayout />}>
                  <Route index element={<Navigate to="/login" replace />} />
                  <Route path="login" element={<Login />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin" element={
                  <RoleGuard allowedRoles={['admin']}>
                    <AdminLayout />
                  </RoleGuard>
                }>
                  <Route index element={<AdminDashboard />} />
                  <Route path="clients" element={<Clients />} />
                  <Route path="projects" element={<AdminProjects />} />
                  <Route path="projects/:id" element={<AdminProjectDetail />} />
                  <Route path="timeline" element={<AdminTimeline />} />
                  <Route path="billing" element={<AdminBilling />} />
                  <Route path="messages" element={<AdminMessages />} />
                  <Route path="files" element={<AdminFiles />} />
                  <Route path="logs" element={<AdminLogs />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                {/* Client Routes */}
                <Route path="/client" element={
                  <RoleGuard allowedRoles={['client']}>
                    <ClientLayout />
                  </RoleGuard>
                }>
                  <Route index element={<ClientDashboard />} />
                  <Route path="projects" element={<ClientProjects />} />
                  <Route path="projects/:id" element={<ClientProjectDetail />} />
                  <Route path="invoices" element={<ClientInvoices />} />
                  <Route path="messages" element={<ClientMessages />} />
                  <Route path="profile" element={<ClientProfile />} />
                </Route>

                {/* 404 Redirect */}
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </BrowserRouter>
          </div>
        </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;

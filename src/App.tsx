import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Pages
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import ListingsPage from './pages/Listings';
import ListingForm from './pages/ListingForm';
import InquiriesPage from './pages/Inquiries';
import SettingsPage from './pages/Settings';

import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/listings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ListingsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/listings/new"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ListingForm />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/listings/:id/edit"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ListingForm />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/listings/:id"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ListingForm />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/inquiries"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <InquiriesPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <SettingsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

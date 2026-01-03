import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import ScrollToTop from './components/ScrollToTop';

// Pages
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import ListingsPage from './pages/Listings';
import ListingForm from './pages/ListingForm';
import ListingDetail from './pages/ListingDetail';
import MapViewPage from './pages/MapView';
import InquiriesPage from './pages/Inquiries';
import SettingsPage from './pages/Settings';
import AuditLogsPage from './pages/AuditLogs';
import ShowingsPage from './pages/Showings';
import ShowingCalendarPage from './pages/ShowingCalendar';
import MessagesPage from './pages/Messages';
import ProjectsPage from './pages/Projects';
import ProjectFormPage from './pages/ProjectForm';
import ProjectDetail from './pages/ProjectDetail';
import AvailableProjectsPage from './pages/AvailableProjects';
import MLSSearchPage from './pages/MLSSearch';
import AnalyticsPage from './pages/Analytics';
import CMAGeneratorPage from './pages/CMAGenerator';
import FinancialCalculatorsPage from './pages/Calculators';
import TransactionsPage from './pages/Transactions';
import OffersPage from './pages/Offers';
import TransactionDetailPage from './pages/TransactionDetail';
import NewTransactionPage from './pages/NewTransaction';
import AdminDashboardPage from './pages/admin/AdminDashboard';
import PendingListingsPage from './pages/admin/PendingListings';
import MemberManagementPage from './pages/admin/MemberManagement';
import ComplianceReportsPage from './pages/admin/ComplianceReports';
import APIDocumentationPage from './pages/APIDocumentation';
import SyndicationPage from './pages/Syndication';
import ClientsPage from './pages/Clients';
import ClientDetailPage from './pages/ClientDetail';
import ClientFormPage from './pages/ClientForm';
import ClientPortalLoginPage from './pages/ClientPortalLogin';
import ClientPortalDashboardPage from './pages/ClientPortalDashboard';

import './index.css';

// Disable browser's automatic scroll restoration
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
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

          {/* Projects - for Developers */}
          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ProjectsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/new"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ProjectFormPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ProjectDetail />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/:id/edit"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ProjectFormPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Available Projects - for Brokers/Agents */}
          <Route
            path="/available-projects"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AvailableProjectsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* MLS Property Search - Browse all listings from all members */}
          <Route
            path="/mls-search"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MLSSearchPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* CMA Tool */}
          <Route
            path="/cma"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <CMAGeneratorPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Financial Calculators */}
          <Route
            path="/calculators"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <FinancialCalculatorsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Listings */}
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
                  <ListingDetail />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/map"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MapViewPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/showings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ShowingsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/showings/calendar"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ShowingCalendarPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MessagesPage />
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
            path="/analytics"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AnalyticsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <TransactionsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/offers"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <OffersPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions/new"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <NewTransactionPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions/:id"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <TransactionDetailPage />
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

          <Route
            path="/audit-logs"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AuditLogsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AdminDashboardPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/pending-listings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <PendingListingsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/members"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MemberManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/compliance"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ComplianceReportsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* API Documentation */}
          <Route
            path="/api-docs"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <APIDocumentationPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Syndication Management */}
          <Route
            path="/syndication"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <SyndicationPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Client Management - Phase 8 */}
          <Route
            path="/clients"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ClientsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />


          <Route
            path="/clients/new"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ClientFormPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/clients/:id"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ClientDetailPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/clients/:id/edit"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ClientFormPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Client Portal - Public access for buyers */}
          <Route path="/client-portal/login" element={<ClientPortalLoginPage />} />
          <Route path="/client-portal/dashboard" element={<ClientPortalDashboardPage />} />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider >
  );
}

export default App;


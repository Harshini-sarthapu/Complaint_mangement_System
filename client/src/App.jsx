import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import StudentRoute from './components/StudentRoute';

// Pages
import LoginSelect from './pages/LoginSelect';
import StudentLogin from './pages/StudentLogin';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewComplaint from './pages/NewComplaint';
import MyComplaints from './pages/MyComplaints';
import ComplaintDetails from './pages/ComplaintDetails';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminComplaintDetails from './pages/admin/AdminComplaintDetails';
import AssignedComplaints from './pages/admin/AssignedComplaints';

// Home redirect component
const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) return <Navigate to="/login" replace />;

  return user.role === 'admin'
    ? <Navigate to="/admin" replace />
    : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes - Login Selection */}
          <Route path="/login" element={<LoginSelect />} />
          <Route path="/login/student" element={<StudentLogin />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Student Routes */}
          <Route path="/dashboard" element={
            <StudentRoute>
              <Dashboard />
            </StudentRoute>
          } />
          <Route path="/new-complaint" element={
            <StudentRoute>
              <NewComplaint />
            </StudentRoute>
          } />
          <Route path="/my-complaints" element={
            <StudentRoute>
              <MyComplaints />
            </StudentRoute>
          } />
          <Route path="/complaints/:id" element={
            <StudentRoute>
              <ComplaintDetails />
            </StudentRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          <Route path="/admin/complaints" element={
            <AdminRoute>
              <AdminComplaints />
            </AdminRoute>
          } />
          <Route path="/admin/complaints/:id" element={
            <AdminRoute>
              <AdminComplaintDetails />
            </AdminRoute>
          } />
          <Route path="/admin/assigned" element={
            <AdminRoute>
              <AssignedComplaints />
            </AdminRoute>
          } />

          {/* Home Redirect */}
          <Route path="/" element={<HomeRedirect />} />

          {/* 404 Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
              borderRadius: '10px',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

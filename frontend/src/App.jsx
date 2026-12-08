import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthProvider from './auth/AuthContext.jsx';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import './styles.css';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/book" element={<BookAppointmentPage />} />
            <Route path="/my-appointments" element={<MyAppointmentsPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredRole="doctor" />}>
            <Route
              path="/doctor"
              element={(
                <Suspense fallback={<main className="page-shell" role="status">Loading doctor tools…</main>}>
                  <DoctorPanel />
                </Suspense>
              )}
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

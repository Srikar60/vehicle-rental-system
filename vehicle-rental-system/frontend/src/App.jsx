import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Vehicles from './pages/Vehicles';
import AddVehicle from './pages/AddVehicle';
import NewBooking from './pages/NewBooking';
import MyBookings from './pages/MyBookings';
import AdminBookings from './pages/AdminBookings';

function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"                    element={<Home />} />
        <Route path="/login"               element={<Login />} />
        <Route path="/register"            element={<Register />} />
        <Route path="/vehicles"            element={<Vehicles />} />
        <Route path="/bookings/new"        element={<ProtectedRoute role="CUSTOMER"><NewBooking /></ProtectedRoute>} />
        <Route path="/bookings"            element={<ProtectedRoute role="CUSTOMER"><MyBookings /></ProtectedRoute>} />
        <Route path="/admin/bookings"      element={<ProtectedRoute role="ADMIN"><AdminBookings /></ProtectedRoute>} />
        <Route path="/admin/vehicles/add"  element={<ProtectedRoute role="ADMIN"><AddVehicle /></ProtectedRoute>} />
        <Route path="*"                    element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

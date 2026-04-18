import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import QueueList from './pages/customer/QueueList';
import TokenStatus from './pages/customer/TokenStatus';
import UserDashboard from './pages/customer/UserDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/queues" element={
            <ProtectedRoute><QueueList /></ProtectedRoute>
          } />
          <Route path="/token/:tokenId" element={
            <ProtectedRoute><TokenStatus /></ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute><UserDashboard /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to="/queues" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

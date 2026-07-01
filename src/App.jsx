// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import Views based on your folder structure
import Login from './views/auth/Login';
import AdminDashboard from './views/admin/AdminDashboard';
import ManagerDashboard from './views/manager/ManagerDashboard';
import EmployeeDashboard from './views/employee/EmployeeDashboard';

// Helper Component: Protects routes based on logged-in state and roles
const ProtectedRoute = ({ children, allowedRoles }) => {
    // Read the user footprint from localStorage
    const savedUser = localStorage.getItem('user');
    const user = savedUser ? JSON.parse(savedUser) : null;

    // If no user is logged in, redirect straight to login page
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // If user's role is not allowed for this route, block access
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    // If authorized, render the requested view dashboard component
    return children;
};

function App() {
    return (
        <Router>
            <Routes>
                {/* Public Route */}
                <Route path="/login" element={<Login />} />
                
                {/* Default redirect to login */}
                <Route path="/" element={<Navigate to="/login" replace />} />

                {/* Secured Admin Route */}
                <Route 
                    path="/admin" 
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    } 
                />

                {/* Secured Manager Route */}
                <Route 
                    path="/manager" 
                    element={
                        <ProtectedRoute allowedRoles={['manager']}>
                            <ManagerDashboard />
                        </ProtectedRoute>
                    } 
                />

                {/* Secured Employee Route */}
                <Route 
                    path="/employee" 
                    element={
                        <ProtectedRoute allowedRoles={['employee']}>
                            <EmployeeDashboard />
                        </ProtectedRoute>
                    } 
                />

                {/* Catch-all route for broken URLs */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
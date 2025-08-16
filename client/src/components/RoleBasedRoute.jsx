import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RoleBasedRoute = ({ children, requiredRole }) => {
    const navigate = useNavigate();

    useEffect(() => {
        const checkUserRole = () => {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const token = localStorage.getItem('token');

            // If no token or user, redirect to login
            if (!token || !user || !user.role) {
                navigate('/login');
                return;
            }

            // Role-based redirection
            if (requiredRole === 'admin' && user.role !== 'admin') {
                // Non-admin trying to access admin area
                navigate('/dashboard');
                return;
            }

            if (requiredRole === 'user' && user.role === 'admin') {
                // Admin trying to access user area, redirect to admin dashboard
                navigate('/admin-dashboard');
                return;
            }
        };

        checkUserRole();

        // Listen for storage changes (e.g., logout in another tab)
        const handleStorageChange = () => {
            checkUserRole();
        };

        window.addEventListener('storage', handleStorageChange);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [navigate, requiredRole]);

    // Render children if role check passes
    return children;
};

export default RoleBasedRoute;

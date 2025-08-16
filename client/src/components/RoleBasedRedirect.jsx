import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RoleBasedRedirect = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const checkAndRedirect = () => {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const preferredDashboard = localStorage.getItem('preferredDashboard');
            
            if (!user || !user.role) {
                // No user logged in, redirect to login
                navigate('/login');
                return;
            }

            // Role-based redirection with preference persistence
            if (user.role === 'admin') {
                localStorage.setItem('preferredDashboard', 'admin');
                navigate('/admin-dashboard');
            } else {
                localStorage.setItem('preferredDashboard', 'user');
                navigate('/dashboard');
            }
        };

        // Check immediately
        checkAndRedirect();

        // Also check when the component mounts (e.g., page refresh)
        const handleStorageChange = () => {
            checkAndRedirect();
        };

        // Listen for storage changes (if user logs in/out in another tab)
        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
                <p className="text-white text-xl font-semibold">Redirecting to your dashboard...</p>
                <p className="text-gray-300 mt-2">Please wait</p>
            </div>
        </div>
    );
};

export default RoleBasedRedirect;

import React from 'react';

const AdminLayout = ({ children, className = "" }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        <main className={`min-h-screen ${className}`}>
          {children}
        </main>
    </div>
  );
};

export default AdminLayout;

import React from 'react';
import Footer from './Footer';

const Layout = ({ children, showFooter = true }) => {
  return (
    <div className="app-container">
      <main className="main-content">
        {children}
      </main>
      {showFooter && (
        <div className="footer-container">
          <Footer />
        </div>
      )}
    </div>
  );
};

export default Layout;

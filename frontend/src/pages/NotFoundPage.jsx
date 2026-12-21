import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotFoundPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const target = isAuthenticated ? (isAdmin ? '/admin/dashboard' : '/dashboard') : '/login';

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: '#f4f8fc' }}>
      <div className="rh-card text-center p-5" style={{ maxWidth: 460 }}>
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 72, height: 72, background: '#eff6ff', color: '#2563eb' }}
        >
          <i className="bi bi-compass fs-1" />
        </div>
        <h2 className="fw-bold mb-2">404 - Page Not Found</h2>
        <p className="text-muted small mb-4">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to={target} className="btn btn-primary rounded-3 px-4">
          {isAuthenticated ? 'Go to Dashboard' : 'Go to Login'}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

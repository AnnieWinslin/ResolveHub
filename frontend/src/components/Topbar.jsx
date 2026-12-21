import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/constants';

const Topbar = ({ title, subtitle, onMenuClick }) => {
  const { user, isAdmin } = useAuth();

  return (
    <header className="rh-topbar">
      <div className="d-flex align-items-center gap-3 min-w-0">
        <button
          type="button"
          className="btn btn-light border d-lg-none px-2 py-1"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>
        <div className="min-w-0">
          <h1 className="h5 fw-bold mb-0 text-truncate" style={{ letterSpacing: '-0.015em' }}>
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted small mb-0 d-none d-sm-block text-truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-md-3">
        {!isAdmin && (
          <Link
            to="/tickets/new"
            className="btn btn-primary btn-sm rounded-3 d-inline-flex align-items-center gap-1 px-3 py-2"
          >
            <i className="bi bi-plus-lg" />
            <span className="d-none d-sm-inline">New Ticket</span>
          </Link>
        )}

        <div className="d-flex align-items-center gap-2 ps-2 border-start">
          <div className="rh-avatar rh-avatar-sm">{getInitials(user?.name)}</div>
          <div className="d-none d-md-block lh-sm">
            <div className="fw-semibold small">{user?.name}</div>
            <span
              className={`badge rounded-pill ${
                isAdmin ? 'bg-primary-subtle text-primary' : 'bg-info-subtle text-info-emphasis'
              }`}
              style={{ fontSize: '0.68rem' }}
            >
              {isAdmin ? 'Admin' : 'Employee'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

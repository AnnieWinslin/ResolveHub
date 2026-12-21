import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/constants';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isStatusQuery = (statusValue) => {
    const params = new URLSearchParams(location.search);
    return params.get('status') === statusValue;
  };

  const isPlainAdminDash =
    location.pathname === '/admin/dashboard' && !new URLSearchParams(location.search).get('status');

  const isPlainEmpDash =
    location.pathname === '/dashboard' && !new URLSearchParams(location.search).get('status');

  return (
    <>
      {isOpen && <div className="rh-sidebar-backdrop d-lg-none" onClick={onClose} />}

      <aside className={`rh-sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="rh-sidebar-brand justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <span className="rh-brand-icon">
              <i className="bi bi-headset" />
            </span>
            <div>
              <div className="rh-brand-title">ResolveHub</div>
              <div className="rh-brand-subtitle">Service Desk SaaS</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light d-lg-none border"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="py-2 flex-grow-1 overflow-auto">
          <div className="rh-nav-section-label">
            {isAdmin ? 'Admin Console' : 'Employee Portal'}
          </div>

          {isAdmin ? (
            <>
              <NavLink
                to="/admin/dashboard"
                className={() => `rh-nav-link ${isPlainAdminDash ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-grid-1x2-fill" />
                <span>Overview &amp; Tickets</span>
              </NavLink>
              <NavLink
                to="/admin/dashboard?status=Pending"
                className={() => `rh-nav-link ${isStatusQuery('Pending') ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-hourglass-split" />
                <span>Pending Queue</span>
              </NavLink>
              <NavLink
                to="/admin/dashboard?status=Open"
                className={() => `rh-nav-link ${isStatusQuery('Open') ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-envelope-open" />
                <span>Open Tickets</span>
              </NavLink>
              <NavLink
                to="/admin/dashboard?status=Resolved"
                className={() => `rh-nav-link ${isStatusQuery('Resolved') ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-check-circle" />
                <span>Resolved Tickets</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                className={() => `rh-nav-link ${isPlainEmpDash ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-grid-1x2-fill" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/tickets/new"
                className={({ isActive }) => `rh-nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-plus-circle" />
                <span>Create Ticket</span>
              </NavLink>
              <NavLink
                to="/dashboard?status=Pending"
                className={() => `rh-nav-link ${isStatusQuery('Pending') ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-clock-history" />
                <span>Active Requests</span>
              </NavLink>
              <NavLink
                to="/dashboard?status=Resolved"
                className={() => `rh-nav-link ${isStatusQuery('Resolved') ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className="bi bi-check2-circle" />
                <span>Resolved History</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* User Footer */}
        <div className="rh-sidebar-footer">
          <div className="d-flex align-items-center gap-2 mb-3">
            <div className="rh-avatar">{getInitials(user?.name)}</div>
            <div className="min-w-0">
              <div className="fw-semibold text-truncate small">{user?.name}</div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                {user?.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2 rounded-3"
          >
            <i className="bi bi-box-arrow-right" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

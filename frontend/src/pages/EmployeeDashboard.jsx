import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import TicketTable from '../components/TicketTable';
import ToastAlert from '../components/ToastAlert';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { TICKET_PRIORITIES, getErrorMessage } from '../utils/constants';

const STATUS_TABS = ['All', 'Pending', 'Open', 'In Progress', 'Resolved'];

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') || 'All';

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    pending: 0,
    resolved: 0,
  });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Keep status filter synced when user clicks sidebar query links
  useEffect(() => {
    const paramStatus = searchParams.get('status') || 'All';
    setStatusFilter(paramStatus);
  }, [searchParams]);

  // Display flash toast sent via navigation state
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [statsRes, ticketsRes] = await Promise.all([
        api.get('/tickets/stats'),
        api.get('/tickets', { params }),
      ]);

      setStats(statsRes.data.stats);
      setTickets(ticketsRes.data.tickets);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchDashboardData]);

  const handleStatusTabClick = (tab) => {
    setStatusFilter(tab);
    if (tab === 'All') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', tab);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <Layout
      title={`Welcome, ${user?.name?.split(' ')[0] || 'Employee'}`}
      subtitle="Submit service requests and monitor their real-time resolution status."
    >
      {/* Error Banner */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2 rounded-3 mb-4">
          <div className="d-flex align-items-center gap-2 small">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={fetchDashboardData}>
            Retry
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard
            title="My Total Tickets"
            value={stats.total}
            subtitle="All submitted requests"
            icon="bi-ticket-perforated"
            iconBg="#eff6ff"
            iconColor="#2563eb"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            title="Open"
            value={stats.open}
            subtitle="Awaiting review"
            icon="bi-envelope-open"
            iconBg="#e0f2fe"
            iconColor="#0284c7"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            title="In Progress"
            value={stats.inProgress}
            subtitle="Being worked on"
            icon="bi-arrow-repeat"
            iconBg="#fef9c3"
            iconColor="#ca8a04"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            title="Resolved"
            value={stats.resolved}
            subtitle="Completed tickets"
            icon="bi-check-circle"
            iconBg="#ecfdf5"
            iconColor="#059669"
          />
        </div>
      </div>

      {/* Tickets Card */}
      <div className="rh-card">
        <div className="p-3 p-md-4 border-bottom">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
            <div>
              <h5 className="fw-bold mb-1">My Submitted Tickets</h5>
              <p className="text-muted small mb-0">
                Showing {tickets.length} {tickets.length === 1 ? 'request' : 'requests'}
                {statusFilter !== 'All' ? ` (${statusFilter})` : ''}
              </p>
            </div>
            <Link
              to="/tickets/new"
              className="btn btn-primary rounded-3 d-inline-flex align-items-center justify-content-center gap-2 px-3"
            >
              <i className="bi bi-plus-circle" />
              <span>Create New Ticket</span>
            </Link>
          </div>

          {/* Filter Bar */}
          <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div className="d-flex flex-wrap gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`rh-filter-tab ${statusFilter === tab ? 'active' : ''}`}
                  onClick={() => handleStatusTabClick(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="d-flex flex-column flex-sm-row gap-2">
              <div className="input-group input-group-sm" style={{ minWidth: 230 }}>
                <span className="input-group-text bg-white border-end-0 text-muted">
                  <i className="bi bi-search" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Search ID, title, category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="form-select form-select-sm"
                style={{ minWidth: 140 }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by priority"
              >
                <option value="">All Priorities</option>
                {TICKET_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <TicketTable
          tickets={tickets}
          loading={loading}
          isAdmin={false}
          emptyTitle="No support tickets yet"
          emptyDescription={
            statusFilter !== 'All' || priorityFilter || searchQuery
              ? 'No tickets match your selected filters. Try clearing your filters.'
              : 'Need help from IT, HR, or Facilities? Create your first service request now.'
          }
          emptyAction={
            statusFilter !== 'All' || priorityFilter || searchQuery ? (
              <button
                type="button"
                className="btn btn-sm btn-outline-primary rounded-3"
                onClick={() => {
                  handleStatusTabClick('All');
                  setPriorityFilter('');
                  setSearchQuery('');
                }}
              >
                Clear Filters
              </button>
            ) : (
              <Link to="/tickets/new" className="btn btn-sm btn-primary rounded-3">
                <i className="bi bi-plus-lg me-1" />
                Create Ticket
              </Link>
            )
          }
        />
      </div>

      <ToastAlert toast={toast} onClose={() => setToast(null)} />
    </Layout>
  );
};

export default EmployeeDashboard;

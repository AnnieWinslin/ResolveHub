import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import TicketTable from '../components/TicketTable';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import ToastAlert from '../components/ToastAlert';
import api from '../api/api';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, getErrorMessage } from '../utils/constants';

const STATUS_TABS = ['All', 'Pending', 'Open', 'In Progress', 'Resolved'];

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    pending: 0,
    resolved: 0,
    highPriority: 0,
  });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [ticketToDelete, setTicketToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const paramStatus = searchParams.get('status') || 'All';
    setStatusFilter(paramStatus);
  }, [searchParams]);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const fetchStats = useCallback(async () => {
    const { data } = await api.get('/tickets/stats');
    setStats(data.stats);
  }, []);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [statsRes, ticketsRes] = await Promise.all([
        api.get('/tickets/stats'),
        api.get('/tickets', { params }),
      ]);

      setStats(statsRes.data.stats);
      setTickets(ticketsRes.data.tickets);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin ticket dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdminData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchAdminData]);

  const handleStatusTabClick = (tab) => {
    setStatusFilter(tab);
    if (tab === 'All') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', tab);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleInlineUpdate = async (ticketId, payload, label) => {
    setUpdatingId(ticketId);
    try {
      const { data } = await api.put(`/tickets/${ticketId}`, payload);
      setTickets((prev) =>
        prev.map((item) => (item._id === ticketId ? data.ticket : item))
      );
      await fetchStats();
      setToast({
        type: 'success',
        message: `${data.ticket.ticketId} ${label} updated successfully.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: getErrorMessage(err, `Failed to update ${label}.`),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!ticketToDelete) return;
    setDeleting(true);
    try {
      const { data } = await api.delete(`/tickets/${ticketToDelete._id}`);
      setTickets((prev) => prev.filter((item) => item._id !== ticketToDelete._id));
      await fetchStats();
      setToast({
        type: 'success',
        message: data.message || 'Ticket deleted successfully.',
      });
      setTicketToDelete(null);
    } catch (err) {
      setToast({
        type: 'error',
        message: getErrorMessage(err, 'Failed to delete ticket.'),
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Layout
      title="Admin Management Console"
      subtitle="Monitor all employee service requests, manage priorities, and resolve tickets."
    >
      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2 rounded-3 mb-4">
          <div className="d-flex align-items-center gap-2 small">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={fetchAdminData}>
            Retry
          </button>
        </div>
      )}

      {/* Admin Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard
            title="Total Tickets"
            value={stats.total}
            subtitle="Across all employees"
            icon="bi-collection"
            iconBg="#eff6ff"
            iconColor="#2563eb"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            title="Pending Tickets"
            value={stats.pending}
            subtitle={`${stats.open} Open · ${stats.inProgress} In Progress`}
            icon="bi-hourglass-split"
            iconBg="#fef9c3"
            iconColor="#ca8a04"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            title="Resolved Tickets"
            value={stats.resolved}
            subtitle="Successfully completed"
            icon="bi-check2-circle"
            iconBg="#ecfdf5"
            iconColor="#059669"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            title="High Priority Active"
            value={stats.highPriority}
            subtitle="Needs immediate attention"
            icon="bi-exclamation-triangle"
            iconBg="#fef2f2"
            iconColor="#dc2626"
          />
        </div>
      </div>

      {/* All Tickets Management Table Card */}
      <div className="rh-card">
        <div className="p-3 p-md-4 border-bottom">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-1">All Submitted Tickets</h5>
              <p className="text-muted small mb-0">
                Use the inline dropdowns to quickly change priority or status directly in MySQL.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 align-self-start"
              onClick={fetchAdminData}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise" />
              <span>Refresh</span>
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="d-flex flex-wrap gap-2 mb-3">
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

          {/* Search & Dropdown Filters */}
          <div className="row g-2">
            <div className="col-md-5 col-lg-6">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white border-end-0 text-muted">
                  <i className="bi bi-search" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Search by Ticket ID, title, employee name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="col-6 col-md-3 col-lg-3">
              <select
                className="form-select form-select-sm"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                {TICKET_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-6 col-md-4 col-lg-3">
              <select
                className="form-select form-select-sm"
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
          isAdmin={true}
          updatingId={updatingId}
          onStatusChange={(id, status) => handleInlineUpdate(id, { status }, 'status')}
          onPriorityChange={(id, priority) => handleInlineUpdate(id, { priority }, 'priority')}
          onDeleteClick={(ticket) => setTicketToDelete(ticket)}
          emptyTitle="No matching tickets"
          emptyDescription="No service requests match your current search or filter criteria."
          emptyAction={
            (statusFilter !== 'All' || priorityFilter || categoryFilter || searchQuery) && (
              <button
                type="button"
                className="btn btn-sm btn-outline-primary rounded-3"
                onClick={() => {
                  handleStatusTabClick('All');
                  setPriorityFilter('');
                  setCategoryFilter('');
                  setSearchQuery('');
                }}
              >
                Reset All Filters
              </button>
            )
          }
        />
      </div>

      <DeleteConfirmModal
        ticket={ticketToDelete}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setTicketToDelete(null)}
      />

      <ToastAlert toast={toast} onClose={() => setToast(null)} />
    </Layout>
  );
};

export default AdminDashboard;

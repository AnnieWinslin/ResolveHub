import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import ToastAlert from '../components/ToastAlert';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  formatDateTime,
  getInitials,
  getErrorMessage,
} from '../utils/constants';

const TicketDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Admin edit fields
  const [status, setStatus] = useState('Open');
  const [priority, setPriority] = useState('Medium');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const backPath = isAdmin ? '/admin/dashboard' : '/dashboard';

  const fetchTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/tickets/${id}`);
      setTicket(data.ticket);
      setStatus(data.ticket.status);
      setPriority(data.ticket.priority);
      setAdminNote(data.ticket.adminNote || '');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load ticket details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/tickets/${id}`, {
        status,
        priority,
        adminNote,
      });
      setTicket(data.ticket);
      setToast({
        type: 'success',
        message: data.message || 'Ticket updated successfully.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: getErrorMessage(err, 'Failed to save changes.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { data } = await api.delete(`/tickets/${id}`);
      navigate('/admin/dashboard', {
        replace: true,
        state: {
          toast: {
            type: 'success',
            message: data.message || 'Ticket deleted successfully.',
          },
        },
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: getErrorMessage(err, 'Failed to delete ticket.'),
      });
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const currentStepIndex = ticket ? TICKET_STATUSES.indexOf(ticket.status) : 0;

  return (
    <Layout
      title={ticket ? `Ticket ${ticket.ticketId}` : 'Ticket Details'}
      subtitle="View full service request information and status updates."
    >
      <div className="mb-3 d-flex align-items-center justify-content-between gap-2 flex-wrap">
        <Link to={backPath} className="btn btn-sm btn-light border rounded-3 text-secondary">
          <i className="bi bi-arrow-left me-1" />
          Back to Dashboard
        </Link>

        {isAdmin && ticket && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-3"
            onClick={() => setShowDeleteModal(true)}
          >
            <i className="bi bi-trash3 me-1" />
            Delete Ticket
          </button>
        )}
      </div>

      {loading && (
        <div className="rh-card p-5 text-center">
          <div className="spinner-border text-primary mb-2" role="status" />
          <div className="text-muted small">Loading ticket details...</div>
        </div>
      )}

      {!loading && error && (
        <div className="rh-card p-5 text-center">
          <i className="bi bi-exclamation-circle text-danger fs-1 mb-2 d-block" />
          <h5 className="fw-bold mb-2">Unable to Display Ticket</h5>
          <p className="text-muted small mb-4">{error}</p>
          <Link to={backPath} className="btn btn-primary btn-sm rounded-3 px-4">
            Return to Dashboard
          </Link>
        </div>
      )}

      {!loading && ticket && (
        <div className="row g-4">
          {/* Left Main Content */}
          <div className="col-lg-8">
            <div className="rh-card p-4 mb-4">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="rh-ticket-id">{ticket.ticketId}</span>
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
                <span className="rh-category-chip">{ticket.category}</span>
              </div>

              <h3 className="fw-bold mb-3" style={{ letterSpacing: '-0.015em' }}>
                {ticket.title}
              </h3>

              <div className="p-3 rounded-3 mb-4" style={{ background: '#f8fbff', border: '1px solid #e2e8f0' }}>
                <div className="text-muted small fw-semibold text-uppercase mb-2">
                  Issue Description
                </div>
                <p className="mb-0" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
                  {ticket.description}
                </p>
              </div>

              {/* Meta Details Grid */}
              <div className="row g-3 pt-2 border-top">
                <div className="col-sm-6">
                  <div className="text-muted small mb-1">Submitted By</div>
                  <div className="d-flex align-items-center gap-2">
                    <div className="rh-avatar rh-avatar-sm">
                      {getInitials(ticket.createdBy?.name)}
                    </div>
                    <div>
                      <div className="fw-semibold small">{ticket.createdBy?.name || 'Unknown'}</div>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                        {ticket.createdBy?.email} &bull; {ticket.createdBy?.department || 'General'}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-3">
                  <div className="text-muted small mb-1">Created Date</div>
                  <div className="fw-medium small">{formatDateTime(ticket.createdAt)}</div>
                </div>
                <div className="col-sm-3">
                  <div className="text-muted small mb-1">Last Updated</div>
                  <div className="fw-medium small">{formatDateTime(ticket.updatedAt)}</div>
                </div>
              </div>
            </div>

            {/* Admin Note Display */}
            <div className="rh-card p-4">
              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-chat-square-text text-primary fs-5" />
                <h6 className="fw-bold mb-0">Support Team Resolution Note</h6>
              </div>
              {ticket.adminNote ? (
                <div
                  className="p-3 rounded-3 mt-2"
                  style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}
                >
                  <p className="mb-0 small" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    {ticket.adminNote}
                  </p>
                </div>
              ) : (
                <p className="text-muted small mb-0 mt-2">
                  No update note has been posted by the support administrator yet.
                </p>
              )}
            </div>
          </div>

          {/* Right Panel: Admin Controls or Employee Status Tracker */}
          <div className="col-lg-4">
            {isAdmin ? (
              <div className="rh-card p-4 mb-4">
                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-sliders text-primary" />
                  <span>Manage Ticket</span>
                </h6>

                <form onSubmit={handleSaveChanges}>
                  <div className="mb-3">
                    <label htmlFor="adminStatus" className="form-label">
                      Ticket Status
                    </label>
                    <select
                      id="adminStatus"
                      className="form-select"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      {TICKET_STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="adminPriority" className="form-label">
                      Priority Level
                    </label>
                    <select
                      id="adminPriority"
                      className="form-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      {TICKET_PRIORITIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="adminNoteInput" className="form-label">
                      Admin / Resolution Note
                    </label>
                    <textarea
                      id="adminNoteInput"
                      className="form-control"
                      rows="4"
                      placeholder="Add an update, action taken, or resolution note for the employee..."
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      maxLength={1000}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 rounded-3 d-flex align-items-center justify-content-center gap-2"
                    disabled={saving}
                  >
                    {saving && <span className="spinner-border spinner-border-sm" />}
                    <span>{saving ? 'Saving Updates...' : 'Save Ticket Changes'}</span>
                  </button>
                </form>
              </div>
            ) : null}

            {/* Status Progress Timeline */}
            <div className="rh-card p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-signpost-split text-primary" />
                <span>Resolution Progress</span>
              </h6>

              <div>
                {[
                  { label: 'Open', desc: 'Request submitted and queued for review.' },
                  { label: 'In Progress', desc: 'Support team is actively investigating.' },
                  { label: 'Resolved', desc: 'Issue addressed and request completed.' },
                ].map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isResolvedStep = step.label === 'Resolved' && ticket.status === 'Resolved';

                  return (
                    <div key={step.label} className="rh-timeline-step">
                      <span
                        className={`rh-timeline-circle ${
                          isResolvedStep ? 'resolved' : isCompleted ? 'completed' : ''
                        }`}
                      >
                        <i className={`bi ${isCompleted ? 'bi-check-lg' : 'bi-circle-fill'}`} style={!isCompleted ? { fontSize: '0.4rem' } : undefined} />
                      </span>
                      <div>
                        <div className={`small fw-semibold ${isCompleted ? 'text-dark' : 'text-muted'}`}>
                          {step.label}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                          {step.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        ticket={showDeleteModal ? ticket : null}
        deleting={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setShowDeleteModal(false)}
      />

      <ToastAlert toast={toast} onClose={() => setToast(null)} />
    </Layout>
  );
};

export default TicketDetailsPage;

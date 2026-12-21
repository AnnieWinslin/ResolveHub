import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { TICKET_PRIORITIES, TICKET_STATUSES, formatDate } from '../utils/constants';

const TicketTable = ({
  tickets,
  loading,
  isAdmin = false,
  updatingId = null,
  onStatusChange,
  onPriorityChange,
  onDeleteClick,
  emptyTitle = 'No tickets found',
  emptyDescription = 'There are no service requests matching your current view.',
  emptyAction = null,
}) => {
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary mb-2" role="status">
          <span className="visually-hidden">Loading tickets...</span>
        </div>
        <div className="text-muted small">Loading tickets from database...</div>
      </div>
    );
  }

  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-5 px-3">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 64, height: 64, backgroundColor: '#eff6ff', color: '#2563eb' }}
        >
          <i className="bi bi-inbox fs-2" />
        </div>
        <h6 className="fw-semibold mb-1">{emptyTitle}</h6>
        <p className="text-muted small mb-3 mx-auto" style={{ maxWidth: 380 }}>
          {emptyDescription}
        </p>
        {emptyAction}
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table rh-table align-middle">
        <thead>
          <tr>
            <th>Ticket ID</th>
            <th>Title</th>
            {isAdmin && <th>Employee</th>}
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Created</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const isBusy = updatingId === ticket._id;

            return (
              <tr key={ticket._id}>
                <td>
                  <Link to={`/tickets/${ticket._id}`} className="rh-ticket-id">
                    {ticket.ticketId}
                  </Link>
                </td>
                <td style={{ minWidth: 220, maxWidth: 320 }}>
                  <Link
                    to={`/tickets/${ticket._id}`}
                    className="fw-semibold text-dark d-block text-truncate"
                    title={ticket.title}
                  >
                    {ticket.title}
                  </Link>
                  <div className="text-muted small text-truncate" style={{ maxWidth: 280 }}>
                    {ticket.description}
                  </div>
                </td>
                {isAdmin && (
                  <td style={{ minWidth: 150 }}>
                    <div className="fw-medium small">{ticket.createdBy?.name || 'Unknown'}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {ticket.createdBy?.department || ticket.createdBy?.email || ''}
                    </div>
                  </td>
                )}
                <td>
                  <span className="rh-category-chip">{ticket.category}</span>
                </td>
                <td>
                  {isAdmin && onPriorityChange ? (
                    <select
                      className="form-select form-select-sm rh-inline-select"
                      value={ticket.priority}
                      disabled={isBusy}
                      onChange={(e) => onPriorityChange(ticket._id, e.target.value)}
                      aria-label={`Change priority for ${ticket.ticketId}`}
                    >
                      {TICKET_PRIORITIES.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <PriorityBadge priority={ticket.priority} />
                  )}
                </td>
                <td>
                  {isAdmin && onStatusChange ? (
                    <select
                      className="form-select form-select-sm rh-inline-select"
                      value={ticket.status}
                      disabled={isBusy}
                      onChange={(e) => onStatusChange(ticket._id, e.target.value)}
                      aria-label={`Change status for ${ticket.ticketId}`}
                    >
                      {TICKET_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge status={ticket.status} />
                  )}
                </td>
                <td className="text-muted small text-nowrap">{formatDate(ticket.createdAt)}</td>
                <td className="text-end text-nowrap">
                  <div className="d-inline-flex align-items-center gap-1">
                    <Link
                      to={`/tickets/${ticket._id}`}
                      className="btn btn-sm btn-soft-primary rounded-3 px-2 py-1"
                      title="View Ticket Details"
                    >
                      <i className="bi bi-eye me-1" />
                      <span>View</span>
                    </Link>
                    {isAdmin && onDeleteClick && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                        disabled={isBusy}
                        onClick={() => onDeleteClick(ticket)}
                        title="Delete Ticket"
                      >
                        <i className="bi bi-trash3" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TicketTable;

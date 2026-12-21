import React from 'react';

const DeleteConfirmModal = ({ ticket, deleting, onConfirm, onCancel }) => {
  if (!ticket) return null;

  return (
    <div className="rh-modal-backdrop" role="dialog" aria-modal="true">
      <div className="rh-modal-dialog">
        <div className="p-4">
          <div className="d-flex align-items-start gap-3 mb-3">
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 44, height: 44, background: '#fef2f2', color: '#dc2626' }}
            >
              <i className="bi bi-exclamation-triangle-fill fs-5" />
            </div>
            <div>
              <h5 className="fw-bold mb-1">Delete Ticket {ticket.ticketId}?</h5>
              <p className="text-muted small mb-0">
                You are about to permanently delete <strong>&ldquo;{ticket.title}&rdquo;</strong>{' '}
                from the database. This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4">
            <button
              type="button"
              className="btn btn-light border rounded-3 px-3"
              onClick={onCancel}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger rounded-3 px-3 d-inline-flex align-items-center gap-2"
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting && <span className="spinner-border spinner-border-sm" />}
              <span>{deleting ? 'Deleting...' : 'Delete Ticket'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;

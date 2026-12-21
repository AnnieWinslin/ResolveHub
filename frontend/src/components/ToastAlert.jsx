import React, { useEffect } from 'react';

const ToastAlert = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3800);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="rh-toast-container">
      <div
        className={`alert ${
          isError ? 'alert-danger' : 'alert-success'
        } shadow d-flex align-items-center gap-2 mb-0 rounded-3 border-0`}
        role="alert"
      >
        <i
          className={`bi ${isError ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'} fs-5`}
        />
        <div className="small fw-medium flex-grow-1">{toast.message}</div>
        <button
          type="button"
          className="btn-close btn-sm"
          aria-label="Close"
          onClick={onClose}
        />
      </div>
    </div>
  );
};

export default ToastAlert;

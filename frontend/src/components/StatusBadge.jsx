import React from 'react';

const STATUS_STYLES = {
  Open: 'rh-status-open',
  'In Progress': 'rh-status-progress',
  Resolved: 'rh-status-resolved',
};

const StatusBadge = ({ status }) => {
  const styleClass = STATUS_STYLES[status] || 'rh-status-open';

  return (
    <span className={`rh-badge ${styleClass}`}>
      <span className="rh-badge-dot" />
      {status}
    </span>
  );
};

export default StatusBadge;

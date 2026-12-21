import React from 'react';

const PRIORITY_META = {
  Low: { className: 'rh-priority-low', icon: 'bi-arrow-down-short' },
  Medium: { className: 'rh-priority-medium', icon: 'bi-dash' },
  High: { className: 'rh-priority-high', icon: 'bi-exclamation-lg' },
};

const PriorityBadge = ({ priority }) => {
  const meta = PRIORITY_META[priority] || PRIORITY_META.Medium;

  return (
    <span className={`rh-badge ${meta.className}`}>
      <i className={`bi ${meta.icon}`} />
      {priority}
    </span>
  );
};

export default PriorityBadge;

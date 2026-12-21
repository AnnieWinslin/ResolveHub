import React from 'react';

const StatCard = ({ title, value, subtitle, icon, iconBg = '#eff6ff', iconColor = '#2563eb' }) => {
  return (
    <div className="rh-stat-card">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div>
          <div className="rh-stat-label mb-2">{title}</div>
          <div className="rh-stat-value mb-1">{value}</div>
          {subtitle && <div className="text-muted small">{subtitle}</div>}
        </div>
        <div className="rh-stat-icon" style={{ backgroundColor: iconBg, color: iconColor }}>
          <i className={`bi ${icon}`} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;

import React from 'react';
import './Badge.css';

const Badge = ({ children, variant = 'gold', className = '' }) => {
  return (
    <span className={`badge badge--${variant} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;

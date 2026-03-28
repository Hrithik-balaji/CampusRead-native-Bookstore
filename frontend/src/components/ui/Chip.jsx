import React from 'react';
import './Chip.css';

const Chip = ({ children, active = false, onClick, className = '' }) => {
  return (
    <button 
      type="button"
      className={`chip ${active ? 'chip--active' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default Chip;

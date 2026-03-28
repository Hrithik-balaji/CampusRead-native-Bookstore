import React from 'react';
import './Button.css';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  type = 'button',
  className = '', 
  loading = false,
  ...props 
}) => {
  return (
    <button 
      type={type}
      className={`btn btn-${variant} btn-${size} ${loading ? 'btn--loading' : ''} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="btn__spinner"></span>
      ) : children}
    </button>
  );
};

export default Button;

import React from 'react';
import './Card.css';

const Card = ({ children, className = '', hoverable = true, ...props }) => {
  return (
    <div 
      className={`glass-card ${hoverable ? 'glass-card--hover' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

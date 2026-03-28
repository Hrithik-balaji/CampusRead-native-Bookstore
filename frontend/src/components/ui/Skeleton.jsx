import React from 'react';
import './Skeleton.css';

const Skeleton = ({ width, height, circle, className = '' }) => {
  const style = {
    width: width || '100%',
    height: height || '20px',
    borderRadius: circle ? '50%' : 'var(--radius-sm)'
  };

  return (
    <div 
      className={`skeleton ${className}`} 
      style={style}
    />
  );
};

export default Skeleton;

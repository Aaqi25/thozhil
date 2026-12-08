import React from 'react';

export const Card = ({ children, className = '', hoverEffect = false, onClick = null, ...props }) => {
  return (
    <div
      onClick={onClick}
      className={`glass-card rounded-card transition-colors duration-150 ${
        hoverEffect ? 'hover:border-brand/25 hover:shadow-float' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`flex items-center justify-between border-b border-line px-5 py-3.5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardBody = ({ children, className = '', ...props }) => {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`flex items-center justify-between border-t border-line bg-tint/50 px-5 py-3 text-xs text-muted ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

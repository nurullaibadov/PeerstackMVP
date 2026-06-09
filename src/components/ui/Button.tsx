'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 outline-none focus:ring-2 focus:ring-accent/50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none active:scale-[0.98]';
  
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent/90 active:bg-accent/95 shadow-md shadow-accent/10 hover:shadow-lg hover:shadow-accent/20 border border-transparent',
    secondary: 'bg-card text-foreground hover:bg-muted/10 active:bg-muted/15 border border-border',
    danger: 'bg-error text-white hover:bg-error/90 active:bg-error/95 shadow-md shadow-error/10 border border-transparent',
    ghost: 'text-foreground hover:bg-muted/10 active:bg-muted/15 border border-transparent',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
export default Button;


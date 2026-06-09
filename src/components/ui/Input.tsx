import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold tracking-wider text-muted uppercase">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-4 text-muted pointer-events-none select-none">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`w-full px-4 py-2.5 rounded-xl border bg-card text-foreground font-sans text-sm focus:outline-none focus:border-accent/80 focus:ring-1 focus:ring-accent/80 transition-all duration-200 placeholder:text-muted/60 ${
              icon ? 'pl-11' : ''
            } ${
              error
                ? 'border-error/80 focus:border-error focus:ring-error'
                : 'border-border hover:border-muted/50'
            } ${className}`}
            {...props}
          />
        </div>
        {error && (
          <span className="text-xs font-medium text-error select-none">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;

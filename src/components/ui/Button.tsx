// ============================================================================
// BALLA RONGDHONU ELEVEN - BUTTON COMPONENT
// ============================================================================

import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'score-run' | 'score-boundary-4' | 'score-boundary-6' | 'score-wicket' | 'score-extra';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'score';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center font-semibold rounded-lg
      transition-all duration-150 ease-out
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary
      disabled:opacity-50 disabled:cursor-not-allowed
      touch-manipulation select-none
    `;

    const variantStyles = {
      primary: 'bg-brand-sky text-white hover:bg-brand-sky/90 active:bg-brand-sky active:scale-[0.98] shadow-lg shadow-brand-sky/25',
      secondary: 'bg-bg-tertiary text-text-primary border border-border-primary hover:bg-bg-hover active:bg-bg-active active:scale-[0.98]',
      danger: 'bg-brand-red text-white hover:bg-brand-red/90 active:bg-brand-red active:scale-[0.98] shadow-lg shadow-brand-red/25',
      ghost: 'text-text-secondary hover:text-text-primary hover:bg-bg-hover active:bg-bg-active active:scale-[0.98]',
      outline: 'border-2 border-border-primary text-text-primary hover:border-brand-sky hover:text-brand-sky hover:bg-brand-sky/5 active:bg-brand-sky/10 active:scale-[0.98]',
      'score-run': 'border-2 border-brand-green/30 text-brand-green bg-brand-green/5 hover:bg-brand-green/10 active:scale-95',
      'score-boundary-4': 'border-2 border-brand-sky/30 text-brand-sky bg-brand-sky/5 hover:bg-brand-sky/10 active:scale-95',
      'score-boundary-6': 'border-2 border-brand-purple/30 text-brand-purple bg-brand-purple/5 hover:bg-brand-purple/10 active:scale-95',
      'score-wicket': 'border-2 border-brand-red/30 text-brand-red bg-brand-red/5 hover:bg-brand-red/10 active:scale-95',
      'score-extra': 'border-2 border-brand-amber/30 text-brand-amber bg-brand-amber/5 hover:bg-brand-amber/10 active:scale-95',
    };

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-5 py-2.5 text-base gap-2',
      lg: 'px-7 py-3.5 text-lg gap-2.5',
      xl: 'px-9 py-4.5 text-xl gap-3',
      score: 'w-20 h-20 sm:w-24 sm:h-24 text-2xl sm:text-3xl font-bold rounded-xl border-2 border-border-primary bg-bg-card text-text-primary active:scale-95 transition-transform duration-50 touch-manipulation select-none',
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], widthStyles, className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';

// ---------------------------------------------------------------------------
// Scoring Button (Specialized for scoring panel)
// ---------------------------------------------------------------------------

export interface ScoreButtonProps extends Omit<ButtonProps, 'variant' | 'size'> {
  value: string | number;
  scoreType: 'run' | 'boundary-4' | 'boundary-6' | 'wicket' | 'extra' | 'dot';
  onPress: (value: string | number) => void;
}

export function ScoreButton({ value, scoreType, onPress, className, ...props }: ScoreButtonProps) {
  const variantMap = {
    run: 'score-run',
    'boundary-4': 'score-boundary-4',
    'boundary-6': 'score-boundary-6',
    wicket: 'score-wicket',
    extra: 'score-extra',
    dot: 'score-run',
  } as const;

  return (
    <Button
      variant={variantMap[scoreType]}
      size="score"
      className={className}
      onClick={() => onPress(value)}
      {...props}
    >
      {value}
    </Button>
  );
}
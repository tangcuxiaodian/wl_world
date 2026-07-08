import { type ReactNode } from 'react';

interface GlassButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}

const variantStyles = {
  default: 'bg-white/15 border-white/25 hover:bg-white/25 text-white',
  primary: 'bg-indigo-500/30 border-indigo-400/30 hover:bg-indigo-500/45 text-white',
  danger: 'bg-red-500/30 border-red-400/30 hover:bg-red-500/45 text-white',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-base rounded-xl',
  lg: 'px-8 py-3 text-lg rounded-xl',
};

export default function GlassButton({
  children, onClick, variant = 'default', size = 'md', disabled, className = '',
}: GlassButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`backdrop-blur-md border font-medium transition-all duration-200
        active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
        ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </button>
  );
}

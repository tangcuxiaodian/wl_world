import { type ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function GlassCard({ children, className = '', hover, onClick, style }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={`backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl shadow-glass p-6 ${
        hover
          ? 'transition-all duration-300 ease-out hover:shadow-glass-lg hover:-translate-y-1 cursor-pointer'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

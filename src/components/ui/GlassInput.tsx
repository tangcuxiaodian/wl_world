import { type InputHTMLAttributes } from 'react';

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function GlassInput({ label, className = '', ...props }: GlassInputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm text-white/70 font-medium">{label}</label>}
      <input
        {...props}
        className={`backdrop-blur-md bg-white/10 border border-white/20 rounded-xl px-4 py-2.5
          text-white placeholder-white/40 outline-none transition-all duration-200
          focus:border-white/40 focus:bg-white/15 focus:shadow-glass-sm ${className}`}
      />
    </div>
  );
}

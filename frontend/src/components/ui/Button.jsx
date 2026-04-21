import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'bg-gradient-to-r from-accent to-violet text-white hover:shadow-lg hover:shadow-accent/20 active:scale-[0.98]',
  secondary:
    'bg-surface-50/50 text-gray-200 border border-white/[0.08] hover:bg-surface-50 hover:border-white/[0.12] active:scale-[0.98]',
  ghost:
    'text-gray-400 hover:text-gray-200 hover:bg-surface-50/30 active:scale-[0.98]',
  danger:
    'bg-danger/10 text-danger border border-danger/20 hover:bg-danger/20 active:scale-[0.98]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3 text-base rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

const colorMap = {
  blue: 'bg-accent/10 text-accent-light border-accent/20',
  green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  yellow: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  red: 'bg-red-500/10 text-red-400 border-red-500/20',
  purple: 'bg-violet/10 text-violet-light border-violet/20',
  gray: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

export default function Badge({ children, color = 'blue', className = '' }) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border
        ${colorMap[color] || colorMap.blue} ${className}
      `}
    >
      {children}
    </span>
  );
}

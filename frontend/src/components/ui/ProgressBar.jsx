export default function ProgressBar({ value = 0, max = 100, label, showPercent = true, className = '' }) {
  const percent = Math.min(Math.round((value / max) * 100), 100);

  const getColor = () => {
    if (percent >= 70) return 'from-emerald-500 to-emerald-400';
    if (percent >= 40) return 'from-amber-500 to-yellow-400';
    return 'from-red-500 to-rose-400';
  };

  return (
    <div className={className}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between mb-2">
          {label && <span className="text-sm text-gray-400">{label}</span>}
          {showPercent && (
            <span className="text-sm font-semibold text-gray-200">{percent}%</span>
          )}
        </div>
      )}
      <div className="h-2 bg-surface-200/80 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${getColor()} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

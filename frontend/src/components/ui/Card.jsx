export default function Card({ children, className = '', hover = false, glow = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`
        glass p-6 
        ${hover ? 'glass-hover cursor-pointer' : ''} 
        ${glow ? 'glow' : ''} 
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

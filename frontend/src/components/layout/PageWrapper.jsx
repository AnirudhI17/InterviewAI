export default function PageWrapper({ title, subtitle, children }) {
  return (
    <div className="animate-fade-in">
      {title && (
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-100 tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

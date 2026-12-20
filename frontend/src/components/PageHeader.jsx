export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-farm-text leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-farm-muted">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  );
}

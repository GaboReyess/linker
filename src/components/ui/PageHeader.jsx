/**
 * Standard page header template ensuring aligned titles, consistent typography,
 * and uniform action placement across all views.
 */
export default function PageHeader({
  title,
  subtitle,
  action,
  sticky = false,
  className = "",
}) {
  return (
    <div
      className={`app-page-header ${sticky ? "is-sticky" : ""} ${className}`.trim()}
    >
      <div>
        <h1 className="app-page-title">{title}</h1>
        {subtitle && <p className="app-page-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="d-flex align-items-center gap-2">{action}</div>}
    </div>
  );
}

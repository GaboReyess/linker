/**
 * Reusable surface card using design tokens and smooth fade-in animation.
 */
export default function AppCard({
  children,
  interactive = false,
  className = "",
  style = {},
}) {
  return (
    <div
      className={`app-card app-fade-in ${interactive ? "app-card-interactive" : ""} ${className}`.trim()}
      style={style}
    >
      {children}
    </div>
  );
}

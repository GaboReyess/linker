/**
 * Standard page container ensuring uniform top/bottom spacing and entry animation
 * across all authenticated views.
 */
export default function PageContainer({ children, className = "", style = {} }) {
  return (
    <div
      className={`container app-page-container app-fade-in ${className}`.trim()}
      style={style}
    >
      {children}
    </div>
  );
}

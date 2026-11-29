/**
 * Reusable skeleton/loading placeholder for data-fetching views.
 */
export default function LoadingState({ count = 3 }) {
  return (
    <div className="app-fade-in" aria-busy="true" aria-live="polite">
      <div className="skeleton skeleton-title mb-3" />
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton skeleton-card mb-3" />
      ))}
    </div>
  );
}

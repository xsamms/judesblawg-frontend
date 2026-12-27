export function LegalDivider() {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center py-2"
    >
      <div className="w-full border-t border-outline-variant" />
      <span className="mx-4 h-2.5 w-2.5 shrink-0 rotate-45 bg-primary-container" />
      <div className="w-full border-t border-outline-variant" />
    </div>
  );
}

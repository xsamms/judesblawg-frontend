export function LegalDivider() {
  return (
    <div
      aria-hidden="true"
      className="my-12 flex items-center justify-center gap-4"
    >
      <div className="h-px flex-grow bg-gradient-to-r from-transparent via-rule to-gold/70" />
      <div className="h-2.5 w-2.5 rotate-45 bg-gradient-to-br from-primary-container to-gold shadow-xs" />
      <div className="h-px flex-grow bg-gradient-to-l from-transparent via-rule to-gold/70" />
    </div>
  );
}

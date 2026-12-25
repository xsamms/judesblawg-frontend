import { cn } from "@/lib/cn";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className="h-1 w-1 shrink-0 bg-primary-container"
      />
      <span className="font-label-caps text-label-caps text-on-surface-variant">
        {children}
      </span>
    </div>
  );
}

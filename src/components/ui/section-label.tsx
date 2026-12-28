import { cn } from "@/lib/cn";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-primary-container to-gold"
      />
      <span className="font-label-caps text-label-caps text-primary">
        {children}
      </span>
    </div>
  );
}

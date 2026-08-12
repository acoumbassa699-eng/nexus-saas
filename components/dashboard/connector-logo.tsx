import { cn } from "@/lib/utils";
import type { ConnectorCategory } from "@/types/integrations";

const categoryColors: Record<ConnectorCategory, string> = {
  development: "bg-blue-500/10 text-blue-400",
  google: "bg-red-500/10 text-red-400",
  social: "bg-purple-500/10 text-purple-400",
  communication: "bg-emerald-500/10 text-emerald-400",
  productivity: "bg-amber-500/10 text-amber-400",
  cloud: "bg-cyan-500/10 text-cyan-400",
};

const categoryLabels: Record<ConnectorCategory, string> = {
  development: "Développement",
  google: "Google",
  social: "Réseaux sociaux",
  communication: "Communication",
  productivity: "Productivité",
  cloud: "Cloud",
};

interface ConnectorLogoProps {
  emoji?: string;
  color?: string;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ConnectorLogo({ emoji, color, name, size = "md", className }: ConnectorLogoProps) {
  const sizes = {
    sm: "h-8 w-8 text-base",
    md: "h-11 w-11 text-xl",
    lg: "h-14 w-14 text-2xl",
  };
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl border border-border/60 font-semibold",
        sizes[size],
        className
      )}
      style={color ? { backgroundColor: `${color}22`, color } : undefined}
      aria-hidden
    >
      {emoji ?? name.charAt(0)}
    </div>
  );
}

export function CategoryBadge({ category, className }: { category: ConnectorCategory; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        categoryColors[category],
        className
      )}
    >
      {categoryLabels[category]}
    </span>
  );
}

export { categoryLabels, categoryColors };

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, showText = true, size = "md" }: LogoProps) {
  const sizes = {
    sm: { box: "h-7 w-7", text: "text-lg", icon: 14 },
    md: { box: "h-9 w-9", text: "text-xl", icon: 18 },
    lg: { box: "h-12 w-12", text: "text-2xl", icon: 24 },
  };
  const s = sizes[size];

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/30",
          s.box
        )}
      >
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            d="M12 2L3 7v10l9 5 9-5V7l-9-5z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 7v10M7 9.5l5 2.5 5-2.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="absolute inset-0 rounded-xl bg-white/20 blur-sm" />
      </div>
      {showText && (
        <span className={cn("font-bold tracking-tight", s.text)}>
          Nexus
        </span>
      )}
    </div>
  );
}

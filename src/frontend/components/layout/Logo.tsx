import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function Logo({ href = "/", size = "md" }: LogoProps) {
  const iconBox = size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-[10px]";
  const textSize = size === "sm" ? "text-xl" : "text-2xl";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span
        className={`${iconBox} flex items-center justify-center bg-[var(--mw-focal)] border border-[var(--mw-focal-border)] shadow-xs transition-transform group-hover:scale-[1.04]`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="12" width="3.5" height="8" rx="1.75" fill="#F0EDE6" opacity="0.55" />
          <rect x="10.25" y="8" width="3.5" height="12" rx="1.75" fill="#8FA888" />
          <rect x="16.5" y="4" width="3.5" height="16" rx="1.75" fill="#D4B47A" />
        </svg>
      </span>
      <span className={`${textSize} font-display text-[var(--mw-text)] leading-none`}>
        Money<span className="italic text-[var(--mw-growth)]">Wise</span>
      </span>
    </Link>
  );
}

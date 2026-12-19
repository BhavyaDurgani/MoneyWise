import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function Logo({ href = "/", size = "md" }: LogoProps) {
  const iconSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} rounded-lg bg-[#244B3B] flex items-center justify-center text-[#FFFEFA] shadow-xs transition-transform group-hover:scale-[1.03]`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 17L9.5 11.5L13.5 15.5L20 8"
            stroke="#FFFEFA"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 8H20V13"
            stroke="#D9915B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className={`${textSize} font-editorial font-semibold tracking-tight text-[#252D28]`}>
        Money<span className="text-[#244B3B]">Wise</span>
      </span>
    </Link>
  );
}

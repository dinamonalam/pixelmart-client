import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  tone?: "light" | "dark";
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}

/**
 * Shared PixelMart geometric golden "P" logo mark + wordmark.
 * Used identically in Navbar, Footer, Auth pages, and Dashboard Sidebar.
 */
export function BrandLogo({
  tone = "light",
  subtitle,
  size = "md",
  href = "/",
  className,
}: BrandLogoProps) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  const textClass =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-[1.35rem]";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        {/* Outer golden geometric P ribbon */}
        <path
          d="M8 9.5C8 6.46243 10.4624 4 13.5 4H24.5C30.8513 4 36 9.14873 36 15.5C36 21.8513 30.8513 27 24.5 27H17.5V32.5C17.5 34.433 15.933 36 14 36H11.5C9.567 36 8 34.433 8 32.5V9.5Z"
          fill="#EAC876"
        />
        {/* Inner cutout forming the P counter */}
        <path
          d="M17.5 12H23.8C25.8435 12 27.5 13.6565 27.5 15.7C27.5 17.7435 25.8435 19.4 23.8 19.4H17.5V12Z"
          fill={tone === "light" ? "#0A3D2A" : "#FAF7F2"}
        />
        {/* Subtle bottom fold shade for dimensional depth */}
        <path
          d="M8 22.5L17.5 19.4V27H12C9.79086 27 8 25.2091 8 23V22.5Z"
          fill="#D4AD51"
          fillOpacity="0.65"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-sans font-bold tracking-tight",
            textClass,
            tone === "light" ? "text-white" : "text-emerald-950"
          )}
        >
          PixelMart
        </span>
        {subtitle && (
          <span
            className={cn(
              "mt-1 text-[0.7rem] font-normal tracking-wide",
              tone === "light" ? "text-cream-100/75" : "text-ink-500"
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="PixelMart Home" className="inline-flex">
      {content}
    </Link>
  );
}

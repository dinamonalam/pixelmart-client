import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  accent?: string;
  subtitle?: string;
  eyebrow?: boolean;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Single consistent editorial heading style across every PixelMart section.
 * Features the subtle gold accent bar shown above "Featured Products" in the reference design.
 */
export function SectionHeading({
  title,
  accent,
  subtitle,
  eyebrow = true,
  align = "left",
  tone = "dark",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" ? "text-center mx-auto max-w-2xl" : "text-left",
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            "mb-3 h-[3px] w-10 rounded-full bg-gold-400",
            align === "center" && "mx-auto"
          )}
        />
      )}
      <h2
        className={cn(
          "font-serif text-3xl font-bold tracking-tight sm:text-[2.15rem] leading-[1.16]",
          tone === "dark" ? "text-ink-900" : "text-white"
        )}
      >
        {title}
        {accent ? (
          <>
            {" "}
            <span className={tone === "dark" ? "text-emerald-700" : "text-gold-400"}>
              {accent}
            </span>
          </>
        ) : null}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-3 text-sm sm:text-[0.95rem] leading-relaxed",
            tone === "dark" ? "text-ink-500" : "text-cream-100/80"
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

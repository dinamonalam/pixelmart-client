import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        // Signature PixelMart gold button (Register, Search, Explore All, Become a Seller)
        primary:
          "bg-gold-400 text-emerald-950 shadow-sm hover:bg-gold-500 hover:shadow-md",
        // Deep forest emerald primary button
        emerald:
          "bg-emerald-800 text-white shadow-sm hover:bg-emerald-700 hover:shadow-md",
        // Crisp light outline on dark emerald surfaces (Login button in Navbar)
        outlineLight:
          "border border-white/35 bg-white/5 text-white backdrop-blur-sm hover:border-gold-400/70 hover:bg-white/10 hover:text-gold-300",
        // Neutral outline on cream/white surfaces
        outline:
          "border border-cream-200 bg-white text-ink-900 hover:border-emerald-700/40 hover:bg-sage-100/60",
        // Subtle sage icon/action button (cart icon on product cards)
        sage:
          "bg-sage-100 text-emerald-800 hover:bg-emerald-800 hover:text-white",
        ghost:
          "text-ink-700 hover:bg-cream-100 hover:text-emerald-900",
        danger:
          "bg-red-600 text-white shadow-sm hover:bg-red-700",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

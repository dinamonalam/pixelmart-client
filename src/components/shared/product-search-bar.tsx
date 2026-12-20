"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductSearchBarProps {
  initialValue?: string;
  placeholder?: string;
  /** When true, submits by navigating to /explore?search=... (used in Hero) */
  redirectOnSubmit?: boolean;
  /** Callback used on Explore page to update URL query params directly */
  onSearch?: (keyword: string) => void;
  className?: string;
  buttonLabel?: string;
  showClear?: boolean;
}

export function ProductSearchBar({
  initialValue = "",
  placeholder = "Search for templates, UI kits, code...",
  redirectOnSubmit = false,
  onSearch,
  className,
  buttonLabel = "Search",
  showClear = true,
}: ProductSearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();

    if (onSearch) {
      onSearch(trimmed);
      return;
    }

    if (redirectOnSubmit) {
      if (trimmed) {
        router.push(`/explore?search=${encodeURIComponent(trimmed)}`);
      } else {
        router.push("/explore");
      }
    }
  };

  const handleClear = () => {
    setValue("");
    if (onSearch) {
      onSearch("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={cn(
        "flex w-full items-center gap-2 rounded-full border border-cream-200/80 bg-white p-1.5 pl-4 shadow-xl shadow-emerald-950/15 transition-shadow focus-within:ring-2 focus-within:ring-gold-400/60",
        className
      )}
    >
      <Search className="h-4 w-4 shrink-0 text-ink-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search digital products"
        className="h-10 w-full bg-transparent text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
      />
      {showClear && value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-400 hover:bg-cream-100 hover:text-ink-900 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      <Button
        type="submit"
        variant="primary"
        className="h-10 shrink-0 rounded-full px-6 text-sm font-semibold"
      >
        {buttonLabel}
      </Button>
    </form>
  );
}

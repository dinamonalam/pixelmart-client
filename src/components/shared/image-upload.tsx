"use client";

import { useState } from "react";
import { ImagePlus, Link as LinkIcon, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function ImageUpload({
  value,
  onChange,
  label = "Profile Photo",
  placeholder = "https://example.com/photo.jpg",
  className,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!imgbbKey) {
      toast.info(
        "imgbb API key is not configured. Paste a direct image URL below."
      );
      e.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok || !data?.data?.url) {
        throw new Error(data?.error?.message || "Upload failed");
      }
      onChange(data.data.url as string);
      toast.success("Image uploaded successfully!");
    } catch {
      toast.error("Image upload failed. You can paste a direct image URL instead.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-ink-700">{label}</label>
        <label
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-600 cursor-pointer",
            uploading && "pointer-events-none opacity-60"
          )}
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <ImagePlus className="h-3.5 w-3.5" />
              {imgbbKey ? "Upload to imgbb" : "Upload (URL or imgbb)"}
            </>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      <div className="relative flex items-center gap-2">
        <LinkIcon className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-400" />
        <Input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="pl-10 pr-9"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear image URL"
            className="absolute right-3 text-ink-400 hover:text-ink-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {value && (
        <div className="flex items-center gap-3 pt-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Preview"
            className="h-12 w-12 rounded-xl border border-cream-200 object-cover"
            onError={() =>
              toast.error("Could not load preview from that image URL.")
            }
          />
          <p className="text-xs text-ink-500">Preview ready</p>
        </div>
      )}
    </div>
  );
}

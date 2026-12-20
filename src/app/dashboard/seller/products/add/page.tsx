"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FileArchive,
  Loader2,
  Plus,
  UploadCloud,
  X,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ImageUpload } from "@/components/shared/image-upload";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch, API_BASE_URL } from "@/lib/api";
import type { ApiResponse, Category } from "@/types";

export default function AddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [previewUrlInput, setPreviewUrlInput] = useState("");
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [fileType, setFileType] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [storageKey, setStorageKey] = useState("");
  const [originalFileName, setOriginalFileName] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await apiFetch<ApiResponse<Category[]>>("/api/categories");
        setCategories(res.data || []);
        if (res.data?.[0]?.slug) setCategory(res.data[0].slug);
      } catch {
        toast.error("Failed to load active categories.");
      } finally {
        setLoadingCats(false);
      }
    };
    void loadCategories();
  }, []);

  const handleAddPreview = () => {
    const trimmed = previewUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      toast.error("Please enter a valid http/https image URL.");
      return;
    }
    if (previewImages.length >= 8) {
      toast.error("Maximum 8 preview images allowed.");
      return;
    }
    setPreviewImages((prev) => [...prev, trimmed]);
    setPreviewUrlInput("");
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error("Digital asset file must be 50 MB or smaller.");
      e.target.value = "";
      return;
    }

    setUploadingAsset(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/api/products/upload-asset`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.data?.storageKey) {
        throw new Error(payload?.message || "Failed to upload digital file.");
      }

      setStorageKey(payload.data.storageKey);
      setOriginalFileName(payload.data.originalFileName);
      setFileType(payload.data.fileType);
      setFileSize(payload.data.fileSize);
      toast.success("Digital product file uploaded privately!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload digital file."
      );
    } finally {
      setUploadingAsset(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim().length < 3) {
      toast.error("Product name must be at least 3 characters.");
      return;
    }
    if (!category) {
      toast.error("Please select an active category.");
      return;
    }
    if (shortDescription.trim().length < 10) {
      toast.error("Short description must be at least 10 characters.");
      return;
    }
    if (description.trim().length < 30) {
      toast.error("Full description must be at least 30 characters.");
      return;
    }
    if (!thumbnail.trim()) {
      toast.error("Thumbnail image URL is required.");
      return;
    }
    const numericPrice = Number(price);
    const numericDiscount = discountPrice.trim() ? Number(discountPrice) : null;
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error("Please enter a valid regular price.");
      return;
    }
    if (numericDiscount !== null && numericDiscount >= numericPrice) {
      toast.error("Discount price must be lower than the regular price.");
      return;
    }
    if (!storageKey.trim()) {
      toast.error("Please upload your digital product file before submitting.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          category,
          shortDescription: shortDescription.trim(),
          description: description.trim(),
          thumbnail: thumbnail.trim(),
          previewImages,
          price: numericPrice,
          discountPrice: numericDiscount,
          tags,
          fileType: fileType.trim() || "ZIP",
          fileSize: fileSize.trim() || "1 MB",
          storageKey: storageKey.trim(),
          originalFileName: originalFileName || undefined,
        }),
      });

      toast.success("Product submitted! It is now Pending Admin approval.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit product."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/seller/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Products
          </Link>
          <h2 className="mt-2 font-serif text-2xl font-bold text-ink-900">
            Add New Digital Product
          </h2>
          <p className="text-sm text-ink-500">
            New submissions start in <strong>Pending</strong> status until
            reviewed by an Admin.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Form Fields */}
        <Card className="p-6 space-y-5 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Product Name *
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. SaaS Dashboard UI Kit"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={loadingCats}
                required
                className="flex h-11 w-full rounded-xl border border-cream-200 bg-white px-4 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
              >
                {loadingCats && <option>Loading categories...</option>}
                {!loadingCats && categories.length === 0 && (
                  <option value="">No active categories found</option>
                )}
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Tags (comma separated)
              </label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="figma, dashboard, saas, tailwind"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-700">
              Short Description *
            </label>
            <Input
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise one-line summary shown in product highlights"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-700">
              Full Description *
            </label>
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what's included, compatible tools, pages, components, and licensing..."
              required
              className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
            />
          </div>

          <ImageUpload
            label="Thumbnail Image *"
            value={thumbnail}
            onChange={setThumbnail}
            placeholder="https://images.unsplash.com/..."
          />

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-ink-700">
              Preview Images (optional, up to 8 URLs)
            </label>
            <div className="flex gap-2">
              <Input
                type="url"
                value={previewUrlInput}
                onChange={(e) => setPreviewUrlInput(e.target.value)}
                placeholder="https://images.unsplash.com/preview-1.jpg"
              />
              <Button type="button" variant="outline" onClick={handleAddPreview}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            {previewImages.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {previewImages.map((img, index) => (
                  <div
                    key={`${img}-${index}`}
                    className="group relative h-16 w-24 overflow-hidden rounded-xl border border-cream-200"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Preview ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImages((prev) =>
                          prev.filter((_, idx) => idx !== index)
                        )
                      }
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-950/80 text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Right Sidebar: Pricing & Private Digital File */}
        <div className="space-y-6 lg:col-span-4">
          <Card className="p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-ink-900">
              Pricing
            </h3>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Regular Price (USD) *
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="39.99"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Discount Price (optional)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="24.99"
              />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-ink-900">
              Digital Product File
            </h3>
            <p className="text-xs leading-relaxed text-ink-500">
              Stored privately on the server. Only verified paid buyers can
              download this asset. Max 50 MB (ZIP, FIG, PSD, AI, PDF, PPTX,
              KEY, SVG, JSON).
            </p>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sage-200 bg-sage-100/40 px-4 py-6 text-center transition-colors hover:border-emerald-700 hover:bg-sage-100/80">
              {uploadingAsset ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text-emerald-800" />
                  <span className="text-xs font-semibold text-emerald-900">
                    Uploading privately...
                  </span>
                </>
              ) : storageKey ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                  <span className="max-w-full truncate text-xs font-semibold text-emerald-900">
                    {originalFileName || "Asset uploaded"}
                  </span>
                  <span className="text-[11px] text-ink-500">
                    Click to replace file
                  </span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-6 w-6 text-emerald-800" />
                  <span className="text-xs font-semibold text-emerald-900">
                    Choose Digital Asset File
                  </span>
                  <span className="text-[11px] text-ink-500">
                    Private encrypted storage key
                  </span>
                </>
              )}
              <input
                type="file"
                accept=".zip,.rar,.tar,.gz,.fig,.sketch,.psd,.ai,.pdf,.pptx,.key,.svg,.eps,.json"
                onChange={handleAssetUpload}
                className="hidden"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700">
                  File Type *
                </label>
                <Input
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  placeholder="ZIP / FIG"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700">
                  File Size *
                </label>
                <Input
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  placeholder="12.4 MB"
                  required
                />
              </div>
            </div>

            {storageKey && (
              <div className="flex items-center gap-2 rounded-xl bg-cream-100 px-3 py-2 text-[11px] text-ink-600">
                <FileArchive className="h-3.5 w-3.5 shrink-0 text-emerald-800" />
                <span className="truncate font-mono">{storageKey}</span>
              </div>
            )}
          </Card>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting || uploadingAsset}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Product...
              </>
            ) : (
              "Submit for Admin Approval"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

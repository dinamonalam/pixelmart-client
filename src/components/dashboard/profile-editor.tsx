"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, Save, ShieldCheck, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/shared/image-upload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { getRoleLabel } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse, UserProfile } from "@/types";

export function ProfileEditor({ extraFooter }: { extraFooter?: React.ReactNode }) {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (image.trim() && !/^https?:\/\/.+/i.test(image.trim())) {
      toast.error("Profile image must be a valid http/https URL.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch<ApiResponse<UserProfile>>("/api/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const initials = (user.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="p-6 lg:col-span-4">
        <div className="flex flex-col items-center text-center">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name}
              className="h-24 w-24 rounded-full object-cover ring-4 ring-sage-100"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-900 font-serif text-2xl font-bold text-gold-400">
              {initials}
            </div>
          )}

          <h3 className="mt-4 font-serif text-xl font-bold text-ink-900">
            {user.name}
          </h3>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-500">
            <Mail className="h-3.5 w-3.5" />
            {user.email}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Badge variant="gold">{getRoleLabel(user.role)}</Badge>
            <Badge variant={user.status === "blocked" ? "danger" : "success"}>
              {user.status === "blocked" ? "Blocked" : "Active"}
            </Badge>
            {user.isVerifiedSeller && (
              <Badge variant="success">
                <ShieldCheck className="mr-1 h-3 w-3" />
                Verified Seller
              </Badge>
            )}
          </div>

          <p className="mt-5 rounded-xl bg-cream-100/80 px-4 py-3 text-xs text-ink-600">
            Account role and status are strictly server-controlled and cannot be
            modified from your profile.
          </p>
        </div>

        {extraFooter && <div className="mt-5 border-t border-cream-200 pt-5">{extraFooter}</div>}
      </Card>

      <Card className="p-6 lg:col-span-8">
        <div className="flex items-center gap-2 border-b border-cream-200 pb-4">
          <UserIcon className="h-5 w-5 text-emerald-800" />
          <div>
            <h2 className="font-serif text-xl font-bold text-ink-900">
              Edit Profile Details
            </h2>
            <p className="text-xs text-ink-500">
              Update your display name, photo, phone number, and public bio.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Full Name *
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Email Address (Read-only)
              </label>
              <Input value={user.email} disabled className="bg-cream-100/70 text-ink-500" />
            </div>
          </div>

          <ImageUpload
            label="Profile Image (Direct URL or imgbb upload)"
            value={image}
            onChange={setImage}
            placeholder="https://i.ibb.co/..."
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-700">
              Phone Number
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-700">
              Bio
            </label>
            <textarea
              rows={4}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell buyers or creators a bit about yourself..."
              className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
            />
            <p className="mt-1 text-right text-[11px] text-ink-400">
              {bio.length}/500
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

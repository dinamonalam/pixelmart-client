"use client";

import { ProfileEditor } from "@/components/dashboard/profile-editor";

export default function BuyerProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          My Profile
        </h2>
        <p className="text-sm text-ink-500">
          Manage your personal information and account avatar.
        </p>
      </div>
      <ProfileEditor />
    </div>
  );
}

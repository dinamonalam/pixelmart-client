"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, ApplicationStatus } from "@/types";

interface SellerApp {
  _id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  storeDescription: string;
  specialty: string;
  portfolioUrl?: string;
  phone?: string;
  status: ApplicationStatus;
  adminNote?: string;
  createdAt: string;
}

const BADGE_MAP: Record<ApplicationStatus, "warning" | "success" | "danger"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function AdminSellerApplicationsPage() {
  const [apps, setApps] = useState<SellerApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [rejectTarget, setRejectTarget] = useState<SellerApp | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadApps = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filter ? `?status=${encodeURIComponent(filter)}` : "";
      const res = await apiFetch<ApiResponse<SellerApp[]>>(
        `/api/seller-applications${qs}`
      );
      setApps(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadApps();
  }, [loadApps]);

  const handleApprove = async (id: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/seller-applications/${id}/approve`, {
        method: "PATCH",
      });
      toast.success("Approved! Applicant role automatically updated to Seller.");
      await loadApps();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 5) {
      toast.error("Please provide a rejection reason (min 5 chars).");
      return;
    }
    setBusyId(rejectTarget._id);
    try {
      await apiFetch(`/api/seller-applications/${rejectTarget._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      toast.success("Application rejected with feedback.");
      setRejectTarget(null);
      setRejectReason("");
      await loadApps();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          Seller Applications
        </h2>
        <p className="text-sm text-ink-500">
          Review creator storefronts. Approving an application automatically
          promotes the Buyer to the Seller role.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: "All", value: "" },
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
          { label: "Rejected", value: "rejected" },
        ].map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={
              filter === tab.value
                ? "rounded-full bg-emerald-800 px-4 py-1.5 text-xs font-semibold text-gold-300 cursor-pointer"
                : "rounded-full border border-cream-200 bg-white px-4 py-1.5 text-xs font-medium text-ink-700 hover:bg-sage-100 cursor-pointer"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="flex items-center justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
        </Card>
      ) : apps.length === 0 ? (
        <Card className="px-6 py-16 text-center">
          <Store className="mx-auto h-10 w-10 text-ink-400" />
          <p className="mt-3 font-serif text-lg font-bold text-ink-900">
            No applications found
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {apps.map((app) => (
            <Card key={app._id} className="flex flex-col justify-between p-6 space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-ink-900">
                      {app.storeName}
                    </h3>
                    <p className="text-xs text-ink-500">
                      {app.applicantName} ({app.applicantEmail})
                    </p>
                  </div>
                  <Badge variant={BADGE_MAP[app.status]} className="capitalize">
                    {app.status}
                  </Badge>
                </div>

                <Badge variant="default" className="mt-3">
                  {app.specialty}
                </Badge>

                <p className="mt-3 text-sm leading-relaxed text-ink-600">
                  {app.storeDescription}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink-500">
                  <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                  {app.phone && <span>Phone: {app.phone}</span>}
                  {app.portfolioUrl && (
                    <a
                      href={app.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                    >
                      Portfolio <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {app.adminNote && (
                  <p className="mt-3 rounded-xl bg-cream-100 px-3 py-2 text-xs text-ink-700">
                    <strong>Note:</strong> {app.adminNote}
                  </p>
                )}
              </div>

              {app.status !== "approved" && (
                <div className="flex items-center justify-end gap-2 border-t border-cream-200 pt-4">
                  {app.status !== "rejected" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === app._id}
                      onClick={() => {
                        setRejectTarget(app);
                        setRejectReason("");
                      }}
                    >
                      <XCircle className="h-4 w-4 text-red-500" />
                      Reject
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={busyId === app._id}
                    onClick={() => handleApprove(app._id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve &amp; Promote to Seller
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-ink-900">
              Reject Application
            </h3>
            <p className="mt-1 text-xs text-ink-500">
              Share feedback with <strong>{rejectTarget.applicantName}</strong>{" "}
              for <strong>{rejectTarget.storeName}</strong>.
            </p>
            <form onSubmit={handleReject} className="mt-4 space-y-4">
              <textarea
                rows={4}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Please include a link to your design/code portfolio."
                className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setRejectTarget(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="danger"
                  disabled={busyId === rejectTarget._id}
                >
                  Confirm Reject
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

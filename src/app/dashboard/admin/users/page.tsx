"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, Loader2, Search, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, UserProfile, UserRole } from "@/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, pageSize: 15 });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<UserProfile | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (roleFilter) qs.set("role", roleFilter);
      qs.set("page", String(page));
      qs.set("pageSize", "15");
      const res = await apiFetch<ApiResponse<UserProfile[]>>(
        `/api/admin/users?${qs.toString()}`
      );
      setUsers(res.data || []);
      setMeta({
        total: res.meta?.total ?? 0,
        page: res.meta?.page ?? page,
        totalPages: res.meta?.totalPages ?? 1,
        pageSize: res.meta?.pageSize ?? 15,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, page]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setBusyId(userId);
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(`Role updated to ${role}.`);
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Role update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusToggle = async (user: UserProfile) => {
    const nextStatus = user.status === "blocked" ? "active" : "blocked";
    setBusyId(user.id);
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(user.id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(
        nextStatus === "blocked"
          ? `${user.name} has been blocked.`
          : `${user.name} has been unblocked.`
      );
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Status update failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink-900">
          User Management
        </h2>
        <p className="text-sm text-ink-500">
          Manage registered accounts, roles, and access status. The last active
          Admin account is protected from demotion or blocking.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by name or email..."
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "All", value: "" },
            { label: "Buyers", value: "buyer" },
            { label: "Sellers", value: "seller" },
            { label: "Admins", value: "admin" },
          ].map((tab) => (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => {
                setPage(1);
                setRoleFilter(tab.value);
              }}
              className={
                roleFilter === tab.value
                  ? "rounded-full bg-emerald-800 px-4 py-1.5 text-xs font-semibold text-gold-300 cursor-pointer"
                  : "rounded-full border border-cream-200 bg-white px-4 py-1.5 text-xs font-medium text-ink-700 hover:bg-sage-100 cursor-pointer"
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
          </div>
        ) : users.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-ink-400" />
            <p className="mt-3 font-serif text-lg font-bold text-ink-900">
              No users found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-100/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Account Status</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-cream-50/70">
                    <td className="px-5 py-4 font-semibold text-ink-900">
                      {u.name}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-600">{u.email}</td>
                    <td className="px-4 py-4">
                      <select
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={(e) =>
                          void handleRoleChange(u.id, e.target.value as UserRole)
                        }
                        className="h-8 rounded-lg border border-cream-200 bg-white px-2.5 text-xs font-semibold text-ink-900 focus:border-emerald-700 focus:outline-none"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={u.status === "blocked" ? "danger" : "success"}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-500">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(u)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant={u.status === "blocked" ? "primary" : "danger"}
                          size="sm"
                          disabled={busyId === u.id}
                          onClick={() => void handleStatusToggle(u)}
                        >
                          {u.status === "blocked" ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              Block
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {meta.totalPages > 1 && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          pageSize={meta.pageSize}
          onPageChange={setPage}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="font-serif text-xl font-bold text-ink-900">
                User Details
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-ink-500 hover:bg-cream-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <p><span className="text-ink-500">Name:</span> <strong>{selected.name}</strong></p>
              <p><span className="text-ink-500">Email:</span> <strong>{selected.email}</strong></p>
              <p><span className="text-ink-500">Role:</span> <Badge variant="gold">{selected.role}</Badge></p>
              <p><span className="text-ink-500">Status:</span> <Badge variant={selected.status === "blocked" ? "danger" : "success"}>{selected.status}</Badge></p>
              <p><span className="text-ink-500">Phone:</span> {selected.phone || "Not provided"}</p>
              <p><span className="text-ink-500">Bio:</span> {selected.bio || "Not provided"}</p>
              <p><span className="text-ink-500">Registered:</span> {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : "—"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

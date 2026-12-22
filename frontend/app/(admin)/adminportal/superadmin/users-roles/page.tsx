"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useToggleUserStatus,
  useDeleteUser,
} from "@/lib/hooks/useUsers";
import { useRoles } from "@/lib/hooks/useRoles";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { formatDate, formatApiErrorMessage } from "@/lib/utils";
import type { User } from "@/types";
import {
  Plus,
  Search,
  Shield,
  MoreVertical,
  UserCheck,
  UserX,
  Trash2,
  Loader2,
  X,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";

const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  role: z.string().min(1, "Select a role"),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

// ── Create User Dialog ────────────────────────────────────────────────────────

function CreateUserDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  const { data: rolesData, isLoading: rolesLoading, isError: rolesError, refetch: refetchRoles } = useRoles();
  const createUser = useCreateUser();
  const { toast } = useAdminFeedback();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
  });

  const onSubmit = async (data: CreateUserForm) => {
    setServerError("");
    try {
      await createUser.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        role: data.role,
      });
      toast.success(`User "${data.name}" created successfully.`);
      onClose();
    } catch (err: unknown) {
      setServerError(formatApiErrorMessage(err));
    }
  };

  const availableRoles = rolesData?.data ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden bg-card border border-border text-foreground rounded-2xl shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
          <h2 className="text-base font-semibold text-foreground">
            Create Sub-admin / Staff Account
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4 overflow-y-auto flex-1">
          {serverError && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium whitespace-pre-line">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Full Name
              </label>
              <input
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                placeholder="John Doe"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Email
              </label>
              <input
                type="email"
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                placeholder="john@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Password
              </label>
              <input
                type="password"
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                placeholder="••••••••"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
              <p className="text-[11px] text-muted-foreground">
                Min 8 characters
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Phone (optional)
              </label>
              <input
                type="tel"
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                placeholder="+880..."
                {...register("phone")}
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Role
              </label>
              <div className="relative">
                <select
                  className="w-full appearance-none rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                  {...register("role")}
                  defaultValue=""
                  disabled={rolesLoading}
                >
                  <option value="" disabled>
                    {rolesLoading ? "Loading roles..." : availableRoles.length === 0 ? "No roles found" : "Select a role..."}
                  </option>
                  {availableRoles.map((role) => (
                    <option key={role.id} value={role.name}>
                      {role.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
              {rolesError && (
                <div className="flex items-center justify-between text-xs text-rose-400">
                  <span>Failed to load roles.</span>
                  <button type="button" onClick={() => refetchRoles()} className="underline font-semibold cursor-pointer">
                    Retry
                  </button>
                </div>
              )}
              {errors.role && (
                <p className="text-xs text-destructive">{errors.role.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Need a new role?{" "}
                <Link href="/adminportal/superadmin/users-roles/roles/" className="text-primary font-medium hover:underline">
                  Create one first
                </Link>
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              id="create-user-submit"
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Create User"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Edit User Dialog ──────────────────────────────────────────────────────────

function EditUserDialog({
  user,
  onClose,
}: {
  user: User;
  onClose: () => void;
}) {
  const { data: rolesData } = useRoles();
  const updateUser = useUpdateUser(user.id);
  const { toast } = useAdminFeedback();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || "");
  const [role, setRole] = useState(user.roles?.[0]?.name || "");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");
    try {
      await updateUser.mutateAsync({
        name,
        email,
        phone: phone || undefined,
        role: role || undefined,
        password: password ? password : undefined,
      });
      toast.success(`User "${name}" updated successfully.`);
      onClose();
    } catch (err: any) {
      setErrorMsg(formatApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableRoles = rolesData?.data ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden bg-card border border-border text-foreground rounded-2xl shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
          <h2 className="text-base font-semibold text-foreground">
            Edit User: {user.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium whitespace-pre-line">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Full Name
              </label>
              <input
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Email
              </label>
              <input
                type="email"
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                New Password (optional)
              </label>
              <input
                type="password"
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="Leave blank to keep"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Phone
              </label>
              <input
                type="tel"
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Role Assignment
              </label>
              <div className="relative">
                <select
                  className="w-full appearance-none rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="" disabled>
                    Select a role...
                  </option>
                  {availableRoles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Users & Roles page ────────────────────────────────────────────────────────

export default function UsersRolesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState<number | null>(null);
  const { user: currentUser, hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();

  const { data, isLoading } = useUsers({ search: search || undefined, page });
  const toggleStatus = useToggleUserStatus();
  const deleteUser = useDeleteUser();

  const handleToggle = async (u: User) => {
    const newStatus = u.status === "active" ? "inactive" : "active";
    await toggleStatus.mutateAsync({ id: u.id, status: newStatus });
    setMenuOpen(null);
  };

  const handleDelete = async (u: User) => {
    const ok = await confirmAction({
      title: "Deactivate Staff User",
      message: `Delete ${u.name}? All active sessions for this user will be revoked.`,
      confirmText: "Delete User",
      destructive: true,
    });
    if (!ok) return;
    await deleteUser.mutateAsync(u.id);
    toast.success(`${u.name} has been removed.`);
    setMenuOpen(null);
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Staff Users & Spatie RBAC Permissions
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">
              Manage system administrators, sub-admins, and role-based access rights
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/adminportal/superadmin/users-roles/roles/"
            className="admin-btn-secondary w-full sm:w-auto justify-center"
          >
            <Shield className="h-4 w-4 text-purple-400" />
            Manage Roles & Permissions
          </Link>
          <button
            id="create-user-btn"
            onClick={() => setShowCreate(true)}
            className="admin-btn-primary w-full sm:w-auto justify-center"
          >
            <Plus className="h-4 w-4" />
            New User
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="admin-glass-card p-4 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by user name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input w-full pl-10 pr-4"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="admin-glass-card overflow-hidden">
        {/* Mobile Staff Cards (shows Role, Status & Edit/Delete clearly without clipping) */}
        <div className="md:hidden divide-y divide-border/60">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4"><div className="h-14 rounded-xl bg-muted/40 animate-pulse" /></div>
            ))
          ) : !data?.data?.length ? (
            <div className="p-10 text-center text-sm text-muted-foreground">No users found.</div>
          ) : (
            data.data.map((u: any) => (
              <div key={u.id} className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border shrink-0 ${
                    u.status === "active"
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                  }`}>
                    {u.status || "active"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1">
                    {(u.roles || []).map((r: any) => (
                      <span key={typeof r === "string" ? r : r.id} className="px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/25 text-[10.5px] font-bold">
                        {typeof r === "string" ? r : r.name}
                      </span>
                    ))}
                  </div>
                  {hasPermission("users.manage") && (
                    <button
                      type="button"
                      onClick={() => setEditingUser(u)}
                      className="h-9 px-3 rounded-xl bg-accent text-foreground border border-border text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[650px]">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="px-5 py-3.5 text-left">
                User Details
              </th>
              <th className="px-5 py-3.5 text-left hidden sm:table-cell">
                Assigned Role
              </th>
              <th className="px-5 py-3.5 text-left hidden md:table-cell">
                Last Login
              </th>
              <th className="px-5 py-3.5 text-left font-bold">
                Account Status
              </th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {isLoading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>
                  <td colSpan={5} className="px-5 py-4">
                    <div className="h-8 rounded-lg bg-muted/50 animate-pulse" />
                  </td>
                </tr>
              ))
            ) : !data?.data?.length ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-12 text-center text-muted-foreground text-sm"
                >
                  No users found.{" "}
                  <button
                    onClick={() => setShowCreate(true)}
                    className="text-primary hover:underline"
                  >
                    Create the first one
                  </button>
                </td>
              </tr>
            ) : (
              data.data.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-accent/30 transition-colors group"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                          {u.name}
                          {u.is_super_admin && (
                            <Shield className="h-3 w-3 text-indigo-400" />
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                      {u.is_super_admin
                        ? "Super Admin"
                        : u.roles?.[0]?.name ?? "—"}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell text-sm text-muted-foreground">
                    {u.last_login_at ? formatDate(u.last_login_at) : "Never"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`flex items-center gap-1.5 text-xs font-medium ${
                        u.status === "active"
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      <span
                        className={`status-dot ${
                          u.status === "active"
                            ? "status-dot-active"
                            : "status-dot-inactive"
                        }`}
                      />
                      {u.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {!u.is_super_admin &&
                      u.id !== currentUser?.id && (
                        <div className="relative">
                          <button
                            id={`user-menu-${u.id}`}
                            onClick={() =>
                              setMenuOpen(menuOpen === u.id ? null : u.id)
                            }
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>

                          {menuOpen === u.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setMenuOpen(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 z-20 w-44 bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl shadow-xl shadow-black/30 py-1 animate-fade-in">
                                <button
                                  onClick={() => { setEditingUser(u); setMenuOpen(null); }}
                                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-foreground hover:bg-accent transition-colors"
                                >
                                  <UserCheck className="h-4 w-4 text-indigo-400" />
                                  Edit Account
                                </button>
                                <button
                                  onClick={() => handleToggle(u)}
                                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-foreground hover:bg-accent transition-colors"
                                >
                                  {u.status === "active" ? (
                                    <>
                                      <UserX className="h-4 w-4 text-amber-400" />
                                      Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-4 w-4 text-emerald-400" />
                                      Activate
                                    </>
                                  )}
                                </button>
                                <button
                                  onClick={() => handleDelete(u)}
                                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>

        {/* Pagination */}
        {data?.meta && data.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Page {data.meta.current_page || page} of {data.meta.last_page} ({data.meta.total} users)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= data.meta.last_page}
                onClick={() => setPage((p) => Math.min(data.meta.last_page, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create dialog */}
      {showCreate && (
        <CreateUserDialog onClose={() => setShowCreate(false)} />
      )}

      {/* Edit dialog */}
      {editingUser && (
        <EditUserDialog user={editingUser} onClose={() => setEditingUser(null)} />
      )}
    </div>
  );
}

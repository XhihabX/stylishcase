"use client";

import { useState } from "react";
import { useRoles, useCreateRole, useUpdateRole, useDeleteRole, usePermissions } from "@/lib/hooks/useRoles";
import type { Role, PermissionGroup } from "@/types";
import {
  Plus,
  Shield,
  Trash2,
  X,
  ChevronLeft,
  Check,
  Loader2,
  Pencil,
} from "lucide-react";
import Link from "next/link";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";

// ── Permission Checklist ──────────────────────────────────────────────────────

function PermissionChecklist({
  groups,
  selected,
  onChange,
}: {
  groups: PermissionGroup[];
  selected: string[];
  onChange: (perms: string[]) => void;
}) {
  const toggle = (perm: string) => {
    if (selected.includes(perm)) {
      onChange(selected.filter((p) => p !== perm));
    } else {
      onChange([...selected, perm]);
    }
  };

  const toggleGroup = (groupPerms: string[]) => {
    const allSelected = groupPerms.every((p) => selected.includes(p));
    if (allSelected) {
      onChange(selected.filter((p) => !groupPerms.includes(p)));
    } else {
      const newPerms = [...selected];
      groupPerms.forEach((p) => {
        if (!newPerms.includes(p)) newPerms.push(p);
      });
      onChange(newPerms);
    }
  };

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
      {groups.map((group) => {
        const allSelected = group.permissions.every((p) => selected.includes(p));
        const someSelected =
          !allSelected && group.permissions.some((p) => selected.includes(p));

        return (
          <div key={group.label} className="rounded-xl border border-border/50 overflow-hidden">
            {/* Group header */}
            <button
              type="button"
              onClick={() => toggleGroup(group.permissions)}
              className="w-full flex items-center justify-between px-4 py-3 bg-accent/30 hover:bg-accent/50 transition-colors text-left"
            >
              <span className="text-sm font-medium text-foreground">
                {group.label}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {group.permissions.filter((p) => selected.includes(p)).length}/
                  {group.permissions.length}
                </span>
                <div
                  className={`h-5 w-5 rounded flex items-center justify-center border transition-colors ${
                    allSelected
                      ? "bg-primary border-primary"
                      : someSelected
                      ? "bg-primary/30 border-primary/50"
                      : "border-border"
                  }`}
                >
                  {allSelected && <Check className="h-3 w-3 text-white" />}
                  {someSelected && (
                    <div className="h-2 w-2 rounded-sm bg-primary" />
                  )}
                </div>
              </div>
            </button>

            {/* Permissions */}
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {group.permissions.map((perm) => {
                const isSelected = selected.includes(perm);
                return (
                  <button
                    key={perm}
                    type="button"
                    onClick={() => toggle(perm)}
                    className="flex items-center gap-2.5 cursor-pointer group text-left w-full rounded-md p-1 hover:bg-accent/30 transition-colors"
                  >
                    <div
                      className={`h-4.5 w-4.5 rounded flex items-center justify-center border shrink-0 transition-all ${
                        isSelected
                          ? "bg-primary border-primary"
                          : "border-border group-hover:border-primary/50"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors font-mono select-none">
                      {perm}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

import { formatApiErrorMessage } from "@/lib/utils";

// ── Create Role Dialog ────────────────────────────────────────────────────────

function CreateRoleDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);
  const [nameError, setNameError] = useState("");

  const { data: permGroups, isLoading: permsLoading, isError: permsError, refetch: refetchPerms } = usePermissions();
  const createRole = useCreateRole();
  const { toast } = useAdminFeedback();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Role name is required");
      return;
    }
    setNameError("");
    try {
      await createRole.mutateAsync({ name: name.trim(), permissions: selectedPerms });
      toast.success(`Role "${name.trim()}" created successfully.`);
      onClose();
    } catch (err: unknown) {
      setNameError(formatApiErrorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden bg-card border border-border text-foreground rounded-2xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
          <h2 className="text-base font-semibold text-foreground">
            Create Role
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* Role name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Role Name
            </label>
            <input
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
              placeholder="e.g., Order Manager, Store Moderator"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {nameError && (
              <p className="text-xs text-destructive whitespace-pre-line">{nameError}</p>
            )}
          </div>

          {/* Permissions */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Permissions
              </label>
              <span className="text-xs text-primary font-medium">
                {selectedPerms.length} selected
              </span>
            </div>
            {permsLoading ? (
              <div className="h-24 rounded-xl bg-muted/50 animate-pulse" />
            ) : permsError ? (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-center justify-between">
                <span>Failed to load permissions list.</span>
                <button type="button" onClick={() => refetchPerms()} className="underline font-bold cursor-pointer">
                  Retry
                </button>
              </div>
            ) : (
              <PermissionChecklist
                groups={permGroups ?? []}
                selected={selectedPerms}
                onChange={setSelectedPerms}
              />
            )}
          </div>
          </div>

          <div className="flex gap-3 p-4 border-t border-border bg-card shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="create-role-submit"
              type="submit"
              disabled={createRole.isPending}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60 cursor-pointer"
            >
              {createRole.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Create Role"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Edit Role Dialog ──────────────────────────────────────────────────────────

function EditRoleDialog({ role, onClose }: { role: Role; onClose: () => void }) {
  const [name, setName] = useState(role.name);
  const [selectedPerms, setSelectedPerms] = useState<string[]>(role.permissions ?? []);
  const [nameError, setNameError] = useState("");

  const { data: permGroups, isLoading: permsLoading } = usePermissions();
  const updateRole = useUpdateRole(role.id);
  const { toast } = useAdminFeedback();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Role name is required");
      return;
    }
    if (!selectedPerms.length) {
      setNameError("Select at least one permission");
      return;
    }
    setNameError("");
    try {
      await updateRole.mutateAsync({ name: name.trim(), permissions: selectedPerms });
      toast.success(`Role "${name.trim()}" updated successfully.`);
      onClose();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const apiErrors = e?.response?.data?.errors;
      const firstError = apiErrors ? Object.values(apiErrors).flat()[0] : undefined;
      setNameError(firstError ?? e?.response?.data?.message ?? "Failed to update role");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden bg-card border border-border text-foreground rounded-2xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
          <h2 className="text-base font-semibold text-foreground">
            Edit Role: {role.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* Role name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Role Name
            </label>
            <input
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
              value={name}
              disabled={role.is_system}
              onChange={(e) => setName(e.target.value)}
            />
            {nameError && (
              <p className="text-xs text-destructive">{nameError}</p>
            )}
          </div>

          {/* Permissions */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Permissions
              </label>
              <span className="text-xs text-primary font-medium">
                {selectedPerms.length} selected
              </span>
            </div>
            {permsLoading ? (
              <div className="h-24 rounded-xl bg-muted/50 animate-pulse" />
            ) : (
              <PermissionChecklist
                groups={permGroups ?? []}
                selected={selectedPerms}
                onChange={setSelectedPerms}
              />
            )}
          </div>
          </div>

          <div className="flex gap-3 p-4 border-t border-border bg-card shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateRole.isPending}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60 cursor-pointer"
            >
              {updateRole.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save Permissions"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Roles page ────────────────────────────────────────────────────────────────

export default function RolesPage() {
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const [showCreate, setShowCreate] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const { data, isLoading } = useRoles();
  const deleteRole = useDeleteRole();

  const handleDelete = async (role: Role) => {
    if (role.is_system) return;
    const ok = await confirmAction({
      title: "Delete Role",
      message: `Delete role "${role.name}"? Users with this role will lose their access.`,
      confirmText: "Delete Role",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteRole.mutateAsync(role.id);
      toast.success(`Role "${role.name}" deleted.`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete role.");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <Link
          href="/adminportal/superadmin/users-roles/"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">Roles</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Define custom permission sets for sub-admins
          </p>
        </div>
        <div className="w-full sm:w-auto sm:ml-auto">
          <button
            id="create-role-btn"
            onClick={() => setShowCreate(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20"
          >
            <Plus className="h-4 w-4" />
            New Role
          </button>
        </div>
      </div>

      {/* Role cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-card animate-pulse border border-border"
            />
          ))}
        </div>
      ) : !data?.data?.length ? (
        <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-12 text-center">
          <Shield className="h-10 w-10 text-primary/40 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">
            No roles yet. Create your first role to assign to sub-admins.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 text-sm text-primary hover:underline"
          >
            Create a role →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.data.map((role) => (
            <div
              key={role.id}
              className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-5 hover:border-primary/30 transition-all group relative"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
                    <Shield className="h-4.5 w-4.5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {role.name}
                    </p>
                    {role.is_system && (
                      <span className="text-[10px] text-indigo-400 font-medium uppercase tracking-wider">
                        System
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingRole(role)}
                    className="rounded-lg p-1.5 text-muted-foreground hover:text-indigo-400 hover:bg-indigo-400/10 transition-all"
                    title="Edit Role & Permissions"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  {!role.is_system && (
                    <button
                      onClick={() => handleDelete(role)}
                      className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 rounded-lg p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-all"
                      title="Delete role"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 cursor-pointer" onClick={() => setEditingRole(role)}>
                <p className="text-xs text-muted-foreground">
                  {role.permissions?.length ?? 0} permissions
                  {role.users_count !== undefined && (
                    <> · {role.users_count} user{role.users_count !== 1 ? "s" : ""}</>
                  )}
                </p>
                <div className="flex flex-wrap gap-1">
                  {role.permissions?.slice(0, 4).map((perm) => (
                    <span
                      key={perm}
                      className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground font-mono"
                    >
                      {perm}
                    </span>
                  ))}
                  {(role.permissions?.length ?? 0) > 4 && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground">
                      +{role.permissions!.length - 4} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateRoleDialog onClose={() => setShowCreate(false)} />
      )}

      {editingRole && (
        <EditRoleDialog role={editingRole} onClose={() => setEditingRole(null)} />
      )}
    </div>
  );
}

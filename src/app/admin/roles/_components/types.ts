import type { Permission, PermissionKey } from "@/lib/types/permissions";

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  /** Role hệ thống (BE): không xoá / đổi tên được */
  is_system?: boolean;
  permissions: Permission[];
  _count?: { users?: number; permissions?: number };
  created_at?: string | null;
  updated_at?: string | null;
}

export interface EditForm {
  name: string;
  description: string;
  permissions: Set<PermissionKey>;
}

/** Registry quyền trả về từ GET /api/v1.0/permission */
export interface PermissionModuleDef {
  module: string;
  label: string;
  description?: string | null;
  actions: { action: string; label: string; description?: string | null }[];
}

// Fallback khi BE cũ chưa trả is_system
export const SYSTEM_ROLES = ["system_admin", "admin", "new"];

export const isSystemRole = (role: Pick<Role, "name" | "is_system">) =>
  role.is_system ?? SYSTEM_ROLES.includes(role.name);

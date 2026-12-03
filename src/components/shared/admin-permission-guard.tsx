"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { getRoutePermissions } from "@/config/permissions";
import { useAnyPermission } from "@/hooks/usePermission";
import type { PermissionCheck } from "@/lib/types/permissions";
import { NoPermissionMessage } from "@/components/shared/permission-gate";

/**
 * Chặn trang admin theo quyền VIEW khai báo trong ADMIN_ROUTE_PERMISSIONS (config/permissions.ts).
 * Route không có trong map được render bình thường.
 */
export function AutoPagePermissionGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const required = getRoutePermissions(pathname);

  if (!required) return <>{children}</>;

  return <PagePermissionGuard required={required}>{children}</PagePermissionGuard>;
}

export function PagePermissionGuard({
  required,
  children,
  fallback = <NoPermissionMessage />,
}: {
  /** Cần ít nhất một trong các quyền */
  required: PermissionCheck[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return <>{useAnyPermission(required) ? children : fallback}</>;
}

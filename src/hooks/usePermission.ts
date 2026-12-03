"use client";

import { useSyncExternalStore } from "react";
import { ability } from "@/config/casl/ability";
import type { Actions, Modules, PermissionCheck } from "@/lib/types/permissions";
import useUserStore from "@/store/useUserStore";

const subscribe = (onChange: () => void) => ability.on("updated", onChange);

/** Re-render khi ability được cập nhật (login, /auth/me refresh, logout) */
function useAbilityValue<T extends boolean>(compute: () => T): T {
  return useSyncExternalStore(subscribe, compute, () => false as T);
}

/**
 * Kiểm tra quyền của user hiện tại.
 *
 * @example
 * const canUpdatePosts = usePermission("POSTS", "UPDATE");
 */
export function usePermission(module: Modules, action: Actions): boolean {
  return useAbilityValue(() => ability.can(action, module));
}

/**
 * true nếu có ít nhất một trong các quyền.
 *
 * @example
 * const canOpenSettings = useAnyPermission([{ module: "LOGOS", action: "VIEW" }, { module: "BANNERS", action: "VIEW" }]);
 */
export function useAnyPermission(checks: PermissionCheck[]): boolean {
  return useAbilityValue(() => checks.some((c) => ability.can(c.action, c.module)));
}

/**
 * Kiểm tra user có role cụ thể hay không (chỉ dùng cho hiển thị, phân quyền thật dùng usePermission).
 */
export function useHasRole(roleName: string | string[]): boolean {
  const names = Array.isArray(roleName) ? roleName : [roleName];
  return useUserStore((state) => names.some((name) => state.appUser?.roles?.includes(name) ?? false));
}

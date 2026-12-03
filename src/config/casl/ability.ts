import { createMongoAbility } from "@casl/ability";
import type { AppAbility } from "@/lib/types/permissions";

export type { Actions, AppAbility, Modules } from "@/lib/types/permissions";

/**
 * Ability toàn cục của admin. Được cập nhật mỗi khi appUser thay đổi
 * (login, /auth/me refresh, rehydrate từ storage, logout) qua updateCaslAbility().
 */
export const ability = createMongoAbility<AppAbility>();

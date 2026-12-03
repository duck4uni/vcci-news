"use client";

import type { Dispatch, SetStateAction } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { permKey, togglePermissionInSet } from "@/config/permissions";
import { EditForm, PermissionModuleDef, Role, isSystemRole } from "./types";

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRole: Role | null;
  editForm: EditForm;
  setEditForm: Dispatch<SetStateAction<EditForm>>;
  /** Registry từ GET /permission */
  permissionModules: PermissionModuleDef[];
  isLoadingModules: boolean;
  onSave: () => void;
  isPending: boolean;
}

const checkboxClass =
  "border-[#063e8e]/30 data-[state=checked]:bg-[#063e8e] data-[state=checked]:border-[#063e8e]";

export function EditRoleDialog({
  open,
  onOpenChange,
  selectedRole,
  editForm,
  setEditForm,
  permissionModules,
  isLoadingModules,
  onSave,
  isPending,
}: EditRoleDialogProps) {
  // Cột = hợp các action của mọi module (giữ thứ tự xuất hiện trong registry)
  const columns = [
    ...new Map(permissionModules.flatMap((m) => m.actions).map((a) => [a.action, a])).values(),
  ];

  const toggle = (module: string, action: string) =>
    setEditForm((prev) => ({ ...prev, permissions: togglePermissionInSet(prev.permissions, module, action) }));

  const toggleModule = (mod: PermissionModuleDef, checked: boolean) =>
    setEditForm((prev) => {
      const next = new Set(prev.permissions);
      for (const { action } of mod.actions) {
        const key = permKey(mod.module, action);
        if (checked) next.add(key);
        else next.delete(key);
      }
      return { ...prev, permissions: next };
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden rounded-3xl border-[#063e8e]/15 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-xl text-[#163b73]">
            {selectedRole ? "Sửa vai trò" : "Tạo vai trò mới"}
          </DialogTitle>
          <DialogDescription>
            {selectedRole
              ? "Cập nhật thông tin và quyền hạn của vai trò"
              : "Tạo vai trò mới và phân quyền hạn"}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[65vh] space-y-4 overflow-y-auto px-1 py-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="role-name" className="text-gray-700">Tên vai trò *</Label>
              <Input
                id="role-name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Nhập tên vai trò…"
                maxLength={50}
                className="rounded-xl border-[#063e8e]/15"
                disabled={!!selectedRole && isSystemRole(selectedRole)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role-description" className="text-gray-700">Mô tả</Label>
              <Textarea
                id="role-description"
                value={editForm.description}
                onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Nhập mô tả vai trò…"
                className="rounded-xl border-[#063e8e]/15"
                rows={1}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-gray-700">Quyền hạn *</Label>
              <span className="text-xs text-slate-500">Đã chọn: {editForm.permissions.size} quyền</span>
            </div>
            <p className="text-xs text-slate-500">
              <b>Xem trang</b>: hiện menu và vào được trang. <b>Đọc</b>: gọi API lấy dữ liệu. Thường cần chọn cả hai.
            </p>

            {isLoadingModules ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-[#063e8e]" />
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#063e8e]/10">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-[#f8fbff] text-[#163b73]">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">Chức năng</th>
                      {columns.map((col) => (
                        <th key={col.action} className="px-2 py-3 text-center font-semibold">
                          {col.label}
                        </th>
                      ))}
                      <th className="px-2 py-3 text-center font-semibold">Tất cả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {permissionModules.map((mod) => {
                      const checkedCount = mod.actions.filter((a) =>
                        editForm.permissions.has(permKey(mod.module, a.action)),
                      ).length;
                      const allChecked = checkedCount === mod.actions.length;
                      return (
                        <tr key={mod.module} className="border-t border-[#063e8e]/10 hover:bg-[#f8fbff]/60">
                          <td className="px-4 py-2.5">
                            <div className="font-medium text-[#163b73]">{mod.label}</div>
                            {mod.description ? (
                              <div className="text-xs text-slate-500">{mod.description}</div>
                            ) : null}
                          </td>
                          {columns.map((col) => {
                            const supported = mod.actions.some((a) => a.action === col.action);
                            return (
                              <td key={col.action} className="px-2 py-2.5 text-center">
                                {supported ? (
                                  <Checkbox
                                    aria-label={`${mod.label} - ${col.label}`}
                                    checked={editForm.permissions.has(permKey(mod.module, col.action))}
                                    onCheckedChange={() => toggle(mod.module, col.action)}
                                    className={checkboxClass}
                                  />
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </td>
                            );
                          })}
                          <td className="px-2 py-2.5 text-center">
                            <Checkbox
                              aria-label={`${mod.label} - Tất cả`}
                              checked={allChecked ? true : checkedCount > 0 ? "indeterminate" : false}
                              onCheckedChange={() => toggleModule(mod, !allChecked)}
                              className={`${checkboxClass} data-[state=indeterminate]:bg-[#063e8e]/40`}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-[#063e8e]/15"
          >
            Hủy
          </Button>
          <Button
            onClick={onSave}
            disabled={!editForm.name.trim() || editForm.permissions.size === 0 || isPending}
            className="rounded-xl bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
          >
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}
            Lưu thay đổi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

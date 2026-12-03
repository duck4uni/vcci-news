"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import * as React from "react";
import dayjs from "dayjs";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { ContactManagementDetailDialog } from "@/components/admin/contact-management-detail-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { NewsletterSubscription } from "@/api/vcci-news/models/newsletterSubscription";
import {
  deleteApiV10NewsletterSubscriptionId,
  getApiV10NewsletterSubscription,
  patchApiV10NewsletterSubscriptionId,
} from "@/api/vcci-news/endpoints/newsletter-subscription";

type SeenFilter = "all" | "seen" | "unseen";

const PAGE_SIZE = 10;
const selectTriggerClassName =
  "h-10 w-full rounded-xl border-[#063e8e]/15 bg-white text-gray-700 sm:w-[180px]";
const selectContentClassName = "rounded-xl border-[#063e8e]/15 bg-white text-gray-700";
const selectItemClassName = "text-gray-700 focus:bg-[#063e8e]/10 focus:text-[#063e8e]";

function formatDateTime(value: string) {
  return dayjs(value).format("DD/MM/YYYY HH:mm");
}

function buildNewsletterFilters(search: string, seenFilter: SeenFilter) {
  const filters: string[] = [];
  const keyword = search.trim();

  if (keyword) {
    filters.push(`email@=${keyword}`);
  }

  if (seenFilter === "seen") {
    filters.push("is_seen==true");
  }

  if (seenFilter === "unseen") {
    filters.push("is_seen==false");
  }

  return filters.join(",");
}

export default function AdminNewsletterEmailsPage() {
  const [items, setItems] = React.useState<NewsletterSubscription[]>([]);
  const [search, setSearch] = React.useState("");
  const [seenFilter, setSeenFilter] = React.useState<SeenFilter>("all");
  const [page, setPage] = React.useState(1);
  const [totalItems, setTotalItems] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [detailTarget, setDetailTarget] = React.useState<NewsletterSubscription | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<NewsletterSubscription | null>(null);

  const loadItems = React.useCallback(async () => {
    setReady(false);

    try {
      const response = await getApiV10NewsletterSubscription({
        page,
        pageSize: PAGE_SIZE,
        sortField: "created_at",
        sortOrder: "desc",
        filters: buildNewsletterFilters(search, seenFilter),
      });
      const pageData = response.responseData ?? {};

      setItems((pageData.rows ?? []) as unknown as NewsletterSubscription[]);
      setTotalItems(pageData.count ?? 0);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tải danh sách email đăng ký");
      setItems([]);
      setTotalItems(0);
    } finally {
      setReady(true);
    }
  }, [page, search, seenFilter]);

  React.useEffect(() => {
    void loadItems();
  }, [loadItems]);


  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSeenFilterChange = (value: SeenFilter) => {
    setSeenFilter(value);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteApiV10NewsletterSubscriptionId(deleteTarget.id);
      toast.success("Đã xóa email đăng ký nhận thông tin");
      setDeleteTarget(null);
      await loadItems();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa email đăng ký");
    }
  };

  const handleViewDetail = async (item: NewsletterSubscription) => {
    setDetailTarget(item);

    if (item.is_seen) return;

    try {
      await patchApiV10NewsletterSubscriptionId(item.id, { is_seen: true });
      const seenAt = new Date().toISOString();
      const nextItem = { ...item, is_seen: true, seen_at: item.seen_at ?? seenAt };

      setItems((currentItems) =>
        currentItems.map((currentItem) => (currentItem.id === item.id ? nextItem : currentItem)),
      );
      setDetailTarget(nextItem);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể cập nhật trạng thái đã xem");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-800">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
        >
          <path
            fillRule="evenodd"
            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.5 5.25a.75.75 0 0 0-.75.75v6a.75.75 0 0 0 1.5 0v-6a.75.75 0 0 0-.75-.75Zm0 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
            clipRule="evenodd"
          />
        </svg>
        <div className="text-sm">
          <p className="font-semibold">Cảnh báo xóa dữ liệu</p>
          <p className="mt-0.5 text-red-700">
            Việc xóa email sẽ làm mất dữ liệu hoàn toàn và không thể hoàn tác
            được. Vui lòng cân nhắc thật kỹ trước khi xóa.
          </p>
        </div>
      </div>

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm email đăng ký..."
        filters={
          <Select value={seenFilter} onValueChange={(value) => handleSeenFilterChange(value as SeenFilter)}>
            <SelectTrigger className={selectTriggerClassName}>
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent className={selectContentClassName}>
              <SelectItem value="all" className={selectItemClassName}>
                Tất cả trạng thái
              </SelectItem>
              <SelectItem value="unseen" className={selectItemClassName}>
                Chưa xem
              </SelectItem>
              <SelectItem value="seen" className={selectItemClassName}>
                Đã xem
              </SelectItem>
            </SelectContent>
          </Select>
        }
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số email: {totalItems}
          </div>
        }
        onSearchChange={handleSearchChange}
      >
        <AdminDataTable
          rows={items}
          getRowKey={(item) => item.id}
          isLoading={!ready}
          loadingRowCount={4}
          emptyText="Không có email đăng ký nào"
          showIndex={{ page, pageSize: PAGE_SIZE }}
          columns={[
            {
              key: "email",
              header: "Email",
              cellClassName: "text-sm font-medium text-gray-800",
              cell: (item) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#063e8e]/10 text-[#063e8e]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <span>{item.email}</span>
                </div>
              ),
            },
            {
              key: "created_at",
              header: "Ngày gửi",
              headerClassName: "w-[190px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => formatDateTime(item.created_at),
            },
            {
              key: "status",
              header: "Trạng thái",
              headerClassName: "w-[130px]",
              align: "center",
              cell: (item) => (
                <span
                  className={
                    item.is_seen
                      ? "inline-flex rounded-full bg-[#edf7ee] px-3 py-1 text-xs font-semibold text-[#16803d]"
                      : "inline-flex rounded-full bg-[#fff4e5] px-3 py-1 text-xs font-semibold text-[#c7760d]"
                  }
                >
                  {item.is_seen ? "Đã xem" : "Chưa xem"}
                </span>
              ),
            },
            {
              key: "actions",
              header: "Thao tác",
              headerClassName: "w-[130px]",
              align: "center",
              cell: (item) => (
                <AdminRowActions
                  actions={[
                    { kind: "view", label: "Xem chi tiết email", onClick: () => void handleViewDetail(item) },
                    { kind: "delete", label: "Xóa email đăng ký", onClick: () => setDeleteTarget(item) },
                  ]}
                />
              ),
            },
          ]}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: totalItems,
            onPageChange: setPage,
            itemLabel: "email",
          }}
        />
      </AdminTableLayout>

      <ContactManagementDetailDialog
        open={!!detailTarget}
        title="Chi tiết email đăng ký nhận thông tin"
        description="Thông tin chi tiết của bản ghi email đăng ký nhận tin từ biểu mẫu website."
        badge={null}
        sections={
          detailTarget
            ? [
              {
                title: "Thông tin đăng ký",
                fields: [
                  { label: "Email", value: detailTarget.email },
                  { label: "Ngày gửi", value: formatDateTime(detailTarget.created_at) },
                  { label: "Trạng thái", value: detailTarget.is_seen ? "Đã xem" : "Chưa xem" },
                  {
                    label: "Ngày xem",
                    value: detailTarget.seen_at ? formatDateTime(detailTarget.seen_at) : "Chưa xem",
                  },
                ],
              },
            ]
            : []
        }
        onOpenChange={(open) => !open && setDetailTarget(null)}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa email đăng ký"
        description={
          <>
            Bạn có chắc muốn xóa email <span className="font-semibold">{deleteTarget?.email}</span>?
            Hành động này không thể hoàn tác.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

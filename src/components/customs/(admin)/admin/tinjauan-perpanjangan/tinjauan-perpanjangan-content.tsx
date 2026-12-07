"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ReasonModal } from "../widgets/reason-modal";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface ExtensionReviewItem {
    id: string;
    anggota: string;
    atribut: string;
    bukti: string;
    status: "Menunggu tinjauan" | "Diterima" | "Ditolak";
}

export function TinjauanPerpanjanganContent() {
    const [rows, setRows] = useState<ExtensionReviewItem[]>([]);
    const [rejectTarget, setRejectTarget] = useState<ExtensionReviewItem | null>(null);
    const [page, setPage] = useState(1);

    const loadRequests = useCallback(async () => {
        const result = await api.renewals.findAll<{
            data: Array<{
                id: string;
                status: string;
                Users_user_id?: { full_name?: string } | null;
                MemberAttributes_member_attribute_id?: {
                    Attributes_attribute_id?: { name?: string } | null;
                } | null;
                AttributeRefreshEvidences_refresh_request_id_items?: Array<{
                    file_name?: string | null;
                    url?: string | null;
                }>;
            }>;
        }>();
        setRows(
            result.data.map((item) => ({
                id: item.id,
                anggota: item.Users_user_id?.full_name ?? "Anggota",
                atribut:
                    item.MemberAttributes_member_attribute_id?.Attributes_attribute_id?.name ??
                    "Atribut",
                bukti:
                    item.AttributeRefreshEvidences_refresh_request_id_items?.[0]?.file_name ??
                    item.AttributeRefreshEvidences_refresh_request_id_items?.[0]?.url ??
                    "-",
                status:
                    item.status === "APPROVED"
                        ? "Diterima"
                        : item.status === "REJECTED"
                          ? "Ditolak"
                          : "Menunggu tinjauan",
            })),
        );
    }, []);

    useEffect(() => {
        void Promise.resolve().then(loadRequests).catch(reportAdminApiError);
    }, [loadRequests]);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(rows.length / ITEMS_PER_PAGE));
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const paginatedData = rows.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    const handleApprove = async (id: string) => {
        try {
            const detail = await api.renewals.findOne<{
                review_notes?: string | null;
                previous_expires_at?: string | null;
                MemberAttributes_member_attribute_id?: {
                    expires_at?: string | null;
                    Attributes_attribute_id?: { validity_months?: number | null } | null;
                } | null;
            }>({ pathParams: { id } });
            const expiresAt = new Date(
                detail.previous_expires_at ??
                    detail.MemberAttributes_member_attribute_id?.expires_at ??
                    Date.now(),
            );
            expiresAt.setMonth(
                expiresAt.getMonth() +
                    (detail.MemberAttributes_member_attribute_id?.Attributes_attribute_id
                        ?.validity_months ?? 12),
            );
            await api.renewals.approve({
                pathParams: { id },
                body: {
                    review_notes: detail.review_notes ?? "Disetujui oleh admin.",
                    new_expires_at: expiresAt.toISOString(),
                },
            });
            await loadRequests();
            toast.success("Perpanjangan atribut disetujui.", { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleReject = async (reason: string) => {
        if (!rejectTarget) return;
        try {
            await api.renewals.reject({
                pathParams: { id: rejectTarget.id },
                body: { review_notes: reason },
            });
            await loadRequests();
            setRejectTarget(null);
            toast.success("Pengajuan perpanjangan ditolak.", { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
            return false;
        }
    };

    const columns: DataTableColumn<ExtensionReviewItem>[] = [
        { key: "anggota", label: "Anggota", align: "left" },
        { key: "atribut", label: "Atribut", align: "left" },
        {
            key: "bukti",
            label: "Bukti",
            align: "left",
            render: (row) => (
                <span className="font-mono text-xs text-black underline cursor-pointer hover:text-[#ff4a1c]">
                    {row.bukti}
                </span>
            ),
        },
        {
            key: "status",
            label: "Status",
            align: "left",
            render: (row) => {
                const variant =
                    row.status === "Diterima"
                        ? "green"
                        : row.status === "Ditolak"
                          ? "red"
                          : "amber";
                return <Chip variant={variant}>{row.status}</Chip>;
            },
        },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => {
                const isReviewed = row.status !== "Menunggu tinjauan";

                return (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="green"
                            size="sm"
                            disabled={isReviewed}
                            onPress={() => void handleApprove(row.id)}
                            className="text-white"
                        >
                            Terima
                        </Button>
                        <Button
                            variant="red"
                            size="sm"
                            disabled={isReviewed}
                            onPress={() => setRejectTarget(row)}
                        >
                            Tolak
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <div className="flex flex-col gap-6 max-w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Tinjauan Perpanjangan
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Periksa bukti kontribusi proyek, lalu terima atau tolak perpanjangan.
                </p>
            </div>

            {/* Table */}
            <DataTable<ExtensionReviewItem>
                ariaLabel="Tabel Tinjauan Perpanjangan"
                columns={columns}
                rows={paginatedData}
            />

            {/* Pagination Controls */}
            <div className="flex justify-end items-center gap-2 pt-2">
                <button
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                    className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                        page === 1
                            ? "bg-[#d4d4d8] text-zinc-600 cursor-not-allowed opacity-80"
                            : "bg-white text-black hover:bg-zinc-100"
                    }`}
                >
                    Sebelumnya
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                            page === pageNum
                                ? "bg-[#ff4a1c] text-white shadow-[2px_2px_0_0_#111111]"
                                : "bg-white text-black hover:bg-zinc-100"
                        }`}
                    >
                        {pageNum}
                    </button>
                ))}
                <button
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                        page === totalPages
                            ? "bg-[#d4d4d8] text-zinc-600 cursor-not-allowed opacity-80"
                            : "bg-white text-black hover:bg-zinc-100"
                    }`}
                >
                    Berikutnya
                </button>
            </div>

            <ReasonModal
                isOpen={Boolean(rejectTarget)}
                onOpenChange={(open) => {
                    if (!open) setRejectTarget(null);
                }}
                title="Tolak perpanjangan atribut"
                subtitle="Alasan Anda akan dibaca team sebelum mempertimbangkan pengajuan berikutnya."
                confirmLabel="Kirim penolakan"
                onSubmit={handleReject}
            />
        </div>
    );
}

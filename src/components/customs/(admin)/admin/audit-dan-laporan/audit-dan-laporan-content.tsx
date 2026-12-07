"use client";

import React, { useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { TablePagination } from "../widgets/table-pagination";
import { CalendarIcon, ClockIcon, SearchIcon } from "lucide-react";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface AuditLogItem {
    id: string;
    waktu: string;
    tanggal: string;
    pelaku: string;
    perubahan: string;
}

const COLUMNS: DataTableColumn<AuditLogItem>[] = [
    { key: "waktu", label: "Waktu", align: "left" },
    { key: "tanggal", label: "Tanggal", align: "left" },
    { key: "pelaku", label: "Pelaku", align: "left" },
    { key: "perubahan", label: "Perubahan", align: "left" },
];

const DATA: AuditLogItem[] = [
    {
        id: "1",
        waktu: "10.43",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Koreksi manual hasil Rani Kusuma menjadi Setuju: a",
    },
    {
        id: "2",
        waktu: "10.42",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Mengalihkan permintaan Nadia Putri",
    },
    {
        id: "3",
        waktu: "10.42",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Mengalihkan permintaan Nadia Putri",
    },
    {
        id: "4",
        waktu: "10.29",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Menyetujui rubrik Kepemimpinan",
    },
    {
        id: "5",
        waktu: "10.27",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Menambah atribut UI/UX",
    },
    {
        id: "6",
        waktu: "10.24",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Menghapus atribut asa",
    },
    {
        id: "7",
        waktu: "10.23",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Menambahkan atribut asa",
    },
    {
        id: "8",
        waktu: "10.21",
        tanggal: "03/01/26",
        pelaku: "Admin Aixel",
        perubahan: "Menambahkan atribut asa",
    },
];

export function AuditDanLaporanContent() {
    const [page, setPage] = useState(1);
    const [rows, setRows] = useState<AuditLogItem[]>(DATA);
    const [total, setTotal] = useState(DATA.length);
    const [isServerPaginated, setIsServerPaginated] = useState(false);
    const [exporting, setExporting] = useState(false);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paginatedData = isServerPaginated
        ? rows
        : rows.slice(
              (currentPage - 1) * ITEMS_PER_PAGE,
              currentPage * ITEMS_PER_PAGE
          );

    useEffect(() => {
        let active = true;
        api.adminAudit
            .findAll<{
                total: number;
                data: Array<{
                    id: string;
                    created_at: string;
                    action: string;
                    reason: string | null;
                    Users_actor_id?: { full_name?: string } | null;
                }>;
            }>({ query: { page, limit: ITEMS_PER_PAGE } })
            .then((result) => {
                if (!active) return;
                setTotal(result.total);
                setIsServerPaginated(true);
                setRows(
                    result.data.map((item) => {
                        const date = new Date(item.created_at);
                        return {
                            id: item.id,
                            waktu: date.toLocaleTimeString("id-ID", {
                                hour: "2-digit",
                                minute: "2-digit",
                            }),
                            tanggal: date.toLocaleDateString("id-ID"),
                            pelaku: item.Users_actor_id?.full_name ?? "Admin",
                            perubahan: item.reason ?? item.action,
                        };
                    }),
                );
            })
            .catch(reportAdminApiError);

        return () => {
            active = false;
        };
    }, [page]);

    const handleExport = async () => {
        if (exporting) return;
        setExporting(true);
        try {
            const job = await api.adminAudit.createExport<{ id: string }>({
                body: { export_type: "CSV", filters: { page, limit: ITEMS_PER_PAGE } },
            });
            const status = await api.adminAudit.getExport<{
                status?: string;
                file_key?: string | null;
            }>({ pathParams: { id: job.id } });
            if (status.status === "COMPLETED" && status.file_key) {
                await api.adminAudit.downloadExport({
                    pathParams: { id: job.id },
                });
            }
            toast.success("CSV berhasil diekspor.", { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 max-w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Audit dan Laporan
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Catatan perubahan dan ekspor data.
                </p>
            </div>

            {/* Filter Box */}
            <div className="rounded-2xl border-2 border-black bg-white p-5 shadow-[4px_4px_0_0_#111111]">
                <div className="flex flex-col gap-4">
                    {/* Row 1: Cari, Waktu, Tanggal Range */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Cari */}
                        <div className="flex flex-col gap-1 md:col-span-2">
                            <label className="font-mono text-xs font-bold text-black">
                                Cari
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                                    <SearchIcon/>
                                </span>
                                <input
                                    type="text"
                                    placeholder="Cari..."
                                    className="h-10 w-full rounded-lg border-[1.5px] border-black bg-[#fdfcfa] pl-9 pr-3 font-mono text-xs text-black placeholder:text-zinc-400 outline-none focus:border-[#ff4a1c]"
                                />
                            </div>
                        </div>

                        {/* Waktu */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-xs font-bold text-black">
                                Waktu
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    defaultValue="10.00"
                                    className="h-10 w-full rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-black outline-none focus:border-[#ff4a1c]"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                                    <ClockIcon/>
                                </span>
                            </div>
                        </div>

                        {/* Tanggal */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-xs font-bold text-black">
                                Tanggal
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="relative">
                                    <input
                                        type="text"
                                        defaultValue="10/01/26"
                                        className="h-10 w-full rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-2 font-mono text-xs text-black outline-none focus:border-[#ff4a1c]"
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                                        <CalendarIcon/>
                                    </span>
                                </div>
                                <div className="relative">
                                    <input
                                        type="text"
                                        defaultValue="20/03/26"
                                        className="h-10 w-full rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-2 font-mono text-xs text-black outline-none focus:border-[#ff4a1c]"
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                                        <CalendarIcon/>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Pelaku & Ekspor Button */}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="flex flex-col gap-1 w-full md:w-3/4">
                            <label className="font-mono text-xs font-bold text-black">
                                Pelaku
                            </label>
                            <select className="h-10 w-full rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-black outline-none focus:border-[#ff4a1c]">
                                <option value="semua">Semua Pelaku</option>
                                <option value="admin">Admin Aixel</option>
                            </select>
                        </div>
                        <Button
                            variant="coral"
                            size="md"
                            onPress={handleExport}
                            isDisabled={exporting}
                        >
                            Ekspor CSV
                        </Button>
                    </div>
                </div>
            </div>

            {/* Results Counter */}
            <p className="font-sans text-xs text-zinc-700">
                Menampilkan {paginatedData.length} dari {total} catatan, 10 Jan 2026 sampai 20 Mar 2026, semua pelaku.
            </p>

            {/* Table */}
            <DataTable<AuditLogItem>
                ariaLabel="Tabel Audit dan Laporan"
                columns={COLUMNS}
                rows={paginatedData}
            />

            {/* Pagination Controls */}
            <TablePagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />
        </div>
    );
}

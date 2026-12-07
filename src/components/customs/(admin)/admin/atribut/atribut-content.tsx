"use client";

import React, { useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "../widgets/confirm-modal";
import { TablePagination } from "../widgets/table-pagination";
import { TambahAtributModal } from "./modals/tambah-atribut-modal";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface AtributItem {
    id: string;
    atribut: string;
    kategori: string;
    level: number;
    indikator: string;
}

export function AtributContent() {
    const [rows, setRows] = useState<AtributItem[]>([]);
    const [categoryIds, setCategoryIds] = useState<Record<string, string>>({});
    const [page, setPage] = useState(1);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<AtributItem | null>(null);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(rows.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paginatedData = rows.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    useEffect(() => {
        const controller = new AbortController();
        Promise.all([
            api.attributes.list<Array<{
                id: string;
                name: string;
                AttributeCategories_category_id?: { id: string; name: string } | null;
                category?: { id: string; name: string } | null;
            }>>({ signal: controller.signal }),
            api.attributeCategories.list<Array<{ id: string; name: string }>>({ signal: controller.signal }),
        ])
            .then(async ([attributes, categories]) => {
                const details = await Promise.all(
                    attributes.map((item) =>
                        api.attributes.getById<{
                            id: string;
                            levels: Array<{
                                level_number: number;
                                LevelIndicators_level_id_items?: Array<{ description: string }>;
                                indicators?: Array<{ description: string }>;
                            }>;
                        }>({ pathParams: { id: item.id }, signal: controller.signal }),
                    ),
                );
                if (controller.signal.aborted) return;
                setCategoryIds(
                    Object.fromEntries(categories.map((category) => [category.name, category.id])),
                );
                setRows(
                    details.map((detail, index) => {
                        const attribute = attributes[index];
                        return {
                            id: detail.id,
                            atribut: attribute.name,
                            kategori:
                                attribute.category?.name ??
                                attribute.AttributeCategories_category_id?.name ??
                                "-",
                            level: detail.levels.length,
                            indikator: detail.levels
                                .flatMap((level) =>
                                    (level.indicators ?? level.LevelIndicators_level_id_items ?? [])
                                        .map((indicator) => indicator.description),
                                )
                                .join(" · "),
                        };
                    }),
                );
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) reportAdminApiError(error);
            });
        return () => controller.abort();
    }, []);

    const handleAddAtribut = async ({
        nama,
        kategori,
        level,
    }: {
        nama: string;
        kategori: string;
        level: 1 | 2 | 3;
    }) => {
        try {
            let categoryId = categoryIds[kategori];
            if (!categoryId) {
                const category = await api.adminAttributeCategories.create<{ id: string }>({
                    body: {
                        name: kategori,
                        slug: kategori
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, ""),
                    },
                });
                categoryId = category.id;
                setCategoryIds((previous) => ({ ...previous, [kategori]: categoryId }));
            }
            const created = await api.adminAttributes.create<{ id: string }>({
                body: {
                    code: nama
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .toUpperCase()
                        .replace(/[^A-Z0-9]+/g, "_")
                        .replace(/^_|_$/g, ""),
                    name: nama,
                    category_id: categoryId,
                },
            });
            await Promise.all(
                Array.from({ length: level }, (_, index) =>
                    api.adminLevels.create({
                        pathParams: { id: created.id },
                        body: { level_number: index + 1 },
                    }),
                ),
            );
            setRows((prev) => [
                ...prev,
                {
                    id: created.id,
                    atribut: nama,
                    kategori,
                    level,
                    indikator: "",
                },
            ]);
            toast.success(`Atribut "${nama}" berhasil ditambahkan.`, { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleDeleteAtribut = async () => {
        if (!deleteTarget) return;
        const deletedName = deleteTarget.atribut;
        try {
            await api.adminAttributes.archive({ pathParams: { id: deleteTarget.id } });
            setRows((prev) => prev.filter((item) => item.id !== deleteTarget.id));
            setDeleteTarget(null);
            toast.success(`Atribut "${deletedName}" berhasil dihapus.`, { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const columns: DataTableColumn<AtributItem>[] = [
        { key: "atribut", label: "Atribut", align: "left" },
        { key: "kategori", label: "Kategori", align: "left" },
        { key: "level", label: "Level", align: "left" },
        { key: "indikator", label: "Indikator", align: "left" },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => (
                <Button variant="red" size="sm" onPress={() => setDeleteTarget(row)}>
                    Hapus
                </Button>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-6 w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Kelola Atribut
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Atribut, Kategori, Jumlah Level, dan indikator tiap level.
                </p>
            </div>

            {/* Action Toolbar */}
            <div>
                <Button variant="coral" size="md" onPress={() => setIsAddOpen(true)}>
                    Tambah atribut
                </Button>
            </div>

            {/* Table */}
            <DataTable<AtributItem>
                ariaLabel="Tabel Kelola Atribut"
                columns={columns}
                rows={paginatedData}
            />

            <TablePagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            <TambahAtributModal
                isOpen={isAddOpen}
                onOpenChange={setIsAddOpen}
                onSubmit={handleAddAtribut}
            />

            <ConfirmModal
                isOpen={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
                title="Konfirmasi"
                message={`Hapus atribut ${deleteTarget?.atribut ?? ""}?`}
                confirmLabel="Hapus"
                confirmVariant="red"
                onConfirm={handleDeleteAtribut}
            />
        </div>
    );
}

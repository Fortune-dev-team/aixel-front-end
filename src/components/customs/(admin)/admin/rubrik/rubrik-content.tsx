"use client";

import React, { useEffect, useState } from "react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "../widgets/confirm-modal";
import { TablePagination } from "../widgets/table-pagination";
import { EditRubrikModal } from "./modals/edit-rubrik-modal";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface RubrikItem {
    id: string;
    atribut: string;
    statusMandiri: "Disetujui" | "Draf" | "Belum ada";
    statusWawancara: "Disetujui" | "Draf" | "Belum ada";
    draftText?: string;
    attributeId?: string;
    levelId?: string;
    rubricId?: string;
}

export function RubrikContent() {
    const [rows, setRows] = useState<RubrikItem[]>([]);
    const [page, setPage] = useState(1);
    const [editTarget, setEditTarget] = useState<RubrikItem | null>(null);
    const [approveTarget, setApproveTarget] = useState<RubrikItem | null>(null);

    useEffect(() => {
        let active = true;
        const loadRubrics = async () => {
            const [attributes, rubrics] = await Promise.all([
                api.attributes.list<Array<{ id: string; name: string }>>(),
                api.adminAIGeneration.listRubrics<Array<{
                    id: string;
                    attribute_id: string;
                    level_id: string;
                    rubric_type: string;
                    name: string;
                    status: string;
                }>>(),
            ]);
            const details = await Promise.all(
                attributes.map((attribute) =>
                    api.attributes.getById<{
                        levels: Array<{ id: string; level_number: number }>;
                    }>({ pathParams: { id: attribute.id } }),
                ),
            );
            if (!active) return;
            setRows(
                attributes.map((attribute, index) => {
                    const selfRubric = rubrics.find(
                        (item) =>
                            item.attribute_id === attribute.id &&
                            item.rubric_type === "SELF_ASSESSMENT",
                    );
                    const interviewRubric = rubrics.find(
                        (item) =>
                            item.attribute_id === attribute.id &&
                            item.rubric_type !== "SELF_ASSESSMENT",
                    );
                    return {
                        id: selfRubric?.id ?? attribute.id,
                        rubricId: selfRubric?.id,
                        attributeId: attribute.id,
                        levelId: selfRubric?.level_id ??
                            details[index].levels
                                .slice()
                                .sort((a, b) => a.level_number - b.level_number)[0]?.id,
                        atribut: attribute.name,
                        statusMandiri: selfRubric
                            ? selfRubric.status === "APPROVED"
                                ? "Disetujui"
                                : "Draf"
                            : "Belum ada",
                        statusWawancara: interviewRubric
                            ? interviewRubric.status === "APPROVED"
                                ? "Disetujui"
                                : "Draf"
                            : "Belum ada",
                        draftText: selfRubric?.name,
                    };
                }),
            );
        };
        void loadRubrics().catch(reportAdminApiError);
        return () => {
            active = false;
        };
    }, []);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(rows.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paginatedData = rows.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleSaveDraft = async (draft: string) => {
        if (!editTarget) return;
        if (!editTarget.rubricId) {
            reportAdminApiError(new Error("Rubrik draft tidak ditemukan."));
            return;
        }
        try {
            await api.adminAIGeneration.updateRubric({
                pathParams: { id: editTarget.rubricId },
                body: { name: draft },
            });
            setRows((prev) =>
                prev.map((item) =>
                    item.id === editTarget.id
                        ? { ...item, draftText: draft, statusMandiri: "Draf" }
                        : item,
                ),
            );
            setEditTarget(null);
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleApprove = async () => {
        if (!approveTarget) return;
        if (!approveTarget.rubricId) {
            reportAdminApiError(new Error("Rubrik draft tidak ditemukan."));
            return;
        }
        try {
            await api.adminAIGeneration.approveRubric({
                pathParams: { id: approveTarget.rubricId },
            });
            setRows((prev) =>
                prev.map((item) =>
                    item.id === approveTarget.id
                        ? { ...item, statusMandiri: "Disetujui" }
                        : item,
                ),
            );
            setApproveTarget(null);
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleCreateAiDraft = async (row: RubrikItem) => {
        if (!row.attributeId || !row.levelId) {
            reportAdminApiError(new Error(`Atribut ${row.atribut} belum memiliki level.`));
            return;
        }
        try {
            const run = await api.adminAIGeneration.generateRubric<{
                runId: string;
            }>({
                body: {
                    attributeId: row.attributeId,
                    levelId: row.levelId,
                    name: `Rubrik ${row.atribut}`,
                    query: `Buat draf rubrik penilaian level mandiri untuk atribut ${row.atribut}.`,
                },
            });
            await api.adminAIGeneration.getGenerationRun({
                pathParams: { id: run.runId },
            });
            window.alert("Pembuatan draf rubrik telah dimasukkan ke antrean.");
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const columns: DataTableColumn<RubrikItem>[] = [
        { key: "atribut", label: "Atribut", align: "left" },
        {
            key: "statusMandiri",
            label: "Rubrik Level Mandiri",
            align: "left",
            render: (row) => {
                if (row.statusMandiri === "Disetujui") {
                    return <Chip variant="green">Disetujui</Chip>;
                }
                if (row.statusMandiri === "Draf") {
                    return <Chip variant="amber">Draf</Chip>;
                }
                return <Chip variant="neutral">Belum ada</Chip>;
            },
        },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => {
                if (row.statusMandiri === "Draf") {
                    return (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => setEditTarget(row)}
                            >
                                Edit
                            </Button>
                            <Button
                                variant="green"
                                size="sm"
                                onPress={() => setApproveTarget(row)}
                            >
                                Setujui
                            </Button>
                        </div>
                    );
                }
                if (row.statusMandiri === "Belum ada") {
                    return (
                        <Button
                            variant="coral"
                            size="sm"
                            onPress={() => handleCreateAiDraft(row)}
                        >
                            Buat draf AI
                        </Button>
                    );
                }
                return null;
            },
        },
        {
            key: "statusWawancara",
            label: "Rubrik Wawancara",
            align: "left",
            render: (row) => (
                <div className="flex items-center gap-2">
                    <Chip variant={row.statusWawancara === "Disetujui" ? "green" : "amber"}>
                        {row.statusWawancara}
                    </Chip>
                    <Button variant="white" size="sm">
                        Lihat
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-6 max-w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Kelola Rubrik
                </h1>
                <p className="mt-1 text-sm text-zinc-600 max-w-3xl leading-relaxed">
                    Rubrik Level Mandiri: AI membuat draft, admin mengedit lalu menyetujui. Hanya rubrik yang disetujui boleh di pakai AI. Rubrik wawancara disusun admin
                </p>
            </div>

            {/* Table */}
            <DataTable<RubrikItem>
                ariaLabel="Tabel Kelola Rubrik"
                columns={columns}
                rows={paginatedData}
            />

            <TablePagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            <EditRubrikModal
                atribut={editTarget?.atribut ?? ""}
                initialDraft={editTarget?.draftText ?? ""}
                isOpen={Boolean(editTarget)}
                onOpenChange={(open) => {
                    if (!open) setEditTarget(null);
                }}
                onSave={handleSaveDraft}
            />

            <ConfirmModal
                isOpen={Boolean(approveTarget)}
                onOpenChange={(open) => {
                    if (!open) setApproveTarget(null);
                }}
                title="Konfirmasi"
                message={`Setujui rubrik ${approveTarget?.atribut ?? ""}? Setelah disetujui, AI boleh memakainya untuk menilai.`}
                confirmLabel="Setujui"
                confirmVariant="coral"
                onConfirm={handleApprove}
            />
        </div>
    );
}

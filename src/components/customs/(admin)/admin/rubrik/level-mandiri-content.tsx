"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "../widgets/confirm-modal";
import { TablePagination } from "../widgets/table-pagination";
import { EditRubrikModal } from "./modals/edit-rubrik-modal";
import { GenerateRubrikModal } from "./modals/generate-rubrik-modal";
import { LihatRubrikModal } from "./modals/lihat-rubrik-modal";
import { api } from "@/lib/api-endpoints";
import { loadAdminRubrics } from "@/lib/admin-rubrics";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface LevelMandiriRubrikItem {
    id: string;
    atribut: string;
    status: "Disetujui" | "Draf" | "Belum ada";
    rubrikText: string;
    rubricName: string;
    rubricId?: string;
    attributeId: string;
    levelId?: string;
}

export function LevelMandiriContent() {
    const [rows, setRows] = useState<LevelMandiriRubrikItem[]>([]);
    const [page, setPage] = useState(1);
    const [generateTarget, setGenerateTarget] = useState<LevelMandiriRubrikItem | null>(null);
    const [reviewTarget, setReviewTarget] = useState<LevelMandiriRubrikItem | null>(null);
    const [approveTarget, setApproveTarget] = useState<LevelMandiriRubrikItem | null>(null);
    const [viewTarget, setViewTarget] = useState<LevelMandiriRubrikItem | null>(null);

    const loadRows = useCallback(async () => {
        const [attributes, rubrics] = await Promise.all([
            api.attributes.list<Array<{ id: string; name: string }>>(),
            loadAdminRubrics(),
        ]);
        const details = await Promise.all(
            attributes.map((attribute) =>
                api.attributes.getById<{
                    levels: Array<{ id: string; level_number: number }>;
                }>({ pathParams: { id: attribute.id } }),
            ),
        );
        setRows(
            attributes.map((attribute, index) => {
                const levels = details[index].levels
                    .slice()
                    .sort((left, right) => left.level_number - right.level_number);
                const level = levels[0];
                const rubric = rubrics.find(
                    (item) =>
                        item.attribute_id === attribute.id &&
                        item.rubric_type === "SELF_ASSESSMENT" &&
                        item.status !== "ARCHIVED" &&
                        (!level || item.level_id === level.id),
                );
                const status =
                    rubric?.status === "APPROVED"
                        ? "Disetujui"
                        : rubric?.status === "DRAFT"
                          ? "Draf"
                          : "Belum ada";
                return {
                    id: rubric?.id ?? attribute.id,
                    atribut: attribute.name,
                    status,
                    rubricName: rubric?.name ?? "",
                    rubricId: rubric?.id,
                    attributeId: attribute.id,
                    levelId: rubric?.level_id ?? level?.id,
                    rubrikText:
                        rubric?.criteria
                            .map((criterion) => {
                                const descriptors = criterion.descriptors
                                    .map((descriptor) => `${descriptor.score}. ${descriptor.descriptor}`)
                                    .join("\n");
                                return `${criterion.name}\n${descriptors}`;
                            })
                            .join("\n\n") ?? "",
                };
            }),
        );
    }, []);

    useEffect(() => {
        void Promise.resolve().then(loadRows).catch(reportAdminApiError);
    }, [loadRows]);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(rows.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paginatedData = rows.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleCompleteGenerate = async () => {
        if (!generateTarget) return;
        if (!generateTarget.levelId) {
            reportAdminApiError(new Error(`Atribut ${generateTarget.atribut} belum memiliki level.`));
            setGenerateTarget(null);
            return;
        }
        try {
            const run = await api.adminAIGeneration.generateRubric<{ runId: string }>({
                body: {
                    attributeId: generateTarget.attributeId,
                    levelId: generateTarget.levelId,
                    name: `Rubrik ${generateTarget.atribut}`,
                    rubricType: "SELF_ASSESSMENT",
                    query: `Buat rubrik penilaian mandiri untuk atribut ${generateTarget.atribut}.`,
                },
            });
            await api.adminAIGeneration.getGenerationRun({
                pathParams: { id: run.runId },
            });
            await loadRows();
            toast.success(`Pembuatan draf rubrik ${generateTarget.atribut} dimasukkan ke antrean.`, { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        } finally {
            setGenerateTarget(null);
        }
    };

    const handleSaveDraft = async (draft: string) => {
        if (!reviewTarget) return;
        if (!reviewTarget.rubricId) {
            reportAdminApiError(new Error("Rubrik draft tidak ditemukan."));
            return;
        }
        try {
            await api.adminAIGeneration.updateRubric({
                pathParams: { id: reviewTarget.rubricId },
                body: { name: draft },
            });
            await loadRows();
            setReviewTarget(null);
            toast.success("Nama draf rubrik berhasil disimpan.", { timeout: 4000 });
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
            await loadRows();
            setApproveTarget(null);
            toast.success(`Rubrik ${approveTarget.atribut} disetujui.`, { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const columns: DataTableColumn<LevelMandiriRubrikItem>[] = [
        { key: "atribut", label: "Atribut", align: "left" },
        {
            key: "status",
            label: "Status",
            align: "left",
            render: (row) => {
                if (row.status === "Disetujui") {
                    return <Chip variant="green">Disetujui</Chip>;
                }
                if (row.status === "Draf") {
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
                if (row.status === "Disetujui") {
                    return (
                        <Button
                            variant="white"
                            size="sm"
                            onPress={() => setViewTarget(row)}
                        >
                            Lihat
                        </Button>
                    );
                }
                if (row.status === "Draf") {
                    return (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => setReviewTarget(row)}
                            >
                                Review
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
                return (
                    <Button
                        variant="coral"
                        size="sm"
                        onPress={() => setGenerateTarget(row)}
                    >
                        Buat draf AI
                    </Button>
                );
            },
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <DataTable<LevelMandiriRubrikItem>
                ariaLabel="Tabel Rubrik Level Mandiri"
                columns={columns}
                rows={paginatedData}
            />

            <TablePagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            <GenerateRubrikModal
                atribut={generateTarget?.atribut ?? ""}
                isOpen={Boolean(generateTarget)}
                onOpenChange={(open) => {
                    if (!open) setGenerateTarget(null);
                }}
                onComplete={handleCompleteGenerate}
            />

            <EditRubrikModal
                atribut={reviewTarget?.atribut ?? ""}
                initialDraft={reviewTarget?.rubricName ?? ""}
                isOpen={Boolean(reviewTarget)}
                onOpenChange={(open) => {
                    if (!open) setReviewTarget(null);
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

            <LihatRubrikModal
                title={`Rubrik Level Mandiri · ${viewTarget?.atribut ?? ""}`}
                content={viewTarget?.rubrikText ?? ""}
                isOpen={Boolean(viewTarget)}
                onOpenChange={(open) => {
                    if (!open) setViewTarget(null);
                }}
            />
        </div>
    );
}

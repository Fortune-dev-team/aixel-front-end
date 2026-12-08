"use client";

import React, { useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "../widgets/confirm-modal";
import { TablePagination } from "../widgets/table-pagination";
import { EditRubrikModal } from "./modals/edit-rubrik-modal";
import { GenerateRubrikModal } from "./modals/generate-rubrik-modal";
import { LihatRubrikModal } from "./modals/lihat-rubrik-modal";

interface LevelMandiriRubrikItem {
    id: string;
    atribut: string;
    status: "Disetujui" | "Draf" | "Belum ada";
    rubrikText: string;
}

const INITIAL_DATA: LevelMandiriRubrikItem[] = [
    {
        id: "1",
        atribut: "Komunikasi",
        status: "Disetujui",
        rubrikText:
            "Skor 1-4 berdasarkan kejelasan penyampaian pesan, struktur argumen, empati terhadap audiens, dan tindak lanjut konkret.",
    },
    {
        id: "2",
        atribut: "Problem Solving",
        status: "Disetujui",
        rubrikText:
            "Skor 1-4 berdasarkan ketepatan identifikasi akar masalah, analisis alternatif solusi, dan rencana mitigasi risiko.",
    },
    {
        id: "3",
        atribut: "Kepemimpinan",
        status: "Draf",
        rubrikText:
            "Menilai kemampuan delegasi, pengambilan keputusan di bawah tekanan, dan mediasi konflik tim.",
    },
    {
        id: "4",
        atribut: "UI/UX",
        status: "Belum ada",
        rubrikText: "",
    },
];

export function LevelMandiriContent() {
    const [rows, setRows] = useState<LevelMandiriRubrikItem[]>(INITIAL_DATA);
    const [page, setPage] = useState(1);
    const [generateTarget, setGenerateTarget] = useState<LevelMandiriRubrikItem | null>(null);
    const [reviewTarget, setReviewTarget] = useState<LevelMandiriRubrikItem | null>(null);
    const [approveTarget, setApproveTarget] = useState<LevelMandiriRubrikItem | null>(null);
    const [viewTarget, setViewTarget] = useState<LevelMandiriRubrikItem | null>(null);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(rows.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paginatedData = rows.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleCompleteGenerate = () => {
        if (!generateTarget) return;
        const targetId = generateTarget.id;
        const targetAtribut = generateTarget.atribut;
        setRows((prev) =>
            prev.map((item) =>
                item.id === targetId
                    ? {
                          ...item,
                          status: "Draf",
                          rubrikText: `Draf rubrik AI untuk atribut ${targetAtribut}: menilai pemahaman konseptual, studi kasus, dan ketepatan solusi.`,
                      }
                    : item
            )
        );
        setGenerateTarget(null);
        toast.success(`Draf rubrik ${targetAtribut} berhasil dibuat.`, { timeout: 4000 });
    };

    const handleSaveDraft = (draft: string) => {
        if (!reviewTarget) return;
        setRows((prev) =>
            prev.map((item) =>
                item.id === reviewTarget.id
                    ? { ...item, rubrikText: draft, status: "Draf" }
                    : item
            )
        );
        setReviewTarget(null);
        toast.success("Draf rubrik berhasil disimpan.", { timeout: 4000 });
    };

    const handleApprove = () => {
        if (!approveTarget) return;
        const targetAtribut = approveTarget.atribut;
        setRows((prev) =>
            prev.map((item) =>
                item.id === approveTarget.id
                    ? { ...item, status: "Disetujui" }
                    : item
            )
        );
        setApproveTarget(null);
        toast.success(`Rubrik ${targetAtribut} disetujui.`, { timeout: 4000 });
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
                                className="text-white"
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
                initialDraft={reviewTarget?.rubrikText ?? ""}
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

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
import { LihatRubrikModal, type RubrikPenilaianRow } from "./modals/lihat-rubrik-modal";
import { RUBRIK_KRITERIA_BY_ATRIBUT } from "./rubrik-data";

interface LevelMandiriRubrikItem {
    id: string;
    atribut: string;
    status: "Disetujui" | "Draf" | "Belum ada";
    hasilPenilaian: RubrikPenilaianRow[];
}

const INITIAL_DATA: LevelMandiriRubrikItem[] = [
    {
        id: "1",
        atribut: "Problem Solving",
        status: "Draf",
        hasilPenilaian: RUBRIK_KRITERIA_BY_ATRIBUT["Problem Solving"],
    },
    {
        id: "2",
        atribut: "Communication",
        status: "Disetujui",
        hasilPenilaian: RUBRIK_KRITERIA_BY_ATRIBUT.Communication,
    },
    {
        id: "3",
        atribut: "Time Management",
        status: "Belum ada",
        hasilPenilaian: [],
    },
    {
        id: "4",
        atribut: "Teamwork",
        status: "Belum ada",
        hasilPenilaian: [],
    },
    {
        id: "5",
        atribut: "Critical Thinking",
        status: "Belum ada",
        hasilPenilaian: [],
    },
    {
        id: "6",
        atribut: "Creative Thinking",
        status: "Belum ada",
        hasilPenilaian: [],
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
        const kriteriaRows = RUBRIK_KRITERIA_BY_ATRIBUT[targetAtribut] ?? [];
        setRows((prev) =>
            prev.map((item) =>
                item.id === targetId
                    ? {
                          ...item,
                          status: "Draf",
                          hasilPenilaian: kriteriaRows,
                      }
                    : item
            )
        );
        setGenerateTarget(null);
        toast.success(`Draf rubrik ${targetAtribut} berhasil dibuat.`, { timeout: 4000 });
    };

    const approveRubrikById = (id: string, atribut: string) => {
        setRows((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, status: "Disetujui" } : item
            )
        );
        toast.success(`Rubrik ${atribut} disetujui.`, { timeout: 4000 });
    };

    const handleApproveFromModal = () => {
        if (!approveTarget) return;
        approveRubrikById(approveTarget.id, approveTarget.atribut);
        setApproveTarget(null);
    };

    const handleSaveFromReview = (updatedRows: RubrikPenilaianRow[]) => {
        if (!reviewTarget) return;
        setRows((prev) =>
            prev.map((item) =>
                item.id === reviewTarget.id
                    ? { ...item, hasilPenilaian: updatedRows, status: "Draf" }
                    : item
            )
        );
        setReviewTarget(null);
        toast.success("Draf rubrik berhasil disimpan.", { timeout: 4000 });
    };

    const handleApproveFromReview = (updatedRows: RubrikPenilaianRow[]) => {
        if (!reviewTarget) return;
        const targetAtribut = reviewTarget.atribut;
        setRows((prev) =>
            prev.map((item) =>
                item.id === reviewTarget.id
                    ? { ...item, hasilPenilaian: updatedRows, status: "Disetujui" }
                    : item
            )
        );
        setReviewTarget(null);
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
                hasilPenilaian={reviewTarget?.hasilPenilaian}
                isOpen={Boolean(reviewTarget)}
                onOpenChange={(open) => {
                    if (!open) setReviewTarget(null);
                }}
                onSave={handleSaveFromReview}
                onApprove={handleApproveFromReview}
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
                onConfirm={handleApproveFromModal}
            />

            <LihatRubrikModal
                title={`Rubrik Level Mandiri · ${viewTarget?.atribut ?? ""}`}
                hasilPenilaian={viewTarget?.hasilPenilaian}
                isOpen={Boolean(viewTarget)}
                onOpenChange={(open) => {
                    if (!open) setViewTarget(null);
                }}
            />
        </div>
    );
}

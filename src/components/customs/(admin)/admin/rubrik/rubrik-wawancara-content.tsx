"use client";

import React, { useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { loadAdminRubrics } from "@/lib/admin-rubrics";
import { api } from "@/lib/api-endpoints";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface RubrikWawancaraRow {
    id: string;
    rubricId: string;
    aspek: string;
    criterionName: string;
    description: string;
    weight: number;
    status: string;
    benchmark: string;
    milestoneDasar: string;
    milestoneLanjutan: string;
    capstone: string;
}

type EditableField =
    | "benchmark"
    | "milestoneDasar"
    | "milestoneLanjutan"
    | "capstone";

export function RubrikWawancaraContent() {
    const [savedRows, setSavedRows] = useState<RubrikWawancaraRow[]>([]);
    const [draftRows, setDraftRows] = useState<RubrikWawancaraRow[]>([]);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        let active = true;
        void loadAdminRubrics()
            .then((rubrics) => {
                if (!active) return;
                const rows = rubrics
                    .filter((rubric) => rubric.rubric_type !== "SELF_ASSESSMENT")
                    .flatMap((rubric) =>
                        rubric.criteria.map((criterion) => {
                            const descriptor = (score: number) =>
                                criterion.descriptors.find((item) => item.score === score)
                                    ?.descriptor ?? "";
                            return {
                                id: `${rubric.id}:${criterion.id}`,
                                rubricId: rubric.id,
                                aspek: `${rubric.name} · ${criterion.name}`,
                                criterionName: criterion.name,
                                description: criterion.description ?? "",
                                weight: Number(criterion.weight),
                                status: rubric.status,
                                benchmark: descriptor(1),
                                milestoneDasar: descriptor(2),
                                milestoneLanjutan: descriptor(3),
                                capstone: descriptor(4),
                            };
                        }),
                    );
                setSavedRows(rows);
                setDraftRows(rows);
            })
            .catch(reportAdminApiError);
        return () => {
            active = false;
        };
    }, []);

    const handleCellChange = (id: string, field: EditableField, value: string) => {
        setDraftRows((prev) =>
            prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
        );
    };

    const handleSave = async () => {
        try {
            const rubricIds = [...new Set(draftRows.map((row) => row.rubricId))];
            for (const rubricId of rubricIds) {
                const rubricRows = draftRows.filter((row) => row.rubricId === rubricId);
                if (rubricRows.some((row) => row.status !== "DRAFT")) {
                    throw new Error("Hanya rubrik draft yang dapat diedit.");
                }
                await api.adminAIGeneration.updateRubric({
                    pathParams: { id: rubricId },
                    body: {
                        criteria: rubricRows.map((row) => ({
                            name: row.criterionName,
                            description: row.description,
                            weight: row.weight,
                            descriptors: [
                                { score: 1, label: "Benchmark", descriptor: row.benchmark },
                                { score: 2, label: "Milestone dasar", descriptor: row.milestoneDasar },
                                { score: 3, label: "Milestone lanjutan", descriptor: row.milestoneLanjutan },
                                { score: 4, label: "Capstone", descriptor: row.capstone },
                            ],
                        })),
                    },
                });
            }
            setSavedRows(draftRows);
            setIsEditing(false);
            toast.success("Rubrik wawancara berhasil disimpan.", { timeout: 4000 });
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleCancel = () => {
        setDraftRows(savedRows);
        setIsEditing(false);
    };

    const renderEditableCell = (
        row: RubrikWawancaraRow,
        field: EditableField
    ) => {
        if (!isEditing) {
            return (
                <span className="block whitespace-normal text-xs leading-relaxed text-[#171717]">
                    {row[field]}
                </span>
            );
        }

        return (
            <Textarea
                rows={2}
                resize="vertical"
                value={row[field]}
                onChange={(e) => handleCellChange(row.id, field, e.target.value)}
                aria-label={`${row.aspek} - ${field}`}
                className="min-h-[64px] min-w-[160px] rounded-lg border-[1.5px] bg-[#FDFCFA] px-2.5 py-1.5 text-xs"
            />
        );
    };

    const columns: DataTableColumn<RubrikWawancaraRow>[] = [
        {
            key: "aspek",
            label: "Aspek",
            align: "left",
            render: (row) => (
                <span className="font-medium text-[#0A0A0A] whitespace-normal">
                    {row.aspek}
                </span>
            ),
        },
        {
            key: "benchmark",
            label: "1 · Benchmark",
            align: "left",
            render: (row) => renderEditableCell(row, "benchmark"),
        },
        {
            key: "milestoneDasar",
            label: "2 · Milestone dasar",
            align: "left",
            render: (row) => renderEditableCell(row, "milestoneDasar"),
        },
        {
            key: "milestoneLanjutan",
            label: "3 · Milestone lanjutan",
            align: "left",
            render: (row) => renderEditableCell(row, "milestoneLanjutan"),
        },
        {
            key: "capstone",
            label: "4 · Capstone",
            align: "left",
            render: (row) => renderEditableCell(row, "capstone"),
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <DataTable<RubrikWawancaraRow>
                ariaLabel="Tabel Rubrik Wawancara"
                columns={columns}
                rows={isEditing ? draftRows : savedRows}
            />

            <div className="flex flex-row items-center justify-end gap-2.5">
                {isEditing ? (
                    <>
                        <Button variant="coral" size="md" onPress={handleSave}>
                            Simpan
                        </Button>
                        <Button variant="white" size="md" onPress={handleCancel}>
                            Batal
                        </Button>
                    </>
                ) : (
                    <Button
                        variant="coral"
                        size="md"
                        disabled={
                            savedRows.length === 0 ||
                            savedRows.some((row) => row.status !== "DRAFT")
                        }
                        onPress={() => setIsEditing(true)}
                    >
                        Edit
                    </Button>
                )}
            </div>
        </div>
    );
}

"use client";

import React, { useState } from "react";
import { toast } from "@heroui/react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface RubrikWawancaraRow {
    id: string;
    aspek: string;
    benchmark: string;
    milestoneDasar: string;
    milestoneLanjutan: string;
    capstone: string;
}

const INITIAL_DATA: RubrikWawancaraRow[] = [
    {
        id: "1",
        aspek: "Pemahaman konsep",
        benchmark: "Menyebut konsep tanpa contoh",
        milestoneDasar: "Menjelaskan konsep dengan contoh sederhana",
        milestoneLanjutan: "Menjelaskan dengan contoh yang relevan",
        capstone: "Mengaitkan konsep lintas situasi",
    },
    {
        id: "2",
        aspek: "Ketepatan penerapan",
        benchmark: "Langkah tidak sesuai kasus",
        milestoneDasar: "Langkah sesuai sebagian",
        milestoneLanjutan: "Langkah sesuai dan berurutan",
        capstone: "Langkah disesuaikan dengan konteks",
    },
    {
        id: "3",
        aspek: "Kejelasan alasan",
        benchmark: "Tidak memberi alasan",
        milestoneDasar: "Memberi alasan umum",
        milestoneLanjutan: "Alasan mengacu fakta kasus",
        capstone: "Alasan dan perbandingan alternatif",
    },
    {
        id: "4",
        aspek: "Refleksi dan tindak lanjut",
        benchmark: "Tidak menyebut tindak lanjut",
        milestoneDasar: "Tindak lanjut umum",
        milestoneLanjutan: "Tindak lanjut terukur",
        capstone: "Tindak lanjut dan pelajaran untuk kasus lain",
    },
];

type EditableField =
    | "benchmark"
    | "milestoneDasar"
    | "milestoneLanjutan"
    | "capstone";

export function RubrikWawancaraContent() {
    const [savedRows, setSavedRows] = useState<RubrikWawancaraRow[]>(INITIAL_DATA);
    const [draftRows, setDraftRows] = useState<RubrikWawancaraRow[]>(INITIAL_DATA);
    const [isEditing, setIsEditing] = useState(false);

    const handleCellChange = (id: string, field: EditableField, value: string) => {
        setDraftRows((prev) =>
            prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
        );
    };

    const handleSave = () => {
        setSavedRows(draftRows);
        setIsEditing(false);
        toast.success("Rubrik wawancara berhasil disimpan.", { timeout: 4000 });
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
                        onPress={() => setIsEditing(true)}
                    >
                        Edit
                    </Button>
                )}
            </div>
        </div>
    );
}

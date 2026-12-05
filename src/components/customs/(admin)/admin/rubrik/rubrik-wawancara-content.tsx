"use client";

import React, { useState } from "react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { TablePagination } from "../widgets/table-pagination";
import { LihatRubrikModal } from "./modals/lihat-rubrik-modal";

interface RubrikWawancaraItem {
    id: string;
    atribut: string;
    status: "Disetujui";
    rubrikText: string;
}

const DATA: RubrikWawancaraItem[] = [
    {
        id: "1",
        atribut: "Komunikasi",
        status: "Disetujui",
        rubrikText:
            "Kriteria wawancara Level 3 Komunikasi:\n1. Kejelasan artikulasi dan struktur jawaban.\n2. Kemampuan mendengarkan aktif.\n3. Contoh nyata penanganan miskomunikasi di tim.",
    },
    {
        id: "2",
        atribut: "Problem Solving",
        status: "Disetujui",
        rubrikText:
            "Kriteria wawancara Level 3 Problem Solving:\n1. Pendekatan sistematis dalam memetakan masalah.\n2. Pertimbangan trade-off solusi.\n3. Evaluasi hasil pasca implementasi.",
    },
    {
        id: "3",
        atribut: "Kepemimpinan",
        status: "Disetujui",
        rubrikText:
            "Kriteria wawancara Level 3 Kepemimpinan:\n1. Pengalaman mengarahkan tim lintas fungsi.\n2. Penyelesaian konflik secara objektif.\n3. Pengembangan anggota tim.",
    },
    {
        id: "4",
        atribut: "UI/UX",
        status: "Disetujui",
        rubrikText:
            "Kriteria wawancara Level 3 UI/UX:\n1. Pemahaman kebutuhan pengguna dan riset.\n2. Alasan keputusan desain dan hierarki informasi.\n3. Kolaborasi dengan engineer.",
    },
];

export function RubrikWawancaraContent() {
    const [page, setPage] = useState(1);
    const [viewTarget, setViewTarget] = useState<RubrikWawancaraItem | null>(null);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(DATA.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paginatedData = DATA.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const columns: DataTableColumn<RubrikWawancaraItem>[] = [
        { key: "atribut", label: "Atribut", align: "left" },
        {
            key: "status",
            label: "Status",
            align: "left",
            render: (row) => <Chip variant="green">{row.status}</Chip>,
        },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => (
                <Button
                    variant="white"
                    size="sm"
                    onPress={() => setViewTarget(row)}
                >
                    Lihat
                </Button>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <DataTable<RubrikWawancaraItem>
                ariaLabel="Tabel Rubrik Wawancara"
                columns={columns}
                rows={paginatedData}
            />

            <TablePagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            <LihatRubrikModal
                title={`Rubrik Wawancara · ${viewTarget?.atribut ?? ""}`}
                content={viewTarget?.rubrikText ?? ""}
                isOpen={Boolean(viewTarget)}
                onOpenChange={(open) => {
                    if (!open) setViewTarget(null);
                }}
            />
        </div>
    );
}

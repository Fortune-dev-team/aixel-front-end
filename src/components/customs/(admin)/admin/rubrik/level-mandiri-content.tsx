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

interface LevelMandiriRubrikItem {
    id: string;
    atribut: string;
    status: "Disetujui" | "Draf" | "Belum ada";
    rubrikText: string;
    hasilPenilaian: RubrikPenilaianRow[];
}

function buildDefaultHasilPenilaian(atribut: string): RubrikPenilaianRow[] {
    return [
        {
            id: `${atribut}-pemahaman-konsep`,
            kriteria: "Pemahaman konsep",
            skor: "4/4",
            tingkat: "Capstone",
            deskripsi: `Mengaitkan konsep ${atribut} lintas situasi`,
        },
        {
            id: `${atribut}-ketepatan-penerapan`,
            kriteria: "Ketepatan penerapan",
            skor: "4/4",
            tingkat: "Capstone",
            deskripsi: "Langkah disesuaikan dengan konteks",
        },
        {
            id: `${atribut}-kejelasan-alasan`,
            kriteria: "Kejelasan alasan",
            skor: "4/4",
            tingkat: "Capstone",
            deskripsi: "Alasan dan pertimbangan alternatif",
        },
        {
            id: `${atribut}-refleksi-tindak-lanjut`,
            kriteria: "Refleksi dan tindak lanjut",
            skor: "4/4",
            tingkat: "Capstone",
            deskripsi: "Tindak lanjut & pelajaran untuk kasus lain",
        },
    ];
}

const INITIAL_DATA: LevelMandiriRubrikItem[] = [
    {
        id: "1",
        atribut: "Komunikasi",
        status: "Disetujui",
        rubrikText:
            "Skor 1-4 berdasarkan kejelasan penyampaian pesan, struktur argumen, empati terhadap audiens, dan tindak lanjut konkret.",
        hasilPenilaian: [
            {
                id: "kom-1",
                kriteria: "Kejelasan pesan",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Menyampaikan pesan inti secara runtut dan mudah dipahami audiens",
            },
            {
                id: "kom-2",
                kriteria: "Struktur argumen",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Alasan logis didukung data dan konteks situasi tim",
            },
            {
                id: "kom-3",
                kriteria: "Empati audiens",
                skor: "3/4",
                tingkat: "Benchmark",
                deskripsi: "Menyesuaikan nada dan pendekatan dengan kondisi lawan bicara",
            },
            {
                id: "kom-4",
                kriteria: "Tindak lanjut konkret",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Menutup diskusi dengan langkah aksi dan PIC yang jelas",
            },
        ],
    },
    {
        id: "2",
        atribut: "Problem Solving",
        status: "Disetujui",
        rubrikText:
            "Skor 1-4 berdasarkan ketepatan identifikasi akar masalah, analisis alternatif solusi, dan rencana mitigasi risiko.",
        hasilPenilaian: [
            {
                id: "ps-1",
                kriteria: "Identifikasi akar masalah",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Membedakan gejala dan akar masalah utama secara akurat",
            },
            {
                id: "ps-2",
                kriteria: "Analisis alternatif",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Membandingkan beberapa opsi solusi beserta trade-off-nya",
            },
            {
                id: "ps-3",
                kriteria: "Mitigasi risiko",
                skor: "3/4",
                tingkat: "Benchmark",
                deskripsi: "Mengantisipasi dampak lanjutan dan menyiapkan rencana cadangan",
            },
            {
                id: "ps-4",
                kriteria: "Rencana eksekusi",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Menyusun langkah implementasi yang terukur dan realistis",
            },
        ],
    },
    {
        id: "3",
        atribut: "Kepemimpinan",
        status: "Draf",
        rubrikText:
            "Menilai kemampuan delegasi, pengambilan keputusan di bawah tekanan, dan mediasi konflik tim.",
        hasilPenilaian: [
            {
                id: "kep-1",
                kriteria: "Delegasi tugas",
                skor: "3/4",
                tingkat: "Benchmark",
                deskripsi: "Membagi tanggung jawab sesuai kapasitas dan keahlian anggota",
            },
            {
                id: "kep-2",
                kriteria: "Pengambilan keputusan",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Mengambil keputusan tegas di bawah tekanan dengan dasar jelas",
            },
            {
                id: "kep-3",
                kriteria: "Mediasi konflik tim",
                skor: "3/4",
                tingkat: "Benchmark",
                deskripsi: "Memfasilitasi titik temu antar pihak tanpa memihak",
            },
            {
                id: "kep-4",
                kriteria: "Evaluasi dampak",
                skor: "4/4",
                tingkat: "Capstone",
                deskripsi: "Meninjau hasil keputusan dan memberi umpan balik ke tim",
            },
        ],
    },
    {
        id: "4",
        atribut: "UI/UX",
        status: "Belum ada",
        rubrikText: "",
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
        setRows((prev) =>
            prev.map((item) =>
                item.id === targetId
                    ? {
                          ...item,
                          status: "Draf",
                          rubrikText: `Draf rubrik AI untuk atribut ${targetAtribut}: menilai pemahaman konseptual, studi kasus, dan ketepatan solusi.`,
                          hasilPenilaian: buildDefaultHasilPenilaian(targetAtribut),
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
                hasilPenilaian={reviewTarget?.hasilPenilaian}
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
                hasilPenilaian={viewTarget?.hasilPenilaian}
                isOpen={Boolean(viewTarget)}
                onOpenChange={(open) => {
                    if (!open) setViewTarget(null);
                }}
            />
        </div>
    );
}

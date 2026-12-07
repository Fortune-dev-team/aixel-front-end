"use client";

import React, { useCallback, useEffect, useState } from "react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progressbar";
import { TablePagination } from "../widgets/table-pagination";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface UncertainCaseItem {
    id: string;
    anggota: string;
    atribut: string;
    skor: string;
    catatanAi: string;
}

interface ConsistencyItem {
    id: string;
    jawaban: string;
    skorTigaKali: string;
    status: "Aktif" | "Belum lulus";
    note?: string;
}

const UNCERTAIN_COLUMNS = (
    onResolve: (row: UncertainCaseItem) => void,
): DataTableColumn<UncertainCaseItem>[] => [
    { key: "anggota", label: "Anggota", align: "left" },
    { key: "atribut", label: "Atribut", align: "left" },
    { key: "skor", label: "Skor", align: "left" },
    { key: "catatanAi", label: "Catatan AI", align: "left" },
    {
        key: "id",
        label: "Aksi",
        align: "left",
        render: (row) => (
            <Button variant="white" size="sm" onPress={() => onResolve(row)}>
                Koreksi manual
            </Button>
        ),
    },
];

const UNCERTAIN_DATA: UncertainCaseItem[] = [
    {
        id: "1",
        anggota: "Runi Kusuma",
        atribut: "Komonikasi",
        skor: "2/4 (batas)",
        catatanAi: "Tetap di batas lulus",
    },
    {
        id: "2",
        anggota: "Fajar Nugroho",
        atribut: "Problem Solving",
        skor: "2/4 (batas)",
        catatanAi: "Jawaban meragukan",
    },
];

const CONSISTENCY_COLUMNS: DataTableColumn<ConsistencyItem>[] = [
    { key: "jawaban", label: "Jawaban", align: "left" },
    { key: "skorTigaKali", label: "Skor tiga kali penilaian", align: "left" },
    {
        key: "status",
        label: "Status",
        align: "left",
        render: (row) => (
            <div className="flex items-center gap-2">
                <Chip variant={row.status === "Aktif" ? "green" : "red"}>
                    {row.status}
                </Chip>
                {row.note && (
                    <span className="font-mono text-xs text-black">
                        {row.note}
                    </span>
                )}
            </div>
        ),
    },
];

const CONSISTENCY_DATA: ConsistencyItem[] = [
    {
        id: "1",
        jawaban: "Jawaban A",
        skorTigaKali: "3, 3, 3",
        status: "Aktif",
    },
    {
        id: "2",
        jawaban: "Jawaban B",
        skorTigaKali: "2, 4, 3",
        status: "Belum lulus",
        note: "rubrik perlu diperbaiki",
    },
];

export function PemantauanPenilaianContent() {
    const [uncertainPage, setUncertainPage] = useState(1);
    const [consistencyPage, setConsistencyPage] = useState(1);
    const [uncertainRows, setUncertainRows] = useState(UNCERTAIN_DATA);
    const [consistencyRows, setConsistencyRows] = useState(CONSISTENCY_DATA);
    const [scoreRows, setScoreRows] = useState([
        { label: "Komunikasi", score: 92, note: "Mungkin terlalu longgar" },
        { label: "Problem Solving", score: 60, note: "Wajar" },
        { label: "Kepemimpinan", score: 8, note: "Mungkin terlalu ketat atau bahan kurang" },
    ]);

    const loadMonitoringData = useCallback(async () => {
        const [distribution, uncertain, checks, generationRuns, gradingRuns] =
            await Promise.all([
                api.aiAssessment.scoreDistribution<Array<{
                    rubric_id: string;
                    average_score: number | string | null;
                    grading_count: number;
                }>>(),
                api.aiAssessment.uncertainCases<Array<{
                    answer_id: string;
                    attempt_id: string;
                    total_score: number;
                    reasoning: string | null;
                    rubric_id: string;
                }>>(),
                api.aiAssessment.consistencyChecks<Array<{
                    id: string;
                    attempt_answer_id: string;
                    scores: number[] | null;
                    is_consistent: boolean;
                }>>(),
                api.aiAssessment.generationRuns<Array<{ id: string }>>(),
                api.aiAssessment.gradingRuns<Array<{ id: string }>>(),
            ]);

        setScoreRows(
            distribution.slice(0, 3).map((item) => ({
                label: item.rubric_id,
        score: Math.max(0, Math.min(4, Number(item.average_score ?? 0))),
                note: `${item.grading_count} penilaian`,
            })),
        );
        setUncertainRows(
            uncertain.map((item) => ({
                id: item.answer_id,
                anggota: item.attempt_id,
                atribut: item.rubric_id,
                skor: `${item.total_score}/4`,
                catatanAi: item.reasoning ?? "-",
            })),
        );
        setConsistencyRows(
            checks.map((item) => ({
                id: item.id,
                jawaban: item.attempt_answer_id,
                skorTigaKali: (item.scores ?? []).join(", "),
                status: item.is_consistent ? "Aktif" : "Belum lulus",
                note: item.is_consistent ? undefined : "rubrik perlu diperbaiki",
            })),
        );
        void generationRuns;
        void gradingRuns;
    }, []);

    useEffect(() => {
        void Promise.resolve().then(loadMonitoringData).catch(reportAdminApiError);
    }, [loadMonitoringData]);

    const handleResolve = async (row: UncertainCaseItem) => {
        const scoreText = window.prompt("Masukkan skor hasil koreksi (0-4).");
        if (scoreText === null) return;
        const score = Number(scoreText);
        const reason = window.prompt("Masukkan alasan koreksi (minimal 10 karakter).");
        if (!Number.isFinite(score) || !reason) {
            reportAdminApiError(new Error("Skor dan alasan koreksi wajib diisi."));
            return;
        }
        try {
            await api.aiAssessment.resolveUncertainCase({
                pathParams: { answerId: row.id },
                body: { score, reason },
            });
            await loadMonitoringData();
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const uncertainColumns = UNCERTAIN_COLUMNS((row) => void handleResolve(row));

    const ITEMS_PER_PAGE = 5;
    const uncertainTotalPages = Math.max(1, Math.ceil(uncertainRows.length / ITEMS_PER_PAGE));
    const currentUncertainPage = Math.min(uncertainPage, uncertainTotalPages);
    const paginatedUncertainData = uncertainRows.slice(
        (currentUncertainPage - 1) * ITEMS_PER_PAGE,
        currentUncertainPage * ITEMS_PER_PAGE
    );

    const consistencyTotalPages = Math.max(1, Math.ceil(consistencyRows.length / ITEMS_PER_PAGE));
    const currentConsistencyPage = Math.min(consistencyPage, consistencyTotalPages);
    const paginatedConsistencyData = consistencyRows.slice(
        (currentConsistencyPage - 1) * ITEMS_PER_PAGE,
        currentConsistencyPage * ITEMS_PER_PAGE
    );

    return (
        <div className="flex flex-col gap-8 max-w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Pemantauan Penilaian Otomatis
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Mengawasi apakah penilaian Ai wajar.
                </p>
            </div>

            {/* Card: Sebaran Skor */}
            <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#111111]">
                <h2 className="font-mono text-xl font-bold text-black mb-6">
                    Sebaran Skor
                </h2>
                <div className="flex flex-col gap-6">
                    {/* Item 1 */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-mono text-xs font-semibold text-black">
                                {scoreRows[0]?.label ?? "Komunikasi"} · rata-rata {scoreRows[0]?.score ?? 0}/4
                            </span>
                            <Chip variant="neutral" className="text-xs">
                                {scoreRows[0]?.note ?? "Mungkin terlalu longgar"}
                            </Chip>
                        </div>
                        <ProgressBar value={(scoreRows[0]?.score ?? 0) * 25} size="md" />
                    </div>

                    {/* Item 2 */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-mono text-xs font-semibold text-black">
                                {scoreRows[1]?.label ?? "Problem Solving"} · rata-rata {scoreRows[1]?.score ?? 0}/4
                            </span>
                            <Chip variant="neutral" className="text-xs">
                                {scoreRows[1]?.note ?? "Wajar"}
                            </Chip>
                        </div>
                        <ProgressBar value={(scoreRows[1]?.score ?? 0) * 25} size="md" />
                    </div>

                    {/* Item 3 */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-mono text-xs font-semibold text-black">
                                {scoreRows[2]?.label ?? "Kepemimpinan"} · rata-rata {scoreRows[2]?.score ?? 0}/4
                            </span>
                            <Chip variant="neutral" className="text-xs">
                                {scoreRows[2]?.note ?? "Mungkin terlalu ketat atau bahan kurang"}
                            </Chip>
                        </div>
                        <ProgressBar value={(scoreRows[2]?.score ?? 0) * 25} size="md" />
                    </div>
                </div>
            </div>

            {/* Section: Kasus tidak pasti */}
            <div className="flex flex-col gap-3">
                <h2 className="font-mono text-base font-bold text-black">
                    Kasus tidak pasti
                </h2>
                <DataTable<UncertainCaseItem>
                    ariaLabel="Tabel Kasus Tidak Pasti"
                    columns={uncertainColumns}
                    rows={paginatedUncertainData}
                />
                <TablePagination
                    page={currentUncertainPage}
                    totalPages={uncertainTotalPages}
                    onPageChange={setUncertainPage}
                />
            </div>

            {/* Section: Konsistensi */}
            <div className="flex flex-col gap-3">
                <h2 className="font-mono text-base font-bold text-black">
                    Konsistensi
                </h2>
                <DataTable<ConsistencyItem>
                    ariaLabel="Tabel Konsistensi"
                    columns={CONSISTENCY_COLUMNS}
                    rows={paginatedConsistencyData}
                />
                <TablePagination
                    page={currentConsistencyPage}
                    totalPages={consistencyTotalPages}
                    onPageChange={setConsistencyPage}
                />
            </div>
        </div>
    );
}

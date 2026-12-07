"use client";

import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { TablePagination } from "../widgets/table-pagination";
import { api } from "@/lib/api";
import { asArray, asRecord, numberValue, text, unwrapData } from "@/lib/role-data";

interface SebaranAtributRow {
    id: string;
    atribut: string;
    mentorAktif: number;
    bahanL1: number;
    bahanL2: string | number;
    segeraHabis: number;
}

interface ProgresAnggotaRow {
    id: string;
    anggota: string;
    goal: string;
    posisi: string;
}

const SEBARAN_ATRIBUT_COLUMNS: DataTableColumn<SebaranAtributRow>[] = [
    { key: "atribut", label: "Atribut", align: "left" },
    { key: "mentorAktif", label: "Mentor aktif", align: "left" },
    { key: "bahanL1", label: "Bahan L1", align: "left" },
    {
        key: "bahanL2",
        label: "Bahan L2",
        align: "left",
        render: (row) =>
            row.bahanL2 === "Belum ada" ? (
                <Chip variant="neutral">Belum ada</Chip>
            ) : (
                <span>{row.bahanL2}</span>
            ),
    },
    { key: "segeraHabis", label: "Segera habis", align: "left" },
];

const PROGRES_ANGGOTA_COLUMNS: DataTableColumn<ProgresAnggotaRow>[] = [
    { key: "anggota", label: "Anggota", align: "left" },
    { key: "goal", label: "Goal", align: "left" },
    { key: "posisi", label: "Posisi", align: "left" },
];

export function DashboardContent() {
    const [sebaranPage, setSebaranPage] = useState(1);
    const [page, setPage] = useState(1);
    const [overview, setOverview] = useState<Record<string, unknown>>({});
    const [sebaran, setSebaran] = useState<SebaranAtributRow[]>([]);
    const [progress, setProgress] = useState<ProgresAnggotaRow[]>([]);
    const ITEMS_PER_PAGE = 5;

    useEffect(() => {
        const controller = new AbortController();
        void Promise.allSettled([
            api.adminDashboard.getOverview({ signal: controller.signal }),
            api.adminDashboard.getMentorsPerAttribute({ signal: controller.signal }),
            api.adminDashboard.getCoverageGaps({ signal: controller.signal }),
            api.adminDashboard.getExpiring({ signal: controller.signal }),
            api.adminDashboard.getMemberProgress({ signal: controller.signal }),
        ]).then(([overviewResult, mentorsResult, gapsResult, expiringResult, progressResult]) => {
            if (controller.signal.aborted) return;
            if (overviewResult.status === "fulfilled") setOverview(asRecord(unwrapData(overviewResult.value)));
            const mentors = mentorsResult.status === "fulfilled" ? asArray(asRecord(unwrapData(mentorsResult.value)).data) : [];
            const gaps = gapsResult.status === "fulfilled" ? asArray(asRecord(unwrapData(gapsResult.value)).data) : [];
            const expiring = expiringResult.status === "fulfilled" ? asArray(asRecord(unwrapData(expiringResult.value)).data) : [];
            setSebaran(mentors.map((item, index) => {
                const mentor = asRecord(item); const attribute = asRecord(mentor.attribute);
                const attributeId = text(attribute.id, String(index));
                const attributeGaps = gaps.filter((gap) => text(asRecord(gap).attribute_id) === attributeId);
                return { id: attributeId, atribut: text(attribute.name, "Atribut"), mentorAktif: numberValue(mentor.mentor_count), bahanL1: attributeGaps.filter((gap) => numberValue(asRecord(gap).level_number) === 1).length, bahanL2: attributeGaps.some((gap) => numberValue(asRecord(gap).level_number) === 2) ? "Belum ada" : 1, segeraHabis: expiring.filter((item) => text(asRecord(item).attribute_id) === attributeId).length };
            }));
            if (progressResult.status === "fulfilled") setProgress(asArray(asRecord(unwrapData(progressResult.value)).data).map((item, index) => {
                const row = asRecord(item); const user = asRecord(row.Users_user_id); const attribute = asRecord(row.Attributes_attribute_id); const levels = asArray(row.GoalLevelProgress_goal_id_items); const active = levels.find((level) => ["ACTIVE", "IN_PROGRESS"].includes(text(asRecord(level).status).toUpperCase()));
                return { id: text(row.id, String(index)), anggota: text(user.full_name, "Anggota"), goal: text(attribute.name, "-"), posisi: active ? "Level sedang berjalan" : "Belum ada progres" };
            }));
        });
        return () => controller.abort();
    }, []);

    const sebaranTotalPages = Math.max(1, Math.ceil(sebaran.length / ITEMS_PER_PAGE));
    const currentSebaranPage = Math.min(sebaranPage, sebaranTotalPages);
    const paginatedSebaranData = sebaran.slice(
        (currentSebaranPage - 1) * ITEMS_PER_PAGE,
        currentSebaranPage * ITEMS_PER_PAGE
    );

    const totalPages = Math.max(1, Math.ceil(progress.length / ITEMS_PER_PAGE));
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const paginatedData = progress.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    return (
        <div className="flex flex-col gap-8 max-w-full mx-auto">
            {/* Page Header */}
            <div>
                <h1 className="font-mono text-2xl font-extrabold text-black tracking-tight">
                    Dashboard
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Ringkasan seluruh sistem.
                </p>
            </div>

            {/* 4 Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                <Card
                    step={String(numberValue(overview.total_team_members))}
                    title="Anggota"
                    className="w-full"
                />
                <Card
                    step={String(sebaran.reduce((total, row) => total + row.mentorAktif, 0))}
                    title="Mentor Aktif"
                    className="w-full"
                />
                <Card
                    step={String(numberValue(overview.expired_member_competencies))}
                    title="Atribut Segera Habis"
                    className="w-full"
                />
                <Card
                    step={String(sebaran.filter((row) => row.bahanL2 === "Belum ada").length)}
                    title="Kurang Bahan Lavel"
                    className="w-full"
                />
            </div>

            {/* Section: Sebaran Atribut */}
            <div className="flex flex-col gap-3">
                <h2 className="font-mono text-base font-bold text-black">
                    Sebaran Atribut
                </h2>
                <DataTable<SebaranAtributRow>
                    ariaLabel="Tabel Sebaran Atribut"
                    columns={SEBARAN_ATRIBUT_COLUMNS}
                    rows={paginatedSebaranData}
                />
                <TablePagination
                    page={currentSebaranPage}
                    totalPages={sebaranTotalPages}
                    onPageChange={setSebaranPage}
                />
            </div>

            {/* Section: Progres Anggota */}
            <div className="flex flex-col gap-3">
                <h2 className="font-mono text-base font-bold text-black">
                    Progres Anggota
                </h2>
                <DataTable<ProgresAnggotaRow>
                    ariaLabel="Tabel Progres Anggota"
                    columns={PROGRES_ANGGOTA_COLUMNS}
                    rows={paginatedData}
                />

                {/* Pagination Controls */}
                <TablePagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            </div>
        </div>
    );
}

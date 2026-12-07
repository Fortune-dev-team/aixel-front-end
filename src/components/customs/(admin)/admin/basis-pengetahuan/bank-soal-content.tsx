"use client";

import React, { useEffect, useState } from "react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "../widgets/confirm-modal";
import type { SoalItem } from "./interfaces";
import { DetailSoalModal } from "./modals/detail-soal-modal";
import { EditSoalModal } from "./modals/edit-soal-modal";
import { GenerateSoalModal } from "./modals/generate-soal-modal";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

const truncate = (text: string, max: string) => (
    <span title={text} className={`block truncate ${max}`}>
        {text}
    </span>
);

export function BankSoalContent() {
    const [rows, setRows] = useState<SoalItem[]>([]);
    const [scopes, setScopes] = useState<Array<{
        attributeName: string;
        attributeId: string;
        level: 1 | 2;
        levelId: string;
    }>>([]);
    const [detailTarget, setDetailTarget] = useState<SoalItem | null>(null);
    const [editTarget, setEditTarget] = useState<SoalItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<SoalItem | null>(null);
    const [isGenerateOpen, setIsGenerateOpen] = useState(false);
    const [page, setPage] = useState(1);

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.ceil(rows.length / ITEMS_PER_PAGE);
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const paginatedData = rows.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    useEffect(() => {
        let active = true;
        const loadQuestions = async () => {
            const attributes = await api.attributes.list<Array<{ id: string; name: string }>>();
            const details = await Promise.all(
                attributes.map((attribute) =>
                    api.attributes.getById<{
                        levels: Array<{ id: string; level_number: number }>;
                    }>({ pathParams: { id: attribute.id } }),
                ),
            );
            const requests = details.flatMap((detail, index) =>
                detail.levels
                    .filter((level) => level.level_number === 1 || level.level_number === 2)
                    .map(async (level) => {
                        const questions = await api.questionBank.list<{
                            data: Array<{
                                id: string;
                                stem: string;
                                context_md?: string | null;
                                status: string;
                                question_type: string;
                                options: Array<{ optionText: string; isCorrect: boolean }>;
                            }>;
                        }>({ pathParams: { levelId: level.id } });
                        return {
                            attribute: attributes[index],
                            level,
                            questions: questions.data,
                        };
                    }),
            );
            const loaded = await Promise.all(requests);
            if (!active) return;
            setScopes(
                loaded.map(({ attribute, level }) => ({
                    attributeName: attribute.name,
                    attributeId: attribute.id,
                    level: level.level_number as 1 | 2,
                    levelId: level.id,
                })),
            );
            setRows(
                loaded.flatMap(({ attribute, level, questions }) =>
                    questions.map((question) => {
                        const correctOption = question.options.find((option) => option.isCorrect);
                        return {
                            id: question.id,
                            soal: question.stem,
                            jawaban: correctOption?.optionText ?? question.context_md ?? "Esai, dinilai AI dengan rubrik",
                            pilihan: question.options.map((option) => option.optionText),
                            atribut: attribute.name,
                            level: level.level_number as 1 | 2,
                            aktif: question.status === "APPROVED",
                            modul: question.context_md ?? undefined,
                        };
                    }),
                ),
            );
        };
        void loadQuestions().catch(reportAdminApiError);
        return () => {
            active = false;
        };
    }, []);

    const handleToggleAktif = async (id: string, aktif: boolean) => {
        try {
            if (aktif) {
                await api.questionBank.approve({ pathParams: { id } });
            } else {
                await api.questionBank.retire({ pathParams: { id } });
            }
            setRows((list) => list.map((r) => (r.id === id ? { ...r, aktif } : r)));
            setDetailTarget((prev) => (prev && prev.id === id ? { ...prev, aktif } : prev));
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleSaveEdit = async (updated: SoalItem) => {
        try {
            await api.questionBank.update({
                pathParams: { id: updated.id },
                body: {
                    stem: updated.soal,
                    contextMd: updated.fotoPendukung ?? updated.modul,
                },
            });
            if (editTarget?.aktif !== updated.aktif) {
                if (updated.aktif) {
                    await api.questionBank.approve({ pathParams: { id: updated.id } });
                } else {
                    await api.questionBank.retire({ pathParams: { id: updated.id } });
                }
            }
            setRows((list) => list.map((r) => (r.id === updated.id ? updated : r)));
            setEditTarget(null);
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await api.questionBank.retire({ pathParams: { id: deleteTarget.id } });
            setRows((list) => list.filter((r) => r.id !== deleteTarget.id));
            setDeleteTarget(null);
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleGeneratePreview = async (
        { atribut, level }: { atribut: string; level: 1 | 2 },
        signal: AbortSignal,
    ) => {
        const scope = scopes.find((item) => item.attributeName === atribut && item.level === level);
        if (!scope) throw new Error(`Level ${level} untuk atribut ${atribut} tidak ditemukan.`);
        const response = await api.questionBank.generate<{
            questions: Array<{ id: string; stem: string; options: string[]; correctAnswer: string; contextMd?: string | null }>;
        }>({
            body: { attributeId: scope.attributeId, levelId: scope.levelId, purpose: "LEVEL_ASSESSMENT", count: 5 },
            signal,
        });
        const savedItems = response.questions.map((question) => ({
            id: question.id,
            soal: question.stem,
            jawaban: question.correctAnswer,
            pilihan: question.options,
            atribut,
            level,
            aktif: true,
            modul: question.contextMd ?? undefined,
        }));
        setRows((list) => [...savedItems, ...list]);
        return savedItems;
    };

    const columns: DataTableColumn<SoalItem>[] = [
        { key: "soal", label: "Soal", align: "left", render: (row) => truncate(row.soal, "max-w-[12rem]") },
        { key: "jawaban", label: "Jawaban", align: "left", render: (row) => truncate(row.jawaban, "max-w-[12rem]") },
        { key: "atribut", label: "Atribut", align: "left" },
        { key: "level", label: "Level", align: "left" },
        {
            key: "aktif",
            label: "Status",
            align: "left",
            render: (row) => <Chip variant={row.aktif ? "green" : "red"}>{row.aktif ? "Aktif" : "Mati"}</Chip>,
        },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => (
                <div className="flex items-center gap-2">
                    <Button variant="white" size="sm" onPress={() => setDetailTarget(row)}>
                        Lihat
                    </Button>
                    <Button variant="white" size="sm" onPress={() => setEditTarget(row)}>
                        Edit
                    </Button>
                    <Button variant="red" size="sm" onPress={() => setDeleteTarget(row)}>
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-end">
                <Button variant="coral" size="md" onPress={() => setIsGenerateOpen(true)}>
                    Generate soal
                </Button>
            </div>
            <DataTable<SoalItem> ariaLabel="Tabel Bank Soal" columns={columns} rows={paginatedData} />

            {/* Pagination Controls */}
            <div className="flex justify-end items-center gap-2 pt-2">
                <button
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                    className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                        page === 1
                            ? "bg-[#d4d4d8] text-zinc-600 cursor-not-allowed opacity-80"
                            : "bg-white text-black hover:bg-zinc-100"
                    }`}
                >
                    Sebelumnya
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                            page === pageNum
                                ? "bg-[#ff4a1c] text-white shadow-[2px_2px_0_0_#111111]"
                                : "bg-white text-black hover:bg-zinc-100"
                        }`}
                    >
                        {pageNum}
                    </button>
                ))}
                <button
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                        page === totalPages
                            ? "bg-[#d4d4d8] text-zinc-600 cursor-not-allowed opacity-80"
                            : "bg-white text-black hover:bg-zinc-100"
                    }`}
                >
                    Berikutnya
                </button>
            </div>

            <DetailSoalModal
                item={detailTarget}
                isOpen={Boolean(detailTarget)}
                onOpenChange={(open) => {
                    if (!open) setDetailTarget(null);
                }}
                onToggleAktif={handleToggleAktif}
                onEdit={(item) => setEditTarget(item)}
                onDelete={(item) => setDeleteTarget(item)}
            />

            <EditSoalModal
                item={editTarget}
                isOpen={Boolean(editTarget)}
                onOpenChange={(open) => {
                    if (!open) setEditTarget(null);
                }}
                onSave={handleSaveEdit}
            />

            <GenerateSoalModal
                isOpen={isGenerateOpen}
                onOpenChange={setIsGenerateOpen}
                atributOptions={Array.from(new Set(scopes.map((scope) => scope.attributeName)))}
                onGenerate={handleGeneratePreview}
            />

            <ConfirmModal
                isOpen={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
                title={deleteTarget?.aktif ? "Soal aktif tidak bisa dihapus" : "Konfirmasi"}
                message={
                    deleteTarget?.aktif
                        ? "Soal ini masih aktif. Jika ingin menghapus harus menonaktifkan soal terlebih dahulu."
                        : "Apakah anda yakin akan menghapus soal ini?"
                }
                confirmLabel={deleteTarget?.aktif ? "Nonaktifkan" : "Hapus"}
                confirmVariant="red"
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}

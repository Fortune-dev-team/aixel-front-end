"use client";

import React, { useEffect, useMemo, useState } from "react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { ConfirmModal } from "../widgets/confirm-modal";
import { TambahModulModal } from "./modals/tambah-modul-modal";
import { TambahVideoArtikelModal } from "./modals/tambah-video-artikel-modal";
import { Link } from "lucide-react";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

type Jenis = "Modul" | "Video" | "Artikel";

interface MateriItem {
    id: string;
    judul: string;
    jenis: Jenis;
    atribut: string;
    /** File name for Modul, "link" for Video/Artikel */
    sumber: string;
    aktif: boolean;
}

type KnowledgeSourceResponse = {
    id: string;
    title: string;
    source_type: string | null;
    origin: string | null;
    url: string | null;
    file_key: string | null;
    status: string | null;
    attribute?: { id: string; name: string } | null;
};

const toMateriItem = (source: KnowledgeSourceResponse): MateriItem => ({
    id: source.id,
    judul: source.title,
    jenis: source.file_key
        ? "Modul"
        : source.source_type?.toUpperCase() === "ARTICLE"
          ? "Artikel"
          : "Video",
    atribut: source.attribute?.name ?? "-",
    sumber: source.file_key ?? source.url ?? source.origin ?? "-",
    aktif: source.status === "ACTIVE",
});

export function SumberMateriContent() {
    const [rows, setRows] = useState<MateriItem[]>([]);
    const [attributeScopes, setAttributeScopes] = useState<Record<string, {
        attributeId: string;
        levelId: string;
    }>>({});
    const [atribut, setAtribut] = useState("");
    const [isAddModulOpen, setIsAddModulOpen] = useState(false);
    const [isAddVideoArtikelOpen, setIsAddVideoArtikelOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<MateriItem | null>(null);
    const [page, setPage] = useState(1);

    const atributOptions = useMemo(
        () => Array.from(new Set([...Object.keys(attributeScopes), ...rows.map((row) => row.atribut)])).filter((name) => name !== "-"),
        [attributeScopes, rows],
    );
    const filtered = atribut ? rows.filter((r) => r.atribut === atribut) : rows;

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const paginatedData = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    useEffect(() => {
        let active = true;
        const loadSources = async () => {
            const [sources, attributes] = await Promise.all([
                api.adminKnowledgeManagement.list<{ items: KnowledgeSourceResponse[] }>({ query: { page: 1, limit: 100 } }),
                api.attributes.list<Array<{ id: string; name: string }>>(),
            ]);
            const details = await Promise.all(
                attributes.map((attribute) =>
                    api.attributes.getById<{
                        levels: Array<{ id: string; level_number: number }>;
                    }>({ pathParams: { id: attribute.id } }),
                ),
            );
            const scopes = Object.fromEntries(
                attributes.map((attribute, index) => {
                    const firstLevel = details[index].levels
                        .slice()
                        .sort((a, b) => a.level_number - b.level_number)[0];
                    return [
                        attribute.name,
                        { attributeId: attribute.id, levelId: firstLevel?.id ?? "" },
                    ];
                }),
            );
            if (!active) return;
            setAttributeScopes(scopes);
            setRows(
                sources.items.map(toMateriItem),
            );
        };
        void loadSources().catch(reportAdminApiError);
        return () => {
            active = false;
        };
    }, []);

    const setAktif = async (id: string, aktif: boolean) => {
        try {
            if (aktif) {
                await api.adminKnowledgeManagement.activate({ pathParams: { id } });
            } else {
                await api.adminKnowledgeManagement.deactivate({ pathParams: { id } });
            }
            setRows((list) => list.map((r) => (r.id === id ? { ...r, aktif } : r)));
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleAddModul = async ({
        judul,
        atribut: attr,
        fileName,
        file,
    }: {
        judul: string;
        atribut: string;
        fileName: string;
        file: File;
    }) => {
        const scope = attributeScopes[attr];
        if (!scope?.levelId) {
            reportAdminApiError(new Error(`Atribut "${attr}" belum memiliki level.`));
            return;
        }
        const formData = new FormData();
        formData.append("file", file);
        formData.append("title", judul);
        formData.append("attributeId", scope.attributeId);
        formData.append("levelId", scope.levelId);
        try {
            await api.knowledgeBase.upload({ body: formData });
            await refreshSources();
        } catch (error) {
            reportAdminApiError(error);
        }
        void fileName;
    };

    const handleAddVideoArtikel = async ({
        judul,
        atribut: attr,
        jenis,
        sumber,
    }: {
        judul: string;
        atribut: string;
        jenis: "Video" | "Artikel";
        sumber: string;
    }) => {
        const scope = attributeScopes[attr];
        if (!scope) {
            reportAdminApiError(new Error(`Atribut "${attr}" tidak ditemukan.`));
            return;
        }
        try {
            const url = new URL(sumber);
            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error("Tautan sumber harus menggunakan HTTP atau HTTPS.");
            }
            await api.adminKnowledgeManagement.create({
                body: {
                    title: judul,
                    attribute_id: scope.attributeId,
                    level_id: scope.levelId || undefined,
                    source_type: jenis.toUpperCase(),
                    origin: sumber,
                    url: url.toString(),
                },
            });
            await refreshSources();
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const refreshSources = async () => {
        const result = await api.adminKnowledgeManagement.list<{ items: KnowledgeSourceResponse[] }>({
            query: { page: 1, limit: 100 },
        });
        setRows(result.items.map(toMateriItem));
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            if (deleteTarget.aktif) {
                await api.adminKnowledgeManagement.deactivate({
                    pathParams: { id: deleteTarget.id },
                });
                setRows((list) =>
                    list.map((row) =>
                        row.id === deleteTarget.id ? { ...row, aktif: false } : row,
                    ),
                );
            } else {
                await api.adminKnowledgeManagement.remove({
                    pathParams: { id: deleteTarget.id },
                });
                setRows((list) => list.filter((r) => r.id !== deleteTarget.id));
            }
            setDeleteTarget(null);
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const columns: DataTableColumn<MateriItem>[] = [
        { key: "judul", label: "Judul", align: "left" },
        {
            key: "jenis",
            label: "Jenis",
            align: "left",
            render: (row) => <Chip variant={row.jenis === "Modul" ? "coral" : "neutral"}>{row.jenis}</Chip>,
        },
        { key: "atribut", label: "Atribut", align: "left" },
        {
            key: "sumber",
            label: "Asal atau berkas",
            align: "left",
            render: (row) => (
                <a href={`materi/${row.id}`}>
                    <span className="flex items-center gap-2 max-w-44 truncate rounded bg-zinc-300 px-1.5 py-0.5 font-mono text-xs align-middle">
                        {row.jenis !== "Modul" ? (
                            <Link className="h-2 w-2 shrink-0" />
                        ) : null}
                        {row.sumber}
                    </span>
                </a>
            ),
        },
        {
            key: "aktif",
            label: "Status",
            align: "left",
            width: "w-32",
            render: (row) => <Chip variant={row.aktif ? "green" : "red"}>{row.aktif ? "Aktif" : "Nonaktif"}</Chip>,
        },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => (
                <div className="flex items-center gap-3">
                    <Toggle
                        checked={row.aktif}
                        onCheckedChange={(v) => setAktif(row.id, v)}
                        aria-label={`${row.aktif ? "Nonaktifkan" : "Aktifkan"} ${row.judul}`}
                    />
                    <Button variant="red" size="sm" onPress={() => setDeleteTarget(row)}>
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <label htmlFor="filter-atribut" className="font-mono text-xs font-bold text-black">
                        Atribut
                    </label>
                    <select
                        id="filter-atribut"
                        value={atribut}
                        onChange={(e) => {
                            setAtribut(e.target.value);
                            setPage(1);
                        }}
                        className="h-10 w-64 rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-zinc-600 outline-none focus:border-[#ff4a1c]"
                    >
                        <option value="">Semua atribut</option>
                        {atributOptions.map((a) => (
                            <option key={a} value={a}>
                                {a}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Button variant="coral" size="md" onPress={() => setIsAddModulOpen(true)}>
                        Tambah modul
                    </Button>
                    <Button variant="white" size="md" onPress={() => setIsAddVideoArtikelOpen(true)}>
                        Tambah video atau artikel
                    </Button>
                </div>
            </div>

            <DataTable<MateriItem> ariaLabel="Tabel Sumber Materi" columns={columns} rows={paginatedData} />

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

            <TambahModulModal
                isOpen={isAddModulOpen}
                onOpenChange={setIsAddModulOpen}
                atributOptions={atributOptions}
                onSubmit={handleAddModul}
            />

            <TambahVideoArtikelModal
                isOpen={isAddVideoArtikelOpen}
                onOpenChange={setIsAddVideoArtikelOpen}
                atributOptions={atributOptions}
                onSubmit={handleAddVideoArtikel}
            />

            <ConfirmModal
                isOpen={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
                title={deleteTarget?.aktif ? "Sumber aktif tidak bisa dihapus" : "Konfirmasi"}
                message={
                    deleteTarget?.aktif
                        ? "Sumber ini masih aktif. Jika ingin menghapus harus menonaktifkan sumber terlebih dahulu."
                        : `Hapus sumber ${deleteTarget?.judul ?? ""}?`
                }
                confirmLabel={deleteTarget?.aktif ? "Nonaktifkan" : "Hapus"}
                confirmVariant="red"
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}

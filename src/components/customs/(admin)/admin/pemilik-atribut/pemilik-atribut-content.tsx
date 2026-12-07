"use client";

import React, { useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { Card } from "@/components/ui/card";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/button";
import { ReasonModal } from "../widgets/reason-modal";
import { SertifikatModal } from "./modals/sertifikat-modal";
import { TetapkanPemilikModal } from "./modals/tetapkan-pemilik-modal";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface AttributeOwnerItem {
    id: string;
    anggota: string;
    atribut: string;
    asal: string;
    lulus: string;
    berlakuSampai: string;
    statusMentor: "Aktif" | "Belum diundang" | "Menunggu jawaban";
}

export function PemilikAtributContent() {
    const [rows, setRows] = useState<AttributeOwnerItem[]>([]);
    const [users, setUsers] = useState<Array<{ id: string; fullName: string }>>([]);
    const [attributes, setAttributes] = useState<Array<{ id: string; name: string }>>([]);
    const [filterAtribut, setFilterAtribut] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [isAssignOpen, setIsAssignOpen] = useState(false);
    const [revokeTarget, setRevokeTarget] = useState<AttributeOwnerItem | null>(null);
    const [sertifikatTarget, setSertifikatTarget] = useState<AttributeOwnerItem | null>(null);
    const [page, setPage] = useState(1);

    const filteredRows = rows.filter((row) => {
        const matchAtribut =
            !filterAtribut ||
            row.atribut.toLowerCase().replace(/\s+/g, "-") === filterAtribut;
        const matchStatus =
            !filterStatus ||
            row.statusMentor.toLowerCase().replace(/\s+/g, "-") === filterStatus;
        return matchAtribut && matchStatus;
    });

    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / ITEMS_PER_PAGE));
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const paginatedData = filteredRows.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    useEffect(() => {
        let active = true;
        Promise.all([
            api.adminMemberAttributes.list<Array<{
                id: string;
                origin: string;
                achieved_at: string | null;
                expires_at: string | null;
                is_accepting_mentees: boolean;
                mentor_invitation_status: string;
                Users_user_id?: { id: string; full_name: string } | null;
                Attributes_attribute_id?: { id: string; name: string } | null;
            }>>(),
            api.users.findAll<Array<{ id: string; fullName: string; role: string }>>(),
            api.attributes.list<Array<{ id: string; name: string }>>(),
        ])
            .then(([items, allUsers, allAttributes]) => {
                if (!active) return;
                setUsers(
                    allUsers
                        .filter((user) => user.role.toLowerCase() === "team")
                        .map(({ id, fullName }) => ({ id, fullName })),
                );
                setAttributes(allAttributes.map(({ id, name }) => ({ id, name })));
                setRows(
                    items.map((item) => ({
                        id: item.id,
                        anggota: item.Users_user_id?.full_name ?? "Anggota",
                        atribut: item.Attributes_attribute_id?.name ?? "Atribut",
                        asal: item.origin === "ADMIN_APPOINTED" ? "Ditetapkan Admin" : "Lulus wawancara",
                        lulus: item.achieved_at
                            ? new Date(item.achieved_at).toLocaleDateString("id-ID")
                            : "-",
                        berlakuSampai: item.expires_at
                            ? new Date(item.expires_at).toLocaleDateString("id-ID")
                            : "-",
                        statusMentor:
                            item.is_accepting_mentees ||
                            item.mentor_invitation_status === "ACCEPTED"
                                ? "Aktif"
                                : item.mentor_invitation_status === "INVITED"
                                  ? "Menunggu jawaban"
                                  : "Belum diundang",
                    })),
                );
            })
            .catch(reportAdminApiError);
        return () => {
            active = false;
        };
    }, []);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    const handleAssign = async ({ anggota, atribut }: { anggota: string; atribut: string }) => {
        const user = users.find((item) => item.fullName === anggota);
        const attribute = attributes.find((item) => item.name === atribut);
        if (!user || !attribute) {
            reportAdminApiError(new Error("Anggota atau atribut yang dipilih tidak ditemukan."));
            return;
        }
        try {
            await api.adminMemberAttributes.assign({
                body: { user_id: user.id, attribute_id: attribute.id },
            });
            const refreshed = await api.adminMemberAttributes.list<Array<{
                id: string;
                origin: string;
                achieved_at: string | null;
                expires_at: string | null;
                is_accepting_mentees: boolean;
                mentor_invitation_status: string;
                Users_user_id?: { full_name: string } | null;
                Attributes_attribute_id?: { name: string } | null;
            }>>();
            setRows(
                refreshed.map((item) => ({
                    id: item.id,
                    anggota: item.Users_user_id?.full_name ?? "Anggota",
                    atribut: item.Attributes_attribute_id?.name ?? "Atribut",
                    asal: item.origin === "ADMIN_APPOINTED" ? "Ditetapkan Admin" : "Lulus wawancara",
                    lulus: item.achieved_at ? new Date(item.achieved_at).toLocaleDateString("id-ID") : "-",
                    berlakuSampai: item.expires_at ? new Date(item.expires_at).toLocaleDateString("id-ID") : "-",
                    statusMentor:
                        item.is_accepting_mentees || item.mentor_invitation_status === "ACCEPTED"
                            ? "Aktif"
                            : item.mentor_invitation_status === "INVITED"
                              ? "Menunggu jawaban"
                              : "Belum diundang",
                })),
            );
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleRevoke = async (reason: string) => {
        if (!revokeTarget) return;
        try {
            await api.adminMemberAttributes.updateMentorAvailability({
                pathParams: { id: revokeTarget.id },
                body: { is_accepting_mentees: false, reason },
            });
            setRows((prev) =>
                prev.map((item) =>
                    item.id === revokeTarget.id
                        ? { ...item, statusMentor: "Belum diundang" }
                        : item,
                ),
            );
            setRevokeTarget(null);
        } catch (error) {
            reportAdminApiError(error);
            return false;
        }
    };

    const handleInvite = async (row: AttributeOwnerItem) => {
        const reason = window.prompt(`Alasan mengundang ${row.anggota} menjadi mentor?`);
        if (reason === null) return;
        try {
            await api.adminMemberAttributes.updateMentorAvailability({
                pathParams: { id: row.id },
                body: { is_accepting_mentees: true, reason },
            });
            setRows((prev) =>
                prev.map((item) =>
                    item.id === row.id ? { ...item, statusMentor: "Menunggu jawaban" } : item,
                ),
            );
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const columns: DataTableColumn<AttributeOwnerItem>[] = [
        { key: "anggota", label: "Anggota", align: "left" },
        { key: "atribut", label: "Atribut", align: "left" },
        { key: "asal", label: "Asal", align: "left" },
        { key: "lulus", label: "Lulus", align: "left" },
        { key: "berlakuSampai", label: "Berlaku sampai", align: "left" },
        {
            key: "sertifikat",
            label: "Sertifikat",
            align: "left",
            render: (row) => (
                <Button variant="white" size="sm" onPress={() => setSertifikatTarget(row)}>
                    Lihat
                </Button>
            ),
        },
        {
            key: "statusMentor",
            label: "Status mentor",
            align: "left",
            render: (row) => (
                <Chip
                    variant={
                        row.statusMentor === "Aktif"
                            ? "green"
                            : row.statusMentor === "Menunggu jawaban"
                              ? "amber"
                              : "neutral"
                    }
                >
                    {row.statusMentor}
                </Chip>
            ),
        },
        {
            key: "aksi",
            label: "Aksi",
            align: "left",
            render: (row) =>
                row.statusMentor === "Aktif" ? (
                    <Button
                        variant="red"
                        size="sm"
                        onPress={() => setRevokeTarget(row)}
                    >
                        Cabut status
                    </Button>
                ) : row.statusMentor === "Menunggu jawaban" ? null : (
                    <Button variant="coral" size="sm" onPress={() => void handleInvite(row)}>
                        Undang
                    </Button>
                ),
        },
    ];

    return (
        <div className="flex flex-col gap-6 max-w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Pemilik Atribut
                </h1>
                <p className="mt-1 text-sm text-zinc-600 max-w-3xl">
                    Anggota yang sudah memiliki atribut. Undang yang layak menjadi mentor, lalu anggota memilih bersedia atau tidak.
                </p>
            </div>

            {/* 4 Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                <Card
                    step="6"
                    title="Pemilik atribut"
                    className="w-full"
                />
                <Card
                    step="6"
                    title="Mentor aktif"
                    className="w-full"
                />
                <Card
                    step="1"
                    title="Menunggu jawaban"
                    className="w-full"
                />
                <Card
                    step="3"
                    title="Menolak undangan"
                    className="w-full"
                />
            </div>

            {/* Filter / Action Box */}
            <div className="rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0_0_#111111]">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                        {/* Select Atribut */}
                        <div className="flex flex-col gap-1 min-w-[200px]">
                            <label className="font-mono text-xs font-bold text-black">
                                Atribut
                            </label>
                            <select
                                value={filterAtribut}
                                onChange={(e) => setFilterAtribut(e.target.value)}
                                className="h-10 rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-zinc-600 outline-none focus:border-[#ff4a1c]"
                            >
                                <option value="">Select option</option>
                                <option value="komunikasi">Komunikasi</option>
                                <option value="problem-solving">Problem Solving</option>
                                <option value="kepemimpinan">Kepemimpinan</option>
                            </select>
                        </div>

                        {/* Select Status */}
                        <div className="flex flex-col gap-1 min-w-[200px]">
                            <label className="font-mono text-xs font-bold text-black">
                                Status
                            </label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="h-10 rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-zinc-600 outline-none focus:border-[#ff4a1c]"
                            >
                                <option value="">Select option</option>
                                <option value="aktif">Aktif</option>
                                <option value="belum-diundang">Belum diundang</option>
                            </select>
                        </div>
                    </div>

                    <Button
                        variant="coral"
                        size="md"
                        onPress={() => setIsAssignOpen(true)}
                    >
                        Tetapkan pemilik atribut
                    </Button>
                </div>
            </div>

            {/* Table */}
            <DataTable<AttributeOwnerItem>
                ariaLabel="Tabel Pemilik Atribut"
                columns={columns}
                rows={paginatedData}
            />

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

            <TetapkanPemilikModal
                isOpen={isAssignOpen}
                onOpenChange={setIsAssignOpen}
                anggotaOptions={users.map((user) => user.fullName)}
                atributOptions={attributes.map((attribute) => attribute.name)}
                onSubmit={handleAssign}
            />

            <ReasonModal
                isOpen={Boolean(revokeTarget)}
                onOpenChange={(open) => {
                    if (!open) setRevokeTarget(null);
                }}
                title={`Cabut status mentor ${revokeTarget?.anggota ?? ""}`}
                subtitle="Alasan Anda akan dibaca team"
                confirmLabel="Kirim pencabutan"
                onSubmit={handleRevoke}
            />

            <SertifikatModal
                anggota={sertifikatTarget?.anggota}
                atribut={sertifikatTarget?.atribut}
                isOpen={Boolean(sertifikatTarget)}
                onOpenChange={(open) => {
                    if (!open) setSertifikatTarget(null);
                }}
            />
        </div>
    );
}

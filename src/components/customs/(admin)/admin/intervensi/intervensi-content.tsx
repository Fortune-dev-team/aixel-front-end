"use client";

import React, { useEffect, useState } from "react";
import { DataTable, DataTableColumn } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/formfield";
import { ConfirmModal } from "../widgets/confirm-modal";
import { api } from "@/lib/api";
import { reportAdminApiError } from "@/lib/admin-api-errors";

interface UnresponsiveMentorItem {
    id: string;
    mentor: string;
    permintaan: string;
    menunggu: string;
    menteeId: string;
    mentorId: string;
}

export function IntervensiContent() {
    const [rows, setRows] = useState<UnresponsiveMentorItem[]>([]);
    const [reassignTarget, setReassignTarget] = useState<UnresponsiveMentorItem | null>(null);
    const [result, setResult] = useState("");
    const [decision, setDecision] = useState("");
    const [reason, setReason] = useState("");

    useEffect(() => {
        let active = true;
        api.adminInterventions.getUnresponsiveMentorRequests<{
            data: Array<{
                id: string;
                created_at: string;
                Users_mentee_id?: { id: string; full_name: string } | null;
                Users_mentor_id?: { id: string; full_name: string } | null;
            }>;
        }>()
            .then((requests) => {
                if (!active) return;
                setRows(
                    requests.data.map((item) => ({
                        id: item.id,
                        mentor: item.Users_mentor_id?.full_name ?? "Mentor",
                        permintaan: item.Users_mentee_id?.full_name ?? "Anggota",
                        menunggu: `${Math.max(
                            0,
                            Math.floor(
                                (Date.now() - new Date(item.created_at).getTime()) /
                                    (24 * 60 * 60 * 1000),
                            ),
                        )} hari`,
                        menteeId: item.Users_mentee_id?.id ?? "",
                        mentorId: item.Users_mentor_id?.id ?? "",
                    })),
                );
            })
            .catch(reportAdminApiError);
        return () => {
            active = false;
        };
    }, []);

    const handleReassign = async () => {
        if (!reassignTarget) return;
        const newMentorId = window.prompt("Masukkan ID mentor pengganti.");
        if (!newMentorId) return;
        const reason = window.prompt("Masukkan alasan pengalihan mentor.");
        if (!reason) return;
        try {
            await api.adminInterventions.reassignMentor({
                pathParams: { id: reassignTarget.id },
                body: { new_mentor_id: newMentorId, reason },
            });
            setRows((prev) => prev.filter((item) => item.id !== reassignTarget.id));
            setReassignTarget(null);
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const handleCorrection = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!result || !decision || !reason.trim()) {
            reportAdminApiError(new Error("Lengkapi hasil, keputusan, dan alasan koreksi."));
            return;
        }
        const target = window.prompt("Masukkan ID attempt atau evaluasi yang dikoreksi.");
        if (!target) return;
        const correctionReason = reason.trim();
        try {
            if (window.confirm("Koreksi ini untuk hasil attempt? Pilih Batal untuk evaluasi wawancara.")) {
                await api.adminInterventions.correctAttempt({
                    pathParams: { attemptId: target },
                    body: {
                        passed: result === "lulus",
                        feedback_summary: decision === "setuju" ? "Disetujui admin." : "Ditolak admin.",
                        reason: correctionReason,
                    },
                });
            } else {
                await api.adminInterventions.correctEvaluation({
                    pathParams: { evaluationId: target },
                    body: {
                        decision: result === "lulus" ? "PASSED" : "FAILED",
                        notes: decision === "setuju" ? "Disetujui admin." : "Ditolak admin.",
                        reason: correctionReason,
                    },
                });
            }
            setReason("");
        } catch (error) {
            reportAdminApiError(error);
        }
    };

    const columns: DataTableColumn<UnresponsiveMentorItem>[] = [
        { key: "mentor", label: "Mentor", align: "left" },
        { key: "permintaan", label: "Permintaan", align: "left" },
        { key: "menunggu", label: "Menunggu", align: "left" },
        {
            key: "id",
            label: "Aksi",
            align: "left",
            render: (row) => (
                <div className="flex items-center gap-2">
                    <Button variant="white" size="sm">
                        Kirim Pengingat
                    </Button>
                    <Button
                        variant="coral"
                        size="sm"
                        onPress={() => setReassignTarget(row)}
                    >
                        Alihkan
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-8 max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl md:text-3xl font-black text-black tracking-tight">
                    Intervensi
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Hanya dua hal: mentor yang tidak merespons, dan koreksi hasil manual dengan alasan.
                </p>
            </div>

            {/* Table */}
            <DataTable<UnresponsiveMentorItem>
                ariaLabel="Tabel Mentor Tidak Merespons"
                columns={columns}
                rows={rows}
            />

            {/* Form Section */}
            <div className="flex flex-col gap-3">
                <h2 className="font-mono text-base font-bold text-black">
                    Koreksi Hasil Manual
                </h2>
                <div className="max-w-md rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#111111]">
                    <form onSubmit={handleCorrection} className="flex flex-col gap-4">
                        {/* Hasil */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-xs font-bold text-black">
                                Hasil <span className="text-[#e5484d]">*</span>
                            </label>
                            <select value={result} onChange={(event) => setResult(event.target.value)} className="h-10 rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-zinc-600 outline-none focus:border-[#ff4a1c]">
                                <option value="">Select option</option>
                                <option value="lulus">Lulus</option>
                                <option value="tidak-lulus">Tidak Lulus</option>
                            </select>
                        </div>

                        {/* Keputusan baru */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-xs font-bold text-black">
                                Keputusan baru <span className="text-[#e5484d]">*</span>
                            </label>
                            <select value={decision} onChange={(event) => setDecision(event.target.value)} className="h-10 rounded-lg border-[1.5px] border-black bg-[#fdfcfa] px-3 font-mono text-xs text-zinc-600 outline-none focus:border-[#ff4a1c]">
                                <option value="">Select option</option>
                                <option value="setuju">Setuju</option>
                                <option value="tolak">Tolak</option>
                            </select>
                        </div>

                        {/* Alasan */}
                        <FormField
                            label="Alasan"
                            value={reason}
                            onChange={setReason}
                            isRequired
                        />

                        <div className="pt-2">
                            <Button variant="coral" size="md" type="submit">
                                Simpan Koreksi
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            <ConfirmModal
                isOpen={Boolean(reassignTarget)}
                onOpenChange={(open) => {
                    if (!open) setReassignTarget(null);
                }}
                title="Konfirmasi"
                message="Alihkan permintaan ke mentor lain?"
                confirmLabel="Ya, lanjutkan"
                confirmVariant="coral"
                onConfirm={handleReassign}
            />
        </div>
    );
}

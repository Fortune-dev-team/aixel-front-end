"use client";

import { useState } from "react";
import { Button, Card } from "@heroui/react";
import { Eye } from "lucide-react";
import { MOCK_KANDIDAT_RINGKASAN } from "@/components/customs/(mentor)/permintaan/constants"; // sesuaikan path
import type { KandidatRingkasanDetail } from "@/components/customs/(mentor)/permintaan/interfaces"; // sesuaikan path
import { PermintaanActionButtons } from "../buttons/action-button";
import type { PermintaanItem } from "../interfaces";
import { RingkasanKandidatModal } from "../modals/ringkasan-kandidat-modal";
import { PermintaanStatusBadge } from "../widgets/status-badge";

interface PermintaanCardProps {
    data: PermintaanItem;
    ringkasanDetail?: KandidatRingkasanDetail | null;
    onApprove: (id: string) => void;
    onOpenReject: (item: PermintaanItem) => void;
    onOpenPropose: (item: PermintaanItem) => void;
    isProcessing?: boolean;
}

export function PermintaanCard({
    data,
    ringkasanDetail,
    onApprove,
    onOpenReject,
    onOpenPropose,
    isProcessing = false,
}: PermintaanCardProps) {
    const [isRingkasanOpen, setIsRingkasanOpen] = useState(false);
    const isPending = data.status === "Menunggu";

    // Pakai prop ringkasanDetail jika dikirim dari API, fallback ke MOCK berdasarkan namaMentee
    const kandidatDetail =
        data.ringkasan ??
        ringkasanDetail ??
        MOCK_KANDIDAT_RINGKASAN.find(
            (item) =>
                (data.kandidatId && item.id === data.kandidatId) ||
                item.nama.trim().toLowerCase() === data.namaMentee.trim().toLowerCase()
        ) ??
        MOCK_KANDIDAT_RINGKASAN[0] ?? // hapus baris fallback ini kalau sudah pakai API beneran
        null;

    return (
        <>
            <Card className="w-full rounded-xl border-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] px-5 py-4 text-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A]">
                <Card.Content className="flex flex-col p-0">
                    <div className="flex flex-row items-start justify-between gap-4">
                        <div className="flex flex-col gap-1">
                            <h2 className="font-mono text-xs font-medium text-[#0A0A0A] sm:text-sm">
                                {data.peranAtribut} · {data.namaMentee}
                            </h2>
                            <p className="font-sans text-xs text-[#404040]">
                                jadwal diajukan:{" "}
                                <span className="font-medium text-[#0A0A0A]">
                                    {data.jadwalDiajukan}
                                </span>
                            </p>
                            {data.catatan && (
                                <p className="font-sans text-xs text-[#525252]">
                                    catatan: {data.catatan}
                                </p>
                            )}
                        </div>

                        {/* Kolom Kanan: Badge di atas, Tombol Lihat di bawah */}
                        <div className="flex shrink-0 flex-col gap-1">
                            <PermintaanStatusBadge status={data.status} className="w-full justify-center" />

                            <Button
                                type="button"
                                size="sm"
                                onPress={() => setIsRingkasanOpen(true)}
                                className="h-auto w-full min-w-0 cursor-pointer justify-center gap-1 rounded-md border border-[#0A0A0A] bg-white font-mono text-[11px] font-medium leading-normal text-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] transition-transform data-[hovered=true]:bg-[#EFEFEB] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[1px] data-[pressed=true]:shadow-none"
                            >
                                <Eye size={12} />
                                Lihat
                            </Button>
                        </div>
                    </div>

                    {isPending && (
                        <PermintaanActionButtons
                            isDisabled={isProcessing}
                            onApprove={() => onApprove(data.id)}
                            onOpenReject={() => onOpenReject(data)}
                            onOpenPropose={() => onOpenPropose(data)}
                        />
                    )}
                </Card.Content>
            </Card>

            <RingkasanKandidatModal
                isOpen={isRingkasanOpen}
                onClose={() => setIsRingkasanOpen(false)}
                namaKandidat={data.namaMentee}
                detail={kandidatDetail}
            />
        </>
    );
}
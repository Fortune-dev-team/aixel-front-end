"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MOCK_KANDIDAT_RINGKASAN } from "../constants";
import type { KandidatRingkasanDetail, PermintaanItem } from "../interfaces";
import { RingkasanKandidatModal } from "../modals/ringkasan-kandidat-modal";

interface PermintaanActionButtonsProps {
    data: PermintaanItem;
    ringkasanDetail?: KandidatRingkasanDetail | null;
    showApprovalActions?: boolean;
    onApprove: () => void;
    onOpenReject: () => void;
    onOpenPropose: () => void;
    isDisabled?: boolean;
}

export function PermintaanActionButtons({
    data,
    ringkasanDetail,
    showApprovalActions = true,
    onApprove,
    onOpenReject,
    onOpenPropose,
    isDisabled = false,
}: PermintaanActionButtonsProps) {
    const [isRingkasanOpen, setIsRingkasanOpen] = useState(false);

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
            <div className="mt-3 flex flex-wrap justify-between items-center gap-2">
                <div className="flex flex-wrap gap-2">
                    {showApprovalActions && (
                        <>
                            <Button
                                type="button"
                                variant="green"
                                size="sm"
                                disabled={isDisabled}
                                onPress={onApprove}
                                className="text-white"
                            >
                                Terima
                            </Button>
                            <Button
                                type="button"
                                variant="red"
                                size="sm"
                                disabled={isDisabled}
                                onPress={onOpenReject}
                            >
                                Tolak
                            </Button>
                        </>
                    )}
                </div>

                <div className="">
                    <Button
                        type="button"
                        variant="white"
                        size="sm"
                        onPress={() => setIsRingkasanOpen(true)}
                    >
                        Lihat Ringkasan
                    </Button>
                </div>
            </div>

            <RingkasanKandidatModal
                isOpen={isRingkasanOpen}
                onClose={() => setIsRingkasanOpen(false)}
                namaKandidat={data.namaMentee}
                detail={kandidatDetail}
            />
        </>
    );
}
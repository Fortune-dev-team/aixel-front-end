"use client";

import { Button, Modal } from "@heroui/react";
import { X } from "lucide-react";
import { RingkasanTableCard } from "@/components/customs/(mentor)/permintaan/cards/table-card";
import type { KandidatRingkasanDetail } from "@/components/customs/(mentor)/permintaan/interfaces";

interface RingkasanKandidatModalProps {
    isOpen: boolean;
    onClose: () => void;
    namaKandidat: string;
    detail: KandidatRingkasanDetail | null;
}

export function RingkasanKandidatModal({
    isOpen,
    onClose,
    namaKandidat,
    detail,
}: RingkasanKandidatModalProps) {
    return (
        <Modal.Backdrop
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
            <Modal.Container className="w-full max-w-[840px]">
                <Modal.Dialog className="flex max-h-[85vh] w-full flex-col overflow-hidden rounded-xl border-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] p-6 text-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A]">
                    <Modal.Header className="flex w-full shrink-0 flex-row items-start justify-between gap-4 p-0 pb-4">
                        <div className="flex flex-col gap-1">
                            <Modal.Heading className="font-mono text-lg font-bold text-[#0A0A0A]">
                                Ringkasan Kandidat
                            </Modal.Heading>
                            <p className="font-sans text-xs text-[#525252]">
                                Detail progres dan hasil evaluasi milik{" "}
                                <span className="font-semibold text-[#0A0A0A]">
                                    {namaKandidat}
                                </span>
                                .
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup modal"
                            className="ml-auto shrink-0 cursor-pointer rounded-md p-1 text-[#262626] transition-colors hover:bg-[#EFEFEB]"
                        >
                            <X size={18} />
                        </button>
                    </Modal.Header>

                    <Modal.Body className="min-h-0 flex-1 overflow-y-auto p-0 pb-1 pr-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {detail ? (
                            <RingkasanTableCard
                                detail={detail}
                                showHeader
                                onClose={onClose}
                            />
                        ) : (
                            <div className="rounded-xl border-[1.5px] border-[#0A0A0A] bg-white px-4 py-6 text-center font-mono text-xs text-[#525252]">
                                Data ringkasan untuk {namaKandidat} belum tersedia.
                            </div>
                        )}
                    </Modal.Body>

                    <Modal.Footer className="mt-4 flex shrink-0 justify-end p-0">
                        <Button
                            type="button"
                            onPress={onClose}
                            className="h-9 rounded-lg border-[1.5px] border-[#0A0A0A] bg-white px-4 font-mono text-xs font-bold text-[#0A0A0A] shadow-[2px_3px_0px_#0A0A0A] transition-transform data-[hovered=true]:bg-[#EFEFEB] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                        >
                            Tutup
                        </Button>
                    </Modal.Footer>
                </Modal.Dialog>
            </Modal.Container>
        </Modal.Backdrop>
    );
}
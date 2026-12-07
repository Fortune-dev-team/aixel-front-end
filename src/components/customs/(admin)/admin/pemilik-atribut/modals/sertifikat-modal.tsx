"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface SertifikatModalProps {
    anggota?: string;
    atribut?: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SertifikatModal({
    anggota,
    atribut,
    isOpen,
    onOpenChange,
}: SertifikatModalProps) {
    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
            <Modal.Backdrop className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/40 p-4">
                <Modal.Container
                    placement="center"
                    className="flex w-full max-w-md items-center justify-center"
                >
                    <Modal.Dialog className="w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none">
                        <Modal.Header className="flex flex-row items-start justify-between gap-3 p-0">
                            <div className="flex flex-col gap-1">
                                <Modal.Heading className="font-mono text-base font-extrabold text-[#0A0A0A]">
                                    Sertifikat
                                </Modal.Heading>
                                {(anggota || atribut) && (
                                    <p className="font-sans text-xs text-[#525252]">
                                        {anggota} · {atribut}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => onOpenChange(false)}
                                aria-label="Tutup modal"
                                className="cursor-pointer rounded p-0.5 text-[#0A0A0A] transition-colors hover:bg-black/5"
                            >
                                <X className="size-4 stroke-[2.2]" />
                            </button>
                        </Modal.Header>

                        <Modal.Body className="mt-4 p-0">
                            <div className="flex min-h-32 items-center justify-center rounded-xl border-[1.5px] border-dashed border-[#0A0A0A]/40 bg-white p-4">
                                <p className="font-sans text-xs text-[#737373]">
                                    Pratinjau sertifikat belum tersedia.
                                </p>
                            </div>
                        </Modal.Body>

                        <Modal.Footer className="mt-4 flex flex-row items-center justify-start p-0">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => onOpenChange(false)}
                            >
                                Tutup
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}

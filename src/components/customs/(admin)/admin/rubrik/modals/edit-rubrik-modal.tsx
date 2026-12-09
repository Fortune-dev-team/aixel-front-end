"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RubrikPenilaianTable, type RubrikPenilaianRow } from "./lihat-rubrik-modal";

export interface EditRubrikModalProps {
    atribut: string;
    hasilPenilaian?: RubrikPenilaianRow[];
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onApprove: () => void;
}

export function EditRubrikModal({
    atribut,
    hasilPenilaian = [],
    isOpen,
    onOpenChange,
    onApprove,
}: EditRubrikModalProps) {
    if (!isOpen) return null;

    const hasTable = hasilPenilaian.length > 0;

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
            <Modal.Backdrop className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/40 p-4">
                <Modal.Container
                    placement="center"
                    className="flex w-full items-center justify-center"
                >
                    <Modal.Dialog
                        className={`w-full max-h-[90vh] overflow-y-auto rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none ${hasTable ? "max-w-7xl" : "max-w-lg"}`}
                    >
                        <Modal.Header className="flex flex-row items-start justify-between gap-3 p-0">
                            <Modal.Heading className="font-mono text-base font-extrabold text-[#0A0A0A]">
                                Review Draft Rubrik · {atribut}
                            </Modal.Heading>
                            <button
                                type="button"
                                onClick={() => onOpenChange(false)}
                                aria-label="Tutup modal"
                                className="cursor-pointer rounded p-0.5 text-[#0A0A0A] transition-colors hover:bg-black/5"
                            >
                                <X className="size-4 stroke-[2.2]" />
                            </button>
                        </Modal.Header>

                        <Modal.Body className="mt-4 flex flex-col gap-4 p-0">
                            {hasTable ? (
                                <RubrikPenilaianTable rows={hasilPenilaian} />
                            ) : (
                                <p className="font-sans text-xs text-[#525252]">
                                    Belum ada kriteria rubrik untuk atribut ini.
                                </p>
                            )}
                        </Modal.Body>

                        <Modal.Footer className="mt-4 flex flex-row items-center justify-start gap-2.5 p-0">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => onOpenChange(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="green"
                                size="sm"
                                onPress={() => {
                                    onApprove();
                                    onOpenChange(false);
                                }}
                            >
                                Setujui
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}

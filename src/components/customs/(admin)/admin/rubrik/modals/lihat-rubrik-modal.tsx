"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

export interface RubrikPenilaianRow {
    id: string;
    kriteria: string;
    skor: string;
    tingkat: "Benchmark" | "Capstone";
    deskripsi: string;
}

const RUBRIK_PENILAIAN_COLUMNS: DataTableColumn<RubrikPenilaianRow>[] = [
    { key: "kriteria", label: "Kriteria", width: "w-[26%]" },
    { key: "skor", label: "Skor", width: "w-[12%]" },
    { key: "tingkat", label: "Tingkat", width: "w-[18%]" },
    { key: "deskripsi", label: "Deskripsi" },
];

export function RubrikPenilaianTable({ rows }: { rows: RubrikPenilaianRow[] }) {
    return (
        <DataTable
          ariaLabel="Tabel rubrik penilaian AI"
          columns={RUBRIK_PENILAIAN_COLUMNS}
          rows={rows}
        />
    );
}

export interface LihatRubrikModalProps {
    title: string;
    content: string;
    hasilPenilaian?: RubrikPenilaianRow[];
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function LihatRubrikModal({
    title,
    content,
    hasilPenilaian,
    isOpen,
    onOpenChange,
}: LihatRubrikModalProps) {
    const hasTable = Boolean(hasilPenilaian && hasilPenilaian.length > 0);

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
            <Modal.Backdrop className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/40 p-4">
                <Modal.Container
                    placement="center"
                    className="flex w-full items-center justify-center"
                >
                    <Modal.Dialog
                        className={`w-full max-h-[90vh] overflow-y-auto rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none ${hasTable ? "max-w-7xl" : "max-w-lg"}`}>
                        <Modal.Header className="flex flex-row items-start justify-between gap-3 p-0">
                            <Modal.Heading className="font-mono text-base font-extrabold text-[#0A0A0A]">
                                {title}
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
                            {/* {content && (
                                <div className="rounded-xl border-[1.5px] border-[#0A0A0A] bg-white p-4">
                                    <p className="whitespace-pre-line font-sans text-xs leading-relaxed text-[#262626] sm:text-sm">
                                        {content}
                                    </p>
                                </div>
                            )} */}
                            {hasTable && hasilPenilaian && (
                                <RubrikPenilaianTable rows={hasilPenilaian} />
                            )}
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

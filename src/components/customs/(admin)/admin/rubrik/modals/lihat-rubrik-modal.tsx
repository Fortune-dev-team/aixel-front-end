"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

export interface RubrikPenilaianRow {
    id: string;
    kriteria: string;
    benchmark: string;
    milestoneDasar: string;
    milestoneLanjutan: string;
    capstone: string;
}

const RUBRIK_PENILAIAN_COLUMNS: DataTableColumn<RubrikPenilaianRow>[] = [
    {
        key: "kriteria",
        label: "Kriteria",
        width: "w-[18%]",
        render: (row) => (
            <span className="block whitespace-normal font-medium text-[#0A0A0A]">
                {row.kriteria}
            </span>
        ),
    },
    {
        key: "benchmark",
        label: "1 · Benchmark",
        render: (row) => (
            <span className="block whitespace-normal text-xs leading-relaxed">
                {row.benchmark}
            </span>
        ),
    },
    {
        key: "milestoneDasar",
        label: "2 · Milestone Dasar",
        render: (row) => (
            <span className="block whitespace-normal text-xs leading-relaxed">
                {row.milestoneDasar}
            </span>
        ),
    },
    {
        key: "milestoneLanjutan",
        label: "3 · Milestone Lanjutan",
        render: (row) => (
            <span className="block whitespace-normal text-xs leading-relaxed">
                {row.milestoneLanjutan}
            </span>
        ),
    },
    {
        key: "capstone",
        label: "4 · Capstone",
        render: (row) => (
            <span className="block whitespace-normal text-xs leading-relaxed">
                {row.capstone}
            </span>
        ),
    },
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
    hasilPenilaian?: RubrikPenilaianRow[];
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function LihatRubrikModal({
    title,
    hasilPenilaian = [],
    isOpen,
    onOpenChange,
}: LihatRubrikModalProps) {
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
                            {hasTable ? (
                                <RubrikPenilaianTable rows={hasilPenilaian} />
                            ) : (
                                <p className="font-sans text-xs text-[#525252]">
                                    Belum ada kriteria rubrik untuk atribut ini.
                                </p>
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

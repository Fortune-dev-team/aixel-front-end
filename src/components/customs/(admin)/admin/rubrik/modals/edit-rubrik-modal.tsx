"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Textarea } from "@/components/ui/textarea";
import type { RubrikPenilaianRow } from "./lihat-rubrik-modal";

export interface EditRubrikModalProps {
    atribut: string;
    hasilPenilaian?: RubrikPenilaianRow[];
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (rows: RubrikPenilaianRow[]) => void;
    onApprove: (rows: RubrikPenilaianRow[]) => void;
}

type EditableField =
    | "benchmark"
    | "milestoneDasar"
    | "milestoneLanjutan"
    | "capstone";

export function EditRubrikModal({
    atribut,
    hasilPenilaian = [],
    isOpen,
    onOpenChange,
    onSave,
    onApprove,
}: EditRubrikModalProps) {
    if (!isOpen) return null;

    return (
        <EditRubrikModalInner
            key={atribut}
            atribut={atribut}
            hasilPenilaian={hasilPenilaian}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onSave={onSave}
            onApprove={onApprove}
        />
    );
}

function EditRubrikModalInner({
    atribut,
    hasilPenilaian = [],
    isOpen,
    onOpenChange,
    onSave,
    onApprove,
}: EditRubrikModalProps) {
    const [draftRows, setDraftRows] = React.useState<RubrikPenilaianRow[]>(hasilPenilaian);
    const hasTable = draftRows.length > 0;

    const handleCellChange = (id: string, field: EditableField, value: string) => {
        setDraftRows((prev) =>
            prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
        );
    };

    const renderEditableCell = (row: RubrikPenilaianRow, field: EditableField) => (
        <Textarea
            rows={2}
            resize="vertical"
            value={row[field]}
            onChange={(e) => handleCellChange(row.id, field, e.target.value)}
            aria-label={`${row.kriteria} - ${field}`}
            className="min-h-[64px] min-w-[160px] rounded-lg border-[1.5px] bg-[#FDFCFA] px-2.5 py-1.5 text-xs"
        />
    );

    const columns: DataTableColumn<RubrikPenilaianRow>[] = [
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
            render: (row) => renderEditableCell(row, "benchmark"),
        },
        {
            key: "milestoneDasar",
            label: "2 · Milestone Dasar",
            render: (row) => renderEditableCell(row, "milestoneDasar"),
        },
        {
            key: "milestoneLanjutan",
            label: "3 · Milestone Lanjutan",
            render: (row) => renderEditableCell(row, "milestoneLanjutan"),
        },
        {
            key: "capstone",
            label: "4 · Capstone",
            render: (row) => renderEditableCell(row, "capstone"),
        },
    ];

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
                                <DataTable
                                    ariaLabel="Tabel edit draft rubrik"
                                    columns={columns}
                                    rows={draftRows}
                                />
                            ) : (
                                <p className="font-sans text-xs text-[#525252]">
                                    Belum ada kriteria rubrik untuk atribut ini.
                                </p>
                            )}
                        </Modal.Body>

                        <Modal.Footer className="mt-4 flex flex-row flex-wrap items-center justify-end gap-2.5 p-0">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => onOpenChange(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="coral"
                                size="sm"
                                onPress={() => {
                                    onSave(draftRows);
                                    onOpenChange(false);
                                }}
                            >
                                Simpan draf
                            </Button>
                            <Button
                                variant="green"
                                size="sm"
                                onPress={() => {
                                    onApprove(draftRows);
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

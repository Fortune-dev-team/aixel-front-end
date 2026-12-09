"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { AttributeRenewalItem } from "../interfaces";

interface UploadRenewalModalProps {
    item: AttributeRenewalItem | null;
    onClose: () => void;
    onSubmit: (file: File | null, projectNote: string) => void;
}

export function UploadRenewalModal({
    item,
    onClose,
    onSubmit,
}: UploadRenewalModalProps) {
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
    const [projectNote, setProjectNote] = React.useState("");
    const fileInputRef = React.useRef<HTMLInputElement | null>(null);

    const resetForm = React.useCallback(() => {
        setSelectedFile(null);
        setProjectNote("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }, []);

    const handleClose = React.useCallback(() => {
        resetForm();
        onClose();
    }, [onClose, resetForm]);

    React.useEffect(() => {
        if (!item) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") handleClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [item, handleClose]);

    if (!item) return null;

    const handleSubmit = () => {
        const fileToSend = selectedFile;
        const noteToSend = projectNote;
        if (fileToSend && noteToSend.trim()) {
            resetForm();
        }
        onSubmit(fileToSend, noteToSend);
    };

    const handleClearFile = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-unggah-bukti-title"
            onClick={handleClose}
        >
            <div
                className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[4px_4px_0_0_#0A0A0A]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3">
                    <h2
                        id="modal-unggah-bukti-title"
                        className="font-mono text-base font-bold text-[#0A0A0A]"
                    >
                        Unggah bukti perpanjangan
                    </h2>

                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Tutup modal unggah bukti"
                        className="cursor-pointer rounded p-0.5 text-[#0A0A0A] transition-colors hover:bg-black/5"
                    >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                <p className="mt-1.5 font-sans text-xs text-[#404040]">
                    Bukti bahwa Anda memakai atribut {item.attributeTitle} di proyek nyata.
                </p>

                <div className="mt-4 space-y-4">
                    {/* Input Berkas */}
                    <FormField label="Berkas" htmlFor="renewal-proof-display">
                        <div className="group relative flex items-center">
                            <input
                                ref={fileInputRef}
                                id="renewal-proof-file"
                                type="file"
                                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                                className="sr-only"
                            />
                            <button
                                type="button"
                                tabIndex={-1}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-2 z-10 rounded border border-[#0A0A0A] bg-[#EFEFEB] px-2 py-0.5 font-mono text-xs font-medium text-[#0A0A0A] transition-colors group-hover:bg-[#E4E4DF]"
                            >
                                Choose File
                            </button>
                            <Input
                                id="renewal-proof-display"
                                type="text"
                                size="sm"
                                readOnly
                                value={selectedFile?.name ?? ""}
                                placeholder="No file chosen"
                                onClick={() => fileInputRef.current?.click()}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        fileInputRef.current?.click();
                                    } else if (
                                        (e.key === "Backspace" || e.key === "Delete") &&
                                        selectedFile
                                    ) {
                                        e.preventDefault();
                                        setSelectedFile(null);
                                        if (fileInputRef.current) {
                                            fileInputRef.current.value = "";
                                        }
                                    }
                                }}
                                className={`cursor-pointer caret-transparent select-none bg-white pl-[112px] ${selectedFile ? "pr-8" : ""
                                    }`}
                            />
                            {selectedFile && (
                                <button
                                    type="button"
                                    onClick={handleClearFile}
                                    aria-label="Hapus berkas terpilih"
                                    className="absolute right-2 z-10 cursor-pointer rounded p-0.5 text-[#737373] transition-colors hover:bg-black/5 hover:text-[#0A0A0A]"
                                >
                                    <svg
                                        className="h-3.5 w-3.5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </FormField>

                    {/* Input Keterangan Proyek */}
                    <FormField label="Keterangan proyek" htmlFor="renewal-project-note">
                        <Input
                            id="renewal-project-note"
                            type="text"
                            size="sm"
                            value={projectNote}
                            onChange={(e) => setProjectNote(e.target.value)}
                            placeholder="Masukkan keterangan proyek"
                            className="bg-white"
                        />
                    </FormField>
                </div>

                <div className="mt-5 flex items-center gap-2.5">
                    <Button variant="white" size="sm" onPress={handleClose}>
                        Batal
                    </Button>
                    <Button variant="coral" size="sm" onPress={handleSubmit}>
                        Kirim
                    </Button>
                </div>
            </div>
        </div>
    );
}
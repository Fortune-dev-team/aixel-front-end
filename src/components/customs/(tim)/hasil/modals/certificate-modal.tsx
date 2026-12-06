"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { CertificateDocument } from "../certificate-document";
import type { CertificateData } from "../interfaces";
import { printCertificateDocument } from "../print-certificate";

interface CertificateModalProps {
    certificate: CertificateData | null;
    onClose: () => void;
}

export function CertificateModal({
    certificate,
    onClose,
}: CertificateModalProps) {
    const certificateRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (!certificate) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [certificate, onClose]);

    if (!certificate) return null;

    const handleDownload = () => {
        if (certificateRef.current) {
            printCertificateDocument(certificateRef.current, certificate);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-sertifikat-title"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-4 shadow-[4px_4px_0_0_#0A0A0A] sm:p-5 print:max-h-none print:overflow-visible"
                onClick={(e) => e.stopPropagation()}
            >
                <CertificateDocument
                    ref={certificateRef}
                    certificate={certificate}
                    titleId="modal-sertifikat-title"
                />

                {/* Tombol Bawah Modal */}
                <div className="mt-4 flex items-center gap-2.5">
                    <Button variant="white" size="sm" onPress={onClose}>
                        Tutup
                    </Button>
                    <Button variant="coral" size="sm" onPress={handleDownload}>
                        Unduh
                    </Button>
                </div>
            </div>
        </div>
    );
}
"use client";

import { AttributeResultCard } from "./cards/attribute-result-card";
import { CertificateModal } from "./modals/certificate-modal";
import { useHasil } from "./use-hasil";
import { HasilHeader } from "./widgets/hasil-header";

export function HasilContent() {
    const {
        results,
        activeCertificate,
        setActiveCertificate,
    } = useHasil();

    // Hanya tampilkan atribut yang sudah lulus
    // dan memiliki sertifikat.
    const certificates = results.filter(
        (item) => item.status === "passed" && item.certificate
    );

    return (
        <div className="w-full">
            <HasilHeader />

            {certificates.length > 0 ? (
                <div className="space-y-4">
                    {certificates.map((item) => (
                        <AttributeResultCard
                            key={item.id}
                            item={item}
                            onOpenCertificate={setActiveCertificate}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border-2 border-dashed border-[#0A0A0A]/40 bg-[#FDFCFA] p-8 text-center">
                    <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                        Belum ada sertifikat
                    </h2>
                    <p className="mt-1 font-sans text-xs text-[#6B6B6B]">
                        Sertifikat akan muncul setelah Anda lulus wawancara Level 3.
                    </p>
                </div>
            )}

            <CertificateModal
                certificate={activeCertificate}
                onClose={() => setActiveCertificate(null)}
            />
        </div>
    );
}
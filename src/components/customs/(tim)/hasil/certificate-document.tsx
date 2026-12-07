import * as React from "react";
import type { CertificateData } from "./interfaces";

const CHECKERBOARD_CELLS = Array.from({ length: 100 }, (_, index) => index);

interface CertificateDocumentProps {
    certificate: CertificateData;
    titleId?: string;
}

export const CertificateDocument = React.forwardRef<
    HTMLDivElement,
    CertificateDocumentProps
>((props, ref) => {
    const { certificate, titleId } = props;

    return (
        <div ref={ref} className="certificate-frame">
            <div className="certificate-document overflow-hidden bg-[#FDFCFA]">
                <div className="certificate-content">
                    <div className="certificate-header">
                        <div className="certificate-brand select-none">
                            <svg
                                aria-hidden="true"
                                className="shrink-0"
                                style={{ width: "1.9em", height: "1.9em" }}
                                viewBox="0 0 32 32"
                            >
                                <rect
                                    x="2"
                                    y="2"
                                    width="9"
                                    height="9"
                                    rx="2"
                                    fill="#0A0A0A"
                                />
                                <rect
                                    x="21"
                                    y="2"
                                    width="9"
                                    height="9"
                                    rx="2"
                                    fill="#0A0A0A"
                                />
                                <rect
                                    x="11.5"
                                    y="11.5"
                                    width="9"
                                    height="9"
                                    rx="2"
                                    fill="#FF4D2D"
                                />
                                <rect
                                    x="2"
                                    y="21"
                                    width="9"
                                    height="9"
                                    rx="2"
                                    fill="#0A0A0A"
                                />
                                <rect
                                    x="21"
                                    y="21"
                                    width="9"
                                    height="9"
                                    rx="2"
                                    fill="#0A0A0A"
                                />
                            </svg>
                            <span className="font-heading font-extrabold tracking-tight text-[#0A0A0A]">
                            Aixel
                            </span>
                        </div>

                        <div className="certificate-number text-right">
                            <p className="certificate-number-label font-sans text-[#6B6B6B]">
                            No. Sertifikat
                            </p>
                            <p className="certificate-number-value font-mono font-bold text-[#0A0A0A]">
                                {certificate.certificateNumber}
                            </p>
                        </div>
                    </div>

                    <div className="certificate-heading-block">
                        <h2
                            id={titleId}
                            className="certificate-title font-heading font-extrabold tracking-tight text-[#0A0A0A]"
                        >
                        Sertifikat Atribut
                        </h2>

                        <p className="certificate-subtitle font-sans text-[#6B6B6B]">
                        diberikan kepada
                        </p>

                        <p className="certificate-recipient font-heading font-extrabold text-[#0A0A0A]">
                            {certificate.recipientName}
                        </p>

                        <p className="certificate-body font-sans text-[#6B6B6B]">
                        telah dinyatakan memiliki atribut
                        </p>

                        <div className="certificate-attribute-row">
                            <span className="certificate-attribute-badge font-mono font-bold text-[#0A0A0A]">
                                {certificate.attributeTitle}
                            </span>

                            <svg
                                aria-hidden="true"
                                className="shrink-0"
                                style={{ width: "3.9em", height: "3.9em" }}
                                viewBox="0 0 32 32"
                            >
                                <circle
                                    cx="16"
                                    cy="16"
                                    r="13"
                                    fill="#FF4D2D"
                                    stroke="#0A0A0A"
                                    strokeWidth="2"
                                />
                                <path
                                    d="m10 16 4 4 8-9"
                                    fill="none"
                                    stroke="#0A0A0A"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2.8"
                                />
                            </svg>
                        </div>
                    </div>

                    <div className="certificate-metadata">
                        <div className="certificate-metadata-item">
                            <p className="certificate-metadata-label font-sans text-[#6B6B6B]">
                            Disetujui mentor
                            </p>
                            <p className="certificate-metadata-value font-mono font-bold text-[#0A0A0A]">
                                {certificate.mentorName}
                            </p>
                        </div>
                        <div className="certificate-metadata-item">
                            <p className="certificate-metadata-label font-sans text-[#6B6B6B]">
                            Tanggal lulus
                            </p>
                            <p className="certificate-metadata-value font-mono font-bold text-[#0A0A0A]">
                                {certificate.passedDate}
                            </p>
                        </div>
                        <div className="certificate-metadata-item">
                            <p className="certificate-metadata-label font-sans text-[#6B6B6B]">
                            Berlaku sampai
                            </p>
                            <p className="certificate-metadata-value font-mono font-bold text-[#0A0A0A]">
                                {certificate.validUntil}
                            </p>
                        </div>
                    </div>

                    <p className="certificate-validity font-sans text-[#6B6B6B]">
                    Atribut berlaku 12 bulan dan dapat diperpanjang dengan bukti kontribusi proyek nyata.
                    </p>
                </div>

                <div aria-hidden="true" className="certificate-checkerboard">
                    <div className="certificate-checkerboard-row">
                        {CHECKERBOARD_CELLS.map((index) => (
                            <svg
                                key={index}
                                aria-hidden="true"
                                viewBox="0 0 1 1"
                                style={{
                                    flex: "0 0 1em",
                                    width: "1em",
                                    height: "1em",
                                }}
                            >
                                <rect
                                    width="1"
                                    height="1"
                                    fill={
                                        index === 12
                                            ? "#FF4D2D"
                                            : index % 2 === 0
                                                ? "#0A0A0A"
                                                : "#FDFCFA"
                                    }
                                />
                            </svg>
                        ))}
                    </div>
                    <div className="certificate-checkerboard-row">
                        {CHECKERBOARD_CELLS.map((index) => (
                            <svg
                                key={index}
                                aria-hidden="true"
                                viewBox="0 0 1 1"
                                style={{
                                    flex: "0 0 1em",
                                    width: "1em",
                                    height: "1em",
                                }}
                            >
                                <rect
                                    width="1"
                                    height="1"
                                    fill={index % 2 === 0 ? "#FDFCFA" : "#0A0A0A"}
                                />
                            </svg>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
});

CertificateDocument.displayName = "CertificateDocument";

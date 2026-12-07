import type { CertificateData } from "./interfaces";

const CERTIFICATE_PRINT_STYLES = `
    @page {
        size: A4 landscape;
        margin: 8mm;
    }

    html,
    body {
        width: 100%;
        height: 194mm;
        margin: 0 !important;
        padding: 0 !important;
        background: #fff !important;
    }

    body {
        display: flex;
        justify-content: center;
    }

    .certificate-frame {
        width: 281mm !important;
        max-width: none !important;
        margin: 0 auto !important;
    }

    *,
    *::before,
    *::after {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    .certificate-document {
        box-sizing: border-box !important;
        display: grid !important;
        grid-template-rows: minmax(0, 1fr) auto !important;
        width: 281mm !important;
        height: 194mm !important;
        min-height: 194mm !important;
        max-width: none !important;
        aspect-ratio: auto !important;
        margin: 0 auto !important;
        padding: 0 !important;
        overflow: hidden !important;
        border: 0.18em solid #0A0A0A !important;
        border-radius: 0 !important;
        box-shadow: 0.72em 0.72em 0 #0A0A0A !important;
        background: #FDFCFA !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
        break-after: avoid !important;
        page-break-after: avoid !important;
    }

    .certificate-checkerboard {
        height: 2.18em !important;
        min-height: 2.18em !important;
        font-size: inherit !important;
    }
`;

export function printCertificateDocument(
    certificateElement: HTMLElement,
    certificate: CertificateData
) {
    const printFrame = document.createElement("iframe");
    printFrame.setAttribute(
        "title",
        `Cetak sertifikat ${certificate.attributeTitle}`
    );
    printFrame.setAttribute("aria-hidden", "true");
    printFrame.style.cssText =
        "position:fixed;left:-10000px;top:0;width:281mm;height:194mm;border:0;";

    const stylesheets = Array.from(
        document.querySelectorAll('link[rel="stylesheet"], style')
    )
        .map((stylesheet) => stylesheet.outerHTML)
        .join("\n");
    const rootClasses = document.documentElement.className;

    printFrame.srcdoc = `<!doctype html>
        <html class="${rootClasses}">
            <head>
                <meta charset="utf-8" />
                <title></title>
                ${stylesheets}
                <style>${CERTIFICATE_PRINT_STYLES}</style>
            </head>
            <body>${certificateElement.outerHTML}</body>
        </html>`;

    printFrame.onload = async () => {
        const printWindow = printFrame.contentWindow;
        const printDocument = printFrame.contentDocument;

        if (!printWindow || !printDocument) {
            printFrame.remove();
            throw new Error("Unable to open the certificate print document.");
        }

        await printDocument.fonts.ready;
        printDocument.title = `Sertifikat-${certificate.attributeTitle}`;
        printWindow.addEventListener(
            "afterprint",
            () => printFrame.remove(),
            { once: true }
        );
        printWindow.focus();
        printWindow.print();
    };

    document.body.appendChild(printFrame);
}

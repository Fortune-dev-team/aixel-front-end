"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Chip, type ChipVariant } from "@/components/ui/Chip";
import { cn } from "@/lib/utils";
import type { CertificateData } from "../hasil/interfaces";
import { CheckCircle2 } from "lucide-react";
import {
    FieldError,
    Label,
    ListBox,
    Select,
    toast,
    type Key,
} from "@heroui/react";
import {
    LEVEL3_MENTORS,
    LEVEL3_SCHEDULE_SLOTS,
} from "./constants";
import type {
    CourseMentor,
    InterviewBooking,
    InterviewStatus,
} from "./interfaces";
import { useCourseProgress } from "./use-course-progress";
import { CourseHeader } from "./widgets/course-header";
// import { CourseToast } from "./widgets/course-toast";

function getStatusBadge(status: InterviewStatus): { label: string; variant: ChipVariant } | null {
    switch (status) {
        case "waiting":
            return {
                label: "Menunggu",
                variant: "amber",
            };
        case "rejected":
            return {
                label: "Ditolak",
                variant: "red",
            };
        case "scheduled":
            return {
                label: "Dijadwalkan",
                variant: "blue",
            };
        case "passed":
            return {
                label: "Lulus",
                variant: "green",
            };
        default:
            return null;
    }
}

export function Level3Content() {
    const { selectedGoal, updateLevelStatus } = useCourseProgress();

    const [selectedMentor, setSelectedMentor] =
        React.useState<CourseMentor | null>(null);
    const [selectedSlotId, setSelectedSlotId] = React.useState("");
    const [slotError, setSlotError] = React.useState("");
    const [booking, setBooking] = React.useState<InterviewBooking | null>(null);
    const [certificate, setCertificate] =
    React.useState<CertificateData | null>(null);


    const handleOpenScheduleModal = (mentor: CourseMentor) => {
        setSelectedMentor(mentor);
        setSelectedSlotId("");
        setSlotError("");
    };

    const handleCloseScheduleModal = () => {
        setSelectedMentor(null);
        setSelectedSlotId("");
        setSlotError("");
    };

    const handleSelectionChange = (key: Key | null) => {
        setSelectedSlotId(key ? String(key) : "");
        setSlotError("");
    };

    const handleSubmitSchedule = () => {
        if (!selectedMentor) return;

        const selectedSlot = LEVEL3_SCHEDULE_SLOTS.find(
            (slot) => slot.id === selectedSlotId
        );

        if (!selectedSlot) {
            setSlotError("Pilih jadwal wawancara terlebih dahulu.");
            return;
        }

        setBooking({
            mentorId: selectedMentor.id,
            mentorName: selectedMentor.name,
            requestedSchedule: selectedSlot.label,
            rejectReason:
                "Mentor tidak dapat menerima pengajuan. Silakan pilih mentor lain dan ajukan kembali.",
            status: "waiting",
        });
        handleCloseScheduleModal();
        toast.success("Pengajuan terkirim.", {
            timeout: 4000,
        });
    };

    const handleSimulateMentorResponse = (nextStatus: InterviewStatus) => {
        if (!booking) return;

        setBooking({ ...booking, status: nextStatus });

        if (nextStatus === "passed") {
            updateLevelStatus(selectedGoal.id, 3, "passed");

            setCertificate({
                certificateNumber: `AIX-L3-${selectedGoal.id.toUpperCase()}-2026-0001`,
                recipientName: "Alex Santoso",
                attributeTitle: selectedGoal.title,
                mentorName: booking.mentorName,
                passedDate: "06 Des 2026",
                validUntil: "06 Des 2027",
            });
        }
    };

    const handleDownloadCertificate = () => {
        const source = document.getElementById("level3-certificate");
        if (!source) return;

        const previousTitle = document.title;

        // Create an isolated print container.
        const printRoot = document.createElement("div");
        printRoot.id = "level3-print-root";

        // Copy only the certificate.
        printRoot.appendChild(source.cloneNode(true));

        document.body.appendChild(printRoot);
        document.body.classList.add("printing-level3-certificate");

        document.title = `Sertifikat-${certificate?.attributeTitle ?? selectedGoal.title}`;

        const cleanup = () => {
            document.body.classList.remove("printing-level3-certificate");
            printRoot.remove();
            document.title = previousTitle;
        };

        window.addEventListener("afterprint", cleanup, { once: true });

        window.print();
    };
    const badge = booking ? getStatusBadge(booking.status) : null;

    return (
        <div className="w-full">
            <CourseHeader
                title={`Level 3: Wawancara offline · ${selectedGoal.title}`}
                subtitle="Pilih mentor berdasarkan tanggal dan jam, lalu tunggu persetujuan mentor."
                backHref="/team/course"
            />

            {/* State 1: Daftar Mentor */}
            {!booking ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {LEVEL3_MENTORS.map((mentor) => (
                        <div
                            key={mentor.id}
                            className="flex flex-col justify-between rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]"
                        >
                            <div>
                                <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                    {mentor.name}
                                </h2>
                                <p className="mt-1 font-sans text-xs text-[#6B6B6B]">
                                    Mentor {selectedGoal.title} · {mentor.quotaLabel}
                                </p>
                            </div>

                            <div className="mt-4">
                                <Button
                                    variant="coral"
                                    size="sm"
                                    onPress={() => handleOpenScheduleModal(mentor)}
                                >
                                    Pilih mentor
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                /* State 2 - 6: Kartu Status Pengajuan Wawancara */
                <div className="space-y-4">
                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        {booking.status === "passed" ? (
                            <div>
                                <div className="flex justify-end">
                                    {badge && (
                                        <Chip variant={badge.variant} className="shrink-0">
                                            {badge.label}
                                        </Chip>
                                    )}
                                </div>

                                {certificate && (
                                    <div className="mt-4">
                                        {/* Dokumen Sertifikat */}
                                        <div
                                            id="level3-certificate"
                                            className="level3-certificate overflow-hidden rounded-lg border-2 border-[#0A0A0A] bg-[#FDFCFA]"
                                        >
                                            <div className="p-5 sm:p-8">
                                                {/* Header */}
                                                <div className="flex items-start justify-between gap-3">
                                                    <span className="font-heading text-lg font-extrabold">
                                                        Aixel
                                                    </span>

                                                    <div className="text-right">
                                                        <p className="font-sans text-[10px] text-[#6B6B6B]">
                                                            Nomor sertifikat
                                                        </p>
                                                        <p className="font-mono text-xs font-bold">
                                                            {certificate.certificateNumber}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Isi sertifikat */}
                                                <div className="mt-8 text-center">
                                                    <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">
                                                        Sertifikat Atribut
                                                    </p>

                                                    <h2 className="mt-3 font-heading text-xl font-extrabold sm:text-2xl">
                                                        {certificate.recipientName}
                                                    </h2>

                                                    <p className="mt-3 font-sans text-xs text-[#6B6B6B]">
                                                        Telah dinyatakan memiliki atribut
                                                    </p>

                                                    <div className="mx-auto mt-4 max-w-sm rounded-lg border-2 border-[#0A0A0A] bg-white px-5 py-3 shadow-[2px_2px_0_0_#0A0A0A]">
                                                        <p className="font-mono text-base font-bold">
                                                            {certificate.attributeTitle}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Informasi sertifikat */}
                                                <div className="mt-8 grid grid-cols-3 gap-2 border-t border-[#0A0A0A]/20 pt-5 text-center">
                                                    <div>
                                                        <p className="font-sans text-[10px] text-[#6B6B6B]">
                                                            Ditetapkan mentor
                                                        </p>
                                                        <p className="mt-1 font-mono text-[11px] font-bold">
                                                            {certificate.mentorName}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="font-sans text-[10px] text-[#6B6B6B]">
                                                            Tanggal lulus
                                                        </p>
                                                        <p className="mt-1 font-mono text-[11px] font-bold">
                                                            {certificate.passedDate}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="font-sans text-[10px] text-[#6B6B6B]">
                                                            Berlaku sampai
                                                        </p>
                                                        <p className="mt-1 font-mono text-[11px] font-bold">
                                                            {certificate.validUntil}
                                                        </p>
                                                    </div>
                                                </div>

                                                <p className="mt-6 text-center font-sans text-[10px] text-[#6B6B6B]">
                                                    Atribut berlaku 1 tahun dan dapat diperpanjang
                                                    dengan ikut kembali proyek terkait.
                                                </p>
                                            </div>

                                            <div className="h-3 border-t-2 border-[#0A0A0A] bg-[repeating-conic-gradient(#0A0A0A_0%_25%,transparent_0%_50%)] bg-[length:12px_12px]" />
                                        </div>

                                        {/* Tombol unduh */}
                                        <div className="mt-4 flex justify-end print:hidden">
                                            <Button
                                                variant="coral"
                                                size="sm"
                                                onPress={handleDownloadCertificate}
                                            >
                                                Unduh Sertifikat
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                            {booking.mentorName}
                                        </h2>
                                        <p className="mt-1 font-sans text-xs text-[#262626]">
                                            Jadwal yang Anda ajukan: {booking.requestedSchedule}
                                        </p>
                                    </div>

                                    {badge && (
                                        <Chip variant={badge.variant} className="shrink-0">
                                            {badge.label}
                                        </Chip>
                                    )}
                                </div>

                                {booking.status === "waiting" && (
                                    <p className="mt-2 font-sans text-xs text-[#6B6B6B]">
                                        Menunggu jawaban mentor.
                                    </p>
                                )}

                                {booking.status === "rejected" && (
                                    <>
                                        <p className="mt-2 font-sans text-xs text-[#6B6B6B]">
                                            {booking.rejectReason}
                                        </p>
                                        <div className="mt-4">
                                            <Button
                                                variant="coral"
                                                size="sm"
                                                onPress={() => setBooking(null)}
                                            >
                                                Pilih mentor dan ajukan ulang
                                            </Button>
                                        </div>
                                    </>
                                )}

                                {booking.status === "scheduled" && (
                                    <p className="mt-2 font-sans text-xs text-[#6B6B6B]">
                                        Mentor menyetujui jadwal, {booking.requestedSchedule}. Hasil muncul setelah mentor mengisi penilaian.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Simulasi status mentor */}
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-[#0A0A0A]/40 bg-[#FDFCFA] px-3.5 py-2.5">
                        <span className="font-mono text-[11px] font-semibold text-[#525252]">
                            Simulasi respon mentor:
                        </span>
                        {(
                            [
                                { key: "waiting", label: "Menunggu" },
                                { key: "rejected", label: "Ditolak" },
                                { key: "scheduled", label: "Dijadwalkan" },
                                { key: "passed", label: "Lulus" },
                            ] as const
                        ).map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => handleSimulateMentorResponse(item.key)}
                                className={cn(
                                    "cursor-pointer rounded border px-2 py-0.5 font-mono text-[11px] transition-colors",
                                    booking.status === item.key
                                        ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                                        : "border-[#0A0A0A]/30 bg-white text-[#0A0A0A] hover:bg-[#EFEFEB]"
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Modal Pilih Jadwal Wawancara */}
            {selectedMentor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-jadwal-title"
                    onClick={handleCloseScheduleModal}
                >
                    <div
                        className="w-full max-w-md rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[4px_4px_0_0_#0A0A0A]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <h2
                                id="modal-jadwal-title"
                                className="font-mono text-base font-bold text-[#0A0A0A]"
                            >
                                Pilih jadwal wawancara
                            </h2>
                            <button
                                type="button"
                                onClick={handleCloseScheduleModal}
                                aria-label="Tutup modal jadwal"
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

                        <p className="mt-2 font-sans text-xs text-[#404040]">
                            Mengajukan jadwal ke {selectedMentor.name}. Mentor hanya menerima sebelum jam yang diminta.
                        </p>

                        <div className="mt-4">
                            <Select
                                aria-label="Pilih Jadwal"
                                placeholder="Pilih slot jadwal..."
                                selectedKey={selectedSlotId || null}
                                onSelectionChange={handleSelectionChange}
                                isInvalid={Boolean(slotError)}
                                className="flex w-full flex-col gap-1.5"
                            >
                                <Label className="font-mono text-xs font-medium text-[#0A0A0A]">
                                    Pilih Jadwal
                                </Label>

                                <Select.Trigger className="flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] px-3 font-sans text-xs text-[#0A0A0A] outline-none focus-visible:shadow-[2px_2px_0px_#FF5722]">
                                    <Select.Value className="truncate text-left data-[placeholder=true]:text-[#737373]" />
                                    <Select.Indicator className="size-3.5 shrink-0 text-[#0A0A0A]" />
                                </Select.Trigger>

                                <Select.Popover className="z-[60] min-w-[var(--trigger-width)] rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-1 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none">
                                    <ListBox className="flex max-h-56 flex-col gap-0.5 overflow-y-auto outline-none">
                                        {LEVEL3_SCHEDULE_SLOTS.map((slot) => (
                                            <ListBox.Item
                                                key={slot.id}
                                                id={slot.id}
                                                textValue={slot.label}
                                                className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 font-sans text-xs text-[#0A0A0A] outline-none hover:bg-[#EFEFEB] data-[focused=true]:bg-[#EFEFEB] data-[selected=true]:bg-[#FF5722] data-[selected=true]:font-medium data-[selected=true]:text-[#FDFCFA]"
                                            >
                                                {slot.label}
                                                <ListBox.ItemIndicator />
                                            </ListBox.Item>
                                        ))}
                                    </ListBox>
                                </Select.Popover>

                                {slotError && (
                                    <FieldError className="font-sans text-[11px] font-medium text-[#DC2626]">
                                        {slotError}
                                    </FieldError>
                                )}
                            </Select>
                        </div>

                        <div className="mt-5 flex items-center gap-2.5">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={handleCloseScheduleModal}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="coral"
                                size="sm"
                                onPress={handleSubmitSchedule}
                            >
                                Kirim pengajuan
                            </Button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

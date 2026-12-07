"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast as notify } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { Chip, type ChipVariant } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api-endpoints";
import { asRecord, text, unwrapData } from "@/lib/role-data";
import { listMyMentorRequests } from "@/lib/mentor-workflows";
import type {
    CourseMentor,
    InterviewBooking,
    InterviewStatus,
} from "./interfaces";
import { useCourseProgress } from "./use-course-progress";
import { CourseHeader } from "./widgets/course-header";
// import { CourseToast } from "./widgets/course-toast";

function formatIndonesianDateTime(rawValue: string): string {
    if (!rawValue) return "Belum dijadwalkan";
    const parsed = new Date(rawValue);
    if (Number.isNaN(parsed.getTime())) return rawValue;

    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
    ];

    const dayName = days[parsed.getDay()];
    const dateNum = parsed.getDate();
    const monthName = months[parsed.getMonth()];
    const year = parsed.getFullYear();
    const hours = String(parsed.getHours()).padStart(2, "0");
    const minutes = String(parsed.getMinutes()).padStart(2, "0");

    return `${dayName}, ${dateNum} ${monthName} ${year}, ${hours}.${minutes}`;
}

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
        case "reschedule_proposed":
            return {
                label: "Perubahan jadwal",
                variant: "amber",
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
    const router = useRouter();
    const { hasGoal, selectedGoal, updateLevelStatus } = useCourseProgress();

    const [selectedMentor, setSelectedMentor] =
        React.useState<CourseMentor | null>(null);
    const [dateTimeInput, setDateTimeInput] = React.useState("");
    const [booking, setBooking] = React.useState<InterviewBooking | null>(null);
    const [mentors, setMentors] = React.useState<CourseMentor[]>([]);

    const showToast = React.useCallback(
        (type: "success" | "error", message: string) => {
            if (type === "success") {
                notify.success(message, { timeout: 4000 });
            } else {
                notify.danger(message, { timeout: 5000 });
            }
        },
        [],
    );

    const loadBooking = React.useCallback(async (signal?: AbortSignal) => {
        const requests = await listMyMentorRequests(signal);
        const request = requests.find((item) => item.goalId === selectedGoal.id);
        if (!request || request.status === "CANCELLED" || !request.interview) {
            return null;
        }

        const interview = request.interview;
        const mentorSlot = interview.slots.find(
            (slot) => slot.proposerRole === "MENTOR" && slot.status === "PENDING",
        );
        const selectedSlot = interview.slots.find((slot) => slot.status === "SELECTED");
        let evaluation: Record<string, unknown> = {};
        if (interview.status === "COMPLETED") {
            const response = await api.interviews.getEvaluation({
                pathParams: { id: interview.id },
                signal,
            });
            evaluation = asRecord(unwrapData(response));
        }
        const decision = text(evaluation.decision, "").toUpperCase();
        const status: InterviewStatus =
            request.status === "REJECTED" || decision === "NOT_APPROVED" || decision === "FAIL"
                ? "rejected"
                : decision === "APPROVED" || decision === "PASS"
                  ? "passed"
                  : interview.scheduledStart || interview.status === "SCHEDULED"
                    ? "scheduled"
                    : mentorSlot
                      ? "reschedule_proposed"
                      : "waiting";
        const requestedSlot =
            selectedSlot ??
            interview.slots.find((slot) => slot.proposerRole === "TEAM") ??
            interview.slots[0];
        const nextBooking: InterviewBooking = {
            requestId: request.id,
            interviewId: interview.id,
            mentorId: request.mentorId,
            mentorName: text(request.mentor?.fullName, "Mentor"),
            requestedSchedule: formatIndonesianDateTime(
                interview.scheduledStart ?? requestedSlot?.startAt ?? "",
            ),
            proposedSchedule: mentorSlot
                ? formatIndonesianDateTime(mentorSlot.startAt)
                : undefined,
            proposedSlotId: mentorSlot?.id,
            rejectReason: text(
                request.rejectionReason,
                text(evaluation.notes, text(evaluation.improvementNotes, "")),
            ),
            status,
        };
        if (status === "passed") updateLevelStatus(selectedGoal.id, 3, "passed");
        return nextBooking;
    }, [selectedGoal.id, updateLevelStatus]);

    const refreshBooking = React.useCallback(async (signal?: AbortSignal) => {
        setBooking(await loadBooking(signal));
    }, [loadBooking]);

    React.useEffect(() => {
        if (!selectedGoal.id) return;
        const controller = new AbortController();
        void api.mentor.listForGoal<{
            data: Array<{
                id: string;
                fullName: string;
                attribute?: { name?: string | null };
                capacity?: { activeMentees: number; maximum: number };
            }>;
        }>({ pathParams: { goalId: selectedGoal.id }, signal: controller.signal })
            .then(({ data }) => setMentors(data.map((mentor) => ({
                id: mentor.id,
                name: mentor.fullName,
                roleLabel: `Mentor ${mentor.attribute?.name ?? selectedGoal.title}`,
                quotaLabel: `${mentor.capacity?.activeMentees ?? 0}/${mentor.capacity?.maximum ?? 0} mentee`,
            }))))
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    showToast(
                        "error",
                        error instanceof Error ? error.message : "Gagal memuat mentor.",
                    );
                }
            })
        return () => controller.abort();
    }, [selectedGoal.id, selectedGoal.title, showToast]);

    React.useEffect(() => {
        if (!selectedGoal.id) return;
        const controller = new AbortController();
        void loadBooking(controller.signal).then((nextBooking) => {
            if (!controller.signal.aborted) setBooking(nextBooking);
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                showToast(
                    "error",
                    error instanceof Error ? error.message : "Gagal memuat permintaan wawancara.",
                );
            }
        });
        return () => controller.abort();
    }, [loadBooking, selectedGoal.id, showToast]);

    const handleOpenScheduleModal = (mentor: CourseMentor) => {
        setSelectedMentor(mentor);
    };

    const handleSubmitSchedule = async () => {
        if (!selectedMentor) return;

        if (!dateTimeInput.trim()) {
            showToast("error", "Pilih tanggal dan jam terlebih dahulu.");
            return;
        }

        try {
            const startAt = new Date(dateTimeInput);
            if (Number.isNaN(startAt.getTime()) || startAt.getTime() <= Date.now()) {
                throw new Error("Jadwal wawancara harus berupa waktu mendatang yang valid.");
            }
            const endAt = new Date(startAt.getTime() + 60 * 60 * 1000);
            if (booking?.status === "reschedule_proposed") {
                await api.interviews.proposeAlternativeSlot({
                    pathParams: { id: booking.interviewId },
                    body: {
                        slot: {
                            startAt: startAt.toISOString(),
                            endAt: endAt.toISOString(),
                        },
                    },
                });
            } else {
                await api.mentoring.createRequest({
                    pathParams: { goalId: selectedGoal.id },
                    headers: { "Idempotency-Key": crypto.randomUUID() },
                    body: {
                        mentorId: selectedMentor.id,
                        slots: [{ startAt: startAt.toISOString(), endAt: endAt.toISOString() }],
                    },
                });
            }
            await refreshBooking();
            setSelectedMentor(null);
            setDateTimeInput("");
            showToast("success", "Pengajuan terkirim.");
        } catch (error) {
            showToast(
                "error",
                error instanceof Error ? error.message : "Gagal mengirim pengajuan.",
            );
        }
    };

    const handleAcceptProposedSchedule = async () => {
        if (!booking?.proposedSlotId) {
            showToast("error", "Slot jadwal yang diajukan mentor tidak tersedia.");
            return;
        }
        try {
            await api.interviews.selectMemberSlot({
                pathParams: {
                    id: booking.interviewId,
                    slotId: booking.proposedSlotId,
                },
            });
            await refreshBooking();
            showToast("success", "Jadwal wawancara disetujui.");
        } catch (error) {
            showToast(
                "error",
                error instanceof Error ? error.message : "Gagal menyetujui jadwal.",
            );
        }
    };

    const handleOpenRescheduleFromProposal = () => {
        if (!booking) return;
        setSelectedMentor(
            mentors.find((mentor) => mentor.id === booking.mentorId) ?? {
                id: booking.mentorId,
                name: booking.mentorName,
                roleLabel: "",
                quotaLabel: "",
            },
        );
    };

    const badge = booking ? getStatusBadge(booking.status) : null;

    if (!hasGoal || !selectedGoal.id) {
        return (
            <div className="w-full">
                <CourseHeader
                    title="Level 3: Wawancara offline"
                    subtitle="Pilih goal aktif untuk melihat mentor dan jadwal wawancara."
                    backHref="/team/course"
                />
                <EmptyState message="Belum ada goal aktif untuk Level 3." />
            </div>
        );
    }

    return (
        <div className="w-full">
            <CourseHeader
                title={`Level 3: Wawancara offline · ${selectedGoal.title}`}
                subtitle="Pilih mentor berdasarkan tanggal dan jam, lalu tunggu persetujuan mentor."
                backHref="/team/course"
            />

            {/* State 1: Daftar Mentor */}
            {!booking ? (
                mentors.length === 0 ? (
                    <EmptyState message="Belum ada mentor yang tersedia untuk goal ini." />
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {mentors.map((mentor) => (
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
                )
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

                                <div className="py-6 text-center">
                                    <p className="font-sans text-xs text-[#6B6B6B] sm:text-sm">
                                        Level 3 sudah lulus. Sertifikat ada di halaman Hasil.
                                    </p>
                                    <div className="mt-4 flex justify-center">
                                        <Button
                                            variant="coral"
                                            size="sm"
                                            onPress={() => router.push("/team/hasil")}
                                        >
                                            Lihat hasil
                                        </Button>
                                    </div>
                                </div>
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

                                {booking.status === "reschedule_proposed" && (
                                    <>
                                        <p className="mt-2 font-sans text-xs text-[#6B6B6B]">
                                            Mentor tidak bisa pada jadwal tersebut dan mengajukan perubahan ke{" "}
                                            {booking.proposedSchedule}.
                                        </p>
                                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                                            <Button
                                                variant="green"
                                                size="sm"
                                                onPress={handleAcceptProposedSchedule}
                                            >
                                                Terima jadwal baru
                                            </Button>
                                            <Button
                                                variant="white"
                                                size="sm"
                                                onPress={handleOpenRescheduleFromProposal}
                                            >
                                                Ubah jadwal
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

                </div>
            )}

            {/* Modal Pilih Jadwal Wawancara */}
            {selectedMentor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-jadwal-title"
                    onClick={() => setSelectedMentor(null)}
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
                                onClick={() => setSelectedMentor(null)}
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
                            <FormField label="Tanggal dan jam" htmlFor="jadwal-datetime">
                                <Input
                                    id="jadwal-datetime"
                                    type="datetime-local"
                                    size="sm"
                                    value={dateTimeInput}
                                    onChange={(e) => setDateTimeInput(e.target.value)}
                                    className="bg-white"
                                />
                            </FormField>
                        </div>

                        <div className="mt-5 flex items-center gap-2.5">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => setSelectedMentor(null)}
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

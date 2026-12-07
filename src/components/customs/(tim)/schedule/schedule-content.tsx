"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { listMyMentorRequests, formatMentorDateTime } from "@/lib/mentor-workflows"
import { ScheduleCard } from "./cards/schedule-card";
import { ScheduleHeader } from "./widgets/schedule-header";

export function ScheduleContent() {
    const [items, setItems] = React.useState<{
        id: string;
        goalCategory: string;
        mentorName: string;
        scheduledAt: string;
        status: "scheduled" | "waiting" | "reschedule_proposed" | "rejected";
    }[]>([])

    React.useEffect(() => {
        const controller = new AbortController()
        void listMyMentorRequests(controller.signal)
            .then((requests) => {
                if (controller.signal.aborted) return;
                setItems(requests.flatMap((request) => {
                    if (!request.interview || request.status === "CANCELLED") return [];
                    const mentorSlot = request.interview.slots.find(
                        (slot) => slot.proposerRole === "MENTOR" && slot.status === "PENDING",
                    );
                    const selectedSlot = request.interview.slots.find(
                        (slot) => slot.status === "SELECTED",
                    );
                    const status =
                        request.status === "REJECTED"
                            ? "rejected"
                            : request.interview.scheduledStart
                              ? "scheduled"
                              : mentorSlot
                                ? "reschedule_proposed"
                                : "waiting";
                    return [{
                        id: request.interview.id,
                        goalCategory: request.attribute?.name ?? "Atribut",
                        mentorName: request.mentor?.fullName ?? "Mentor",
                        scheduledAt: formatMentorDateTime(
                            request.interview.scheduledStart ??
                                selectedSlot?.startAt ??
                                mentorSlot?.startAt ??
                                request.interview.slots[0]?.startAt,
                        ),
                        status,
                    }];
                }));
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    toast.danger(
                        error instanceof Error ? `Gagal memuat jadwal: ${error.message}` : "Gagal memuat jadwal.",
                        { timeout: 5000 },
                    );
                }
            })
        return () => controller.abort()
    }, [])

    return (
        <div className="w-full">
            <ScheduleHeader />

            <div className="space-y-4">
                {items.map((item) => (
                    <ScheduleCard key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
}

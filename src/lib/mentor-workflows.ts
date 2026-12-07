import { api } from "./api-endpoints";

export interface InterviewSlotRecord {
    id: string;
    interviewId: string;
    proposedBy: string;
    proposerRole: "TEAM" | "MENTOR";
    startAt: string;
    endAt: string;
    status: string;
}

export interface MentorInterviewRecord {
    id: string;
    status: string;
    scheduledStart: string | null;
    scheduledEnd: string | null;
    slots: InterviewSlotRecord[];
}

export interface MentorRequestRecord {
    id: string;
    goalId: string;
    goalLevelProgressId: string | null;
    attributeId: string;
    menteeId: string;
    mentorId: string;
    roundNumber: number;
    status: string;
    message: string | null;
    rejectionReason: string | null;
    createdAt: string;
    mentee: { id: string; fullName: string | null } | null;
    mentor: { id: string; fullName: string | null } | null;
    attribute: { id: string; name: string | null } | null;
    interview: MentorInterviewRecord | null;
}

export async function listMentorInbox(
    status?: string,
    signal?: AbortSignal,
): Promise<MentorRequestRecord[]> {
    return api.mentoring.listMentorInbox<MentorRequestRecord[]>({
        query: status ? { status } : undefined,
        signal,
    });
}

export async function listMyMentorRequests(
    signal?: AbortSignal,
): Promise<MentorRequestRecord[]> {
    return api.mentoring.listMyRequests<MentorRequestRecord[]>({ signal });
}

export function formatMentorDateTime(value: string | null | undefined): string {
    if (!value) return "Belum dijadwalkan";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Jadwal tidak valid";
    return new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

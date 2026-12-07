import { api } from "./api-endpoints";

type JsonRecord = Record<string, unknown>;

export function asRecord(value: unknown): JsonRecord {
    return typeof value === "object" && value !== null ? value as JsonRecord : {};
}

export function asArray<T = JsonRecord>(value: unknown): T[] {
    if (Array.isArray(value)) return value as T[];
    const record = asRecord(value);
    if (Array.isArray(record.data)) return record.data as T[];
    if (Array.isArray(record.items)) return record.items as T[];
    return [];
}

export function unwrapData(value: unknown): unknown {
    const record = asRecord(value);
    return record.data ?? value;
}

export function text(value: unknown, fallback = "-"): string {
    return typeof value === "string" && value.trim() ? value : fallback;
}

export function dateText(value: unknown, fallback = "-"): string {
    if (!value) return fallback;
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return fallback;
    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function dateTimeText(value: unknown, fallback = "Belum dijadwalkan"): string {
    if (!value) return fallback;
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return fallback;
    return new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

export function numberValue(value: unknown, fallback = 0): number {
    const number = typeof value === "number" ? value : Number(value);
    return Number.isFinite(number) ? number : fallback;
}

export interface ApiGoal {
    id?: string;
    status?: string;
    attribute?: { id?: string; code?: string; name?: string };
    levels?: Array<{
        id?: string;
        status?: string;
        best_score?: number | null;
        level?: { id?: string; level_number?: number; title?: string };
    }>;
}

export interface ApiMemberAttribute {
    id?: string;
    status?: string;
    origin?: string;
    achieved_at?: string | null;
    expires_at?: string | null;
    is_expired?: boolean;
    is_accepting_mentees?: boolean;
    mentor_invitation_status?: string;
    mentor_status_reason?: string | null;
    attribute?: { id?: string; code?: string; name?: string } | null;
}

export async function getTeamGoals(signal?: AbortSignal): Promise<ApiGoal[]> {
    return asArray<ApiGoal>(await api.goals.list({ signal }));
}

export async function getTeamAttributes(signal?: AbortSignal): Promise<JsonRecord[]> {
    return asArray<JsonRecord>(await api.attributes.list({ signal }));
}

export async function getTeamMemberAttributes(signal?: AbortSignal): Promise<ApiMemberAttribute[]> {
    return asArray<ApiMemberAttribute>(await api.memberAttributes.getMyAttributes({ signal }));
}

export async function getTeamProfile(signal?: AbortSignal): Promise<JsonRecord> {
    return asRecord(await api.profile.getMyProfile({ signal }));
}

export async function getNotifications(signal?: AbortSignal): Promise<JsonRecord[]> {
    return asArray<JsonRecord>(await api.notifications.findAll({
        query: { page: 1, limit: 100 },
        signal,
    }));
}

export async function getUnreadNotificationCount(signal?: AbortSignal): Promise<number> {
    const response = asRecord(await api.notifications.getUnreadCount({ signal }));
    return numberValue(response.unread_count);
}

export function mapNotification(value: JsonRecord) {
    return {
        id: text(value.id, crypto.randomUUID()),
        pesan: text(value.body, text(value.title, "Notifikasi")),
        waktu: dateTimeText(value.created_at, "Baru saja"),
        isRead: Boolean(value.read_at),
    };
}

export function mapGoalAttribute(value: ApiGoal) {
    const attribute = value.attribute ?? {};
    return {
        id: text(attribute.id, text(value.id, "unknown")),
        title: text(attribute.name, "Atribut"),
        category: text(attribute.code, "Kompetensi"),
    };
}

export function mapGoalLevelStatus(status: unknown): "locked" | "active" | "in_progress" | "passed" {
    const normalized = text(status, "LOCKED").toUpperCase();
    if (["PASSED", "COMPLETED", "LULUS"].includes(normalized)) return "passed";
    if (["IN_PROGRESS", "IN PROGRESS"].includes(normalized)) return "in_progress";
    if (["ACTIVE", "UNLOCKED", "OPEN", "TERBUKA"].includes(normalized)) return "active";
    return "locked";
}

export function mapMemberAttribute(value: ApiMemberAttribute) {
    const attribute = value.attribute ?? {};
    return {
        id: text(value.id, crypto.randomUUID()),
        attribute: text(attribute.name, "Atribut"),
        source: text(value.origin, "Sumber tidak tersedia"),
        passedDate: dateText(value.achieved_at),
        approvedBy: "Mentor",
        expiresAt: dateText(value.expires_at),
        status: value.is_expired ? "Kadaluarsa" as const : "Aktif" as const,
    };
}

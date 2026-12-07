import { ApiError } from "./api-client";

export function reportAdminApiError(error: unknown): void {
    const message =
        error instanceof ApiError || error instanceof Error
            ? error.message
            : "Permintaan admin gagal.";

    if (typeof window !== "undefined") {
        window.alert(message);
    }
}

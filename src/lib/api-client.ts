const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

const ACCESS_TOKEN_KEY = "aixel.accessToken";
const AUTH_USER_KEY = "aixel.user";

export interface AuthUser {
    id: string;
    fullName: string;
    email: string;
    role: "ADMIN" | "TEAM" | "MENTOR";
}

export interface AuthResponse {
    accessToken: string;
    user: AuthUser;
}

function normalizeAuthUser(value: unknown): AuthUser {
    const payload =
        typeof value === "object" && value !== null && "data" in value
            ? (value as { data: unknown }).data
            : value;
    if (typeof payload !== "object" || payload === null) {
        throw new ApiError("Respons pengguna dari API tidak valid.", 502, value);
    }

    const user = payload as Record<string, unknown>;
    const roleValue =
        typeof user.role === "string" ? user.role.trim().toLowerCase() : "";
    const role =
        roleValue === "admin"
            ? "ADMIN"
            : roleValue === "team" || roleValue === "tim"
              ? "TEAM"
              : roleValue === "mentor"
                ? "MENTOR"
                : null;

    if (
        typeof user.id !== "string" ||
        typeof user.fullName !== "string" ||
        typeof user.email !== "string" ||
        role === null
    ) {
        throw new ApiError("Respons pengguna dari API tidak valid.", 502, value);
    }

    return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role,
    };
}

function normalizeAuthResponse(value: unknown): AuthResponse {
    const payload =
        typeof value === "object" && value !== null && "data" in value
            ? (value as { data: unknown }).data
            : value;
    if (typeof payload !== "object" || payload === null) {
        throw new ApiError("Respons autentikasi dari API tidak valid.", 502, value);
    }

    const response = payload as Record<string, unknown>;
    if (typeof response.accessToken !== "string") {
        throw new ApiError("Token autentikasi dari API tidak valid.", 502, value);
    }

    return {
        accessToken: response.accessToken,
        user: normalizeAuthUser(response.user),
    };
}

export interface ApiOptions {
    pathParams?: Record<string, string | number>;
    query?: Record<string, string | number | boolean | null | undefined>;
    body?: unknown;
    headers?: Record<string, string>;
    signal?: AbortSignal;
    responseType?: "json" | "text" | "blob";
}

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly details?: unknown,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

export function getAccessToken(): string | null {
    return typeof window === "undefined"
        ? null
        : window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
    if (typeof window === "undefined") return null;

    const storedUser = window.localStorage.getItem(AUTH_USER_KEY);
    if (!storedUser) return null;

    try {
        return JSON.parse(storedUser) as AuthUser;
    } catch {
        window.localStorage.removeItem(AUTH_USER_KEY);
        return null;
    }
}

export function clearAuthSession(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_USER_KEY);
}

function storeAuthSession(response: AuthResponse): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, response.accessToken);
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.user));
}

function buildUrl(
    path: string,
    pathParams: ApiOptions["pathParams"],
    query: ApiOptions["query"],
): string {
    const resolvedPath = path.replace(/\{([^}]+)\}/g, (match, key: string) => {
        const value = pathParams?.[key];
        if (value === undefined) {
            throw new Error(`Missing API path parameter: ${key}`);
        }
        return encodeURIComponent(String(value));
    });

    const url = new URL(
        `${API_BASE_URL.replace(/\/+$/, "")}${resolvedPath}`,
        typeof window === "undefined" ? "http://localhost" : window.location.origin,
    );

    for (const [key, value] of Object.entries(query ?? {})) {
        if (value !== undefined && value !== null) {
            url.searchParams.set(key, String(value));
        }
    }

    return url.toString();
}

async function requestApi<T>(
    method: string,
    path: string,
    options: ApiOptions = {},
): Promise<T> {
    const headers = new Headers();
    for (const [name, value] of Object.entries(options.headers ?? {})) {
        headers.set(name, value);
    }
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const bodyIsFormData =
        typeof FormData !== "undefined" && options.body instanceof FormData;
    let body: BodyInit | undefined;
    if (options.body !== undefined) {
        if (bodyIsFormData) {
            body = options.body as FormData;
        } else {
            headers.set("Content-Type", "application/json");
            body = JSON.stringify(options.body);
        }
    }

    const response = await fetch(
        buildUrl(path, options.pathParams, options.query),
        {
            method,
            headers,
            body,
            credentials: "include",
            signal: options.signal,
        },
    );

    if (response.status === 204) return undefined as T;

    const contentType = response.headers.get("content-type") ?? "";
    const responseType =
        options.responseType ??
        (contentType.includes("application/json") ? "json" : "text");
    const result: unknown =
        responseType === "blob"
            ? await response.blob()
            : responseType === "json"
              ? await response.json()
              : await response.text();

    if (!response.ok) {
        const errorBody =
            typeof result === "object" && result !== null
                ? (result as { message?: unknown; error?: unknown })
                : undefined;
        const message = Array.isArray(errorBody?.message)
            ? errorBody.message.join(", ")
            : typeof errorBody?.message === "string"
              ? errorBody.message
              : typeof errorBody?.error === "string"
                ? errorBody.error
                : `API request failed with status ${response.status}`;
        throw new ApiError(message, response.status, result);
    }

    return result as T;
}

type Endpoint = <T = unknown>(options?: ApiOptions) => Promise<T>;

export function endpoint(
    method: string,
    path: string,
    responseType?: ApiOptions["responseType"],
): Endpoint {
    return <T = unknown>(options: ApiOptions = {}) =>
        requestApi<T>(method, path, {
            ...options,
            responseType: options.responseType ?? responseType,
        });
}

export const authApi = {
    async login(body: { email: string; password: string }): Promise<AuthResponse> {
        const result = await requestApi<unknown>("POST", "/auth/login", {
            body,
        });
        const response = normalizeAuthResponse(result);
        storeAuthSession(response);
        return response;
    },
    async register(body: {
        fullName: string;
        email: string;
        password: string;
        confirmPassword: string;
    }): Promise<AuthResponse> {
        const result = await requestApi<unknown>("POST", "/auth/register", {
            body,
        });
        const response = normalizeAuthResponse(result);
        storeAuthSession(response);
        return response;
    },
    me(): Promise<AuthUser> {
        return requestApi<unknown>("GET", "/auth/me").then(normalizeAuthUser);
    },
    logout: clearAuthSession,
};

export { requestApi };


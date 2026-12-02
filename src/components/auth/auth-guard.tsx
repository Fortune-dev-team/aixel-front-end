"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
    ApiError,
    authApi,
    clearAuthSession,
    getAccessToken,
    type AuthUser,
} from "@/lib/api-client";

type Role = AuthUser["role"];

export const ADMIN_ROLES: Role[] = ["ADMIN"];
export const TEAM_ROLES: Role[] = ["TEAM", "MENTOR"];

const ROLE_HOME: Record<Role, string> = {
    ADMIN: "/admin/dashboard",
    TEAM: "/team/dashboard",
    MENTOR: "/team/permintaan",
};

export function AuthGuard({
    allowedRoles,
    children,
}: {
    allowedRoles: Role[];
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [state, setState] = React.useState<"checking" | "ready" | "error">(
        "checking",
    );
    const [errorMessage, setErrorMessage] = React.useState("");

    React.useEffect(() => {
        let isCurrent = true;

        if (!getAccessToken()) {
            router.replace("/login");
            return () => {
                isCurrent = false;
            };
        }

        authApi
            .me()
            .then((user) => {
                if (!isCurrent) return;
                if (!allowedRoles.includes(user.role)) {
                    router.replace(ROLE_HOME[user.role]);
                    return;
                }
                setState("ready");
            })
            .catch((cause: unknown) => {
                if (!isCurrent) return;
                if (cause instanceof ApiError && cause.status === 401) {
                    clearAuthSession();
                    router.replace("/login");
                    return;
                }
                setErrorMessage(
                    cause instanceof Error
                        ? cause.message
                        : "Tidak dapat memverifikasi sesi pengguna.",
                );
                setState("error");
            });

        return () => {
            isCurrent = false;
        };
    }, [allowedRoles, router]);

    if (state === "ready") return children;

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#F5F5F2] p-6">
            {state === "error" ? (
                <section role="alert" className="max-w-md text-center">
                    <h1 className="font-mono text-lg font-bold">Sesi belum dapat diverifikasi</h1>
                    <p className="mt-2 text-sm text-zinc-600">{errorMessage}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-4 rounded-md border border-black bg-white px-4 py-2 text-sm font-semibold"
                    >
                        Coba lagi
                    </button>
                </section>
            ) : (
                <p role="status" className="text-sm text-zinc-600">
                    Memverifikasi sesi...
                </p>
            )}
        </main>
    );
}

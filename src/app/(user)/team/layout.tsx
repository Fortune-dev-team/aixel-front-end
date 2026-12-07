"use client";

import * as React from "react"
import { useRouter } from "next/navigation"
import { Toast } from "@heroui/react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TeamSidebar } from "@/components/layout/team/team-sidebar"
import { TeamTopbar } from "@/components/layout/team/team-topbar"
import { CustomToast } from "@/components/ui/Toast"
import { AuthGuard, TEAM_ROLES } from "@/components/auth/auth-guard"
import { authApi } from "@/lib/api-client"
import { TeamStateProvider } from "@/components/layout/team/team-state-context"

export default function TeamLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();

    return (
        <AuthGuard allowedRoles={TEAM_ROLES}>
            <SidebarProvider className="min-h-screen w-full bg-[#F5F5F2] text-[#0A0A0A]">
                <Toast.Provider placement="bottom end" maxVisibleToasts={3}>
                    {({ toast: item }) => <CustomToast toast={item} />}
                </Toast.Provider>

                <TeamSidebar
                    onLogout={() => {
                        authApi.logout()
                        router.replace("/login")
                    }}
                />
                <TeamStateProvider>
                    <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8">{children}</main>
                </TeamStateProvider>
                <SidebarInset className="flex min-w-0 flex-1 flex-col bg-[#F5F5F2]">
                    <TeamTopbar userName="Alex" notificationCount={2} />
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    )
}
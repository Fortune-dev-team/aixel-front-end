"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Toast } from "@heroui/react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AdminSidebar } from "@/components/layout/admin/admin-sidebar"
import { AdminTopbar } from "@/components/layout/admin/admin-topbar"
import { AuthGuard, ADMIN_ROLES } from "@/components/auth/auth-guard"
import { authApi } from "@/lib/api-client"
import { CustomToast } from "@/components/ui/Toast"

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()

    return (
        <AuthGuard allowedRoles={ADMIN_ROLES}>
            <SidebarProvider className="min-h-screen w-full bg-[#F5F5F2] text-[#0A0A0A]">
                <AdminSidebar
                    onLogout={() => {
                        authApi.logout()
                        router.replace("/login")
                    }}
                />
        <SidebarProvider className="min-h-screen w-full bg-[#F5F5F2] text-[#0A0A0A]">
            <Toast.Provider placement="bottom end" maxVisibleToasts={3}>
                {({ toast: item }) => <CustomToast toast={item} />}
            </Toast.Provider>

            <AdminSidebar onLogout={() => router.push("/login")} />

                <SidebarInset className="flex min-w-0 flex-1 flex-col bg-[#F5F5F2]">
                    <AdminTopbar userName="Admin Aixel" notificationCount={2} />
                    <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8">{children}</main>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    )
}

"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { NotifikasiItemCard } from "@/components/customs/(tim)/notification/cards/notification-item-card";
import { EmptyNotifikasiCard } from "@/components/customs/(tim)/notification/cards/empty-card";
import type { NotifikasiItem } from "@/components/customs/(tim)/notification/interfaces";
import { api } from "@/lib/api";
import { getNotifications, mapNotification } from "@/lib/role-data";

export function AdminNotifikasiContent() {
    const [items, setItems] = React.useState<NotifikasiItem[]>([]);

    React.useEffect(() => {
        const controller = new AbortController();
        void getNotifications(controller.signal)
            .then((notifications) => {
                if (!controller.signal.aborted) {
                    setItems(notifications.map(mapNotification));
                }
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    toast.danger(error instanceof Error ? error.message : "Gagal memuat notifikasi.", { timeout: 4000 });
                }
            });
        return () => controller.abort();
    }, []);

    const handleDismiss = async (id: string) => {
        try {
            await api.notifications.markAsRead({ pathParams: { id } });
        } catch (error) {
            toast.danger(error instanceof Error ? error.message : "Gagal memperbarui notifikasi.", { timeout: 4000 });
            return;
        }
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    const handleMarkAllRead = async () => {
        try {
            await api.notifications.markAllAsRead();
        } catch (error) {
            toast.danger(error instanceof Error ? error.message : "Gagal memperbarui notifikasi.", { timeout: 4000 });
            return;
        }
        setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
        toast.success("Semua notifikasi ditandai sudah dibaca.", { timeout: 4000 });
    };

    return (
        <div className="mx-auto flex w-full max-w-full flex-col gap-6">
            <div>
                <h1 className="font-mono text-2xl font-black tracking-tight text-black">
                    Notifikasi
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Permintaan mentor yang tertunda, pengajuan perpanjangan, dan pembaruan rubrik.
                </p>
            </div>

            {items.length === 0 ? (
                <EmptyNotifikasiCard />
            ) : (
                <div className="flex w-full flex-col gap-4">
                    <div className="flex w-full flex-col gap-2.5">
                        {items.map((item) => (
                            <NotifikasiItemCard
                                key={item.id}
                                item={item}
                                onDismiss={handleDismiss}
                            />
                        ))}
                    </div>

                    <div>
                        <Button variant="white" size="sm" onPress={handleMarkAllRead}>
                            Tandai semua sudah dibaca
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

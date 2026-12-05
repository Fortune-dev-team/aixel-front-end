"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { NotifikasiItemCard } from "@/components/customs/(tim)/notification/cards/notification-item-card";
import { EmptyNotifikasiCard } from "@/components/customs/(tim)/notification/cards/empty-card";
import type { NotifikasiItem } from "@/components/customs/(tim)/notification/interfaces";

const INITIAL_ADMIN_NOTIFICATIONS: NotifikasiItem[] = [
    {
        id: "adm-notif-1",
        pesan: "Nadia Putri belum merespons permintaan wawancara Tia Anggraini selama 5 hari.",
        waktu: "10 menit lalu",
        isRead: false,
    },
    {
        id: "adm-notif-2",
        pesan: "Raka Mahendra mengajukan perpanjangan atribut Kepemimpinan dan menunggu tinjauan.",
        waktu: "2 jam lalu",
        isRead: false,
    },
    {
        id: "adm-notif-3",
        pesan: "Draf rubrik Level Mandiri untuk atribut Kepemimpinan siap direview dan disetujui.",
        waktu: "1 hari lalu",
        isRead: true,
    },
];

export function AdminNotifikasiContent() {
    const [items, setItems] = React.useState<NotifikasiItem[]>(INITIAL_ADMIN_NOTIFICATIONS);

    const handleDismiss = (id: string) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    const handleMarkAllRead = () => {
        setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
        toast.success("Semua notifikasi ditandai sudah dibaca.", { timeout: 4000 });
    };

    return (
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
            <div>
                <h1 className="font-mono text-2xl font-black tracking-tight text-black md:text-3xl">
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

"use client"

import * as React from "react"
import { api } from "@/lib/api-endpoints"
import { getNotifications, mapNotification } from "@/lib/role-data"
import { TandaiDibacaButton } from "./buttons/mark-read"
import { EmptyNotifikasiCard } from "./cards/empty-card"
import { NotifikasiItemCard } from "./cards/notification-item-card"
import type { NotifikasiContentProps } from "./interfaces"
import { useNotifikasi } from "./use-notification"
import { NotifikasiHeader } from "./widgets/header"

export function NotificationContent({
    initialItems,
    isLoading = false,
    onDismissItem,
    onMarkAllRead,
}: NotifikasiContentProps) {
    const [remoteItems, setRemoteItems] = React.useState<NotifikasiContentProps["initialItems"]>()
    const [isFetching, setIsFetching] = React.useState(true)

    React.useEffect(() => {
        const controller = new AbortController()
        void getNotifications(controller.signal)
            .then((items) => setRemoteItems(items.map(mapNotification)))
            .catch(() => setRemoteItems([]))
            .finally(() => setIsFetching(false))
        return () => controller.abort()
    }, [])

    const dismissItem = React.useCallback(async (id: string) => {
        await api.notifications.markAsRead({ pathParams: { id } })
        await onDismissItem?.(id)
    }, [onDismissItem])

    const markAllRead = React.useCallback(async () => {
        await api.notifications.markAllAsRead()
        await onMarkAllRead?.()
    }, [onMarkAllRead])

    const {
        items,
        viewState,
        setViewState,
        isProcessing,
        handleDismiss,
        handleMarkAllRead,
    } = useNotifikasi({
        initialItems: remoteItems ?? initialItems,
        onDismissItem: dismissItem,
        onMarkAllRead: markAllRead,
    })

    return (
        <div className="w-full">
            <NotifikasiHeader
                viewState={viewState}
                onViewStateChange={setViewState}
            />

            {!isLoading && !isFetching && items.length === 0 ? (
                <EmptyNotifikasiCard />
            ) : (
                <div className="flex w-full flex-col gap-4">
                    <div className="flex w-full flex-col gap-2.5">
                        {items.map((item) => (
                            <NotifikasiItemCard
                                key={item.id}
                                item={item}
                                isDisabled={isProcessing}
                                onDismiss={handleDismiss}
                            />
                        ))}
                    </div>

                    <div>
                        <TandaiDibacaButton
                            isLoading={isProcessing}
                            onPress={handleMarkAllRead}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { api } from "@/lib/api"
import { mapNotification, getNotifications } from "@/lib/role-data"
import type { NotifikasiItem, NotifikasiViewState } from "./interfaces"

interface UseNotifikasiOptions {
    initialItems?: NotifikasiItem[]
    onDismissItem?: (id: string) => Promise<void> | void
    onMarkAllRead?: () => Promise<void> | void
}

export function useNotifikasi({
    initialItems = [],
    onDismissItem,
    onMarkAllRead,
}: UseNotifikasiOptions = {}) {
    const [items, setItems] = React.useState<NotifikasiItem[]>(initialItems)
    const [viewState, setViewState] = React.useState<NotifikasiViewState>(
        initialItems.length > 0 ? "active" : "empty"
    )
    const [isProcessing, setIsProcessing] = React.useState(false)

    React.useEffect(() => {
        if (initialItems.length > 0) return
        const controller = new AbortController()
        void getNotifications(controller.signal)
            .then((notifications) => {
                if (!controller.signal.aborted) {
                    const nextItems = notifications.map(mapNotification)
                    setItems(nextItems)
                    setViewState(nextItems.length > 0 ? "active" : "empty")
                }
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    toast.danger(error instanceof Error ? error.message : "Gagal memuat notifikasi.")
                }
            })
        return () => controller.abort()
    }, [initialItems.length])

    const handleViewStateChange = (nextState: NotifikasiViewState) => {
        setViewState(nextState)
        if (nextState === "empty") {
            setItems([])
        } else {
            setItems(initialItems)
        }
    }

    const handleDismiss = async (id: string) => {
        try {
            setIsProcessing(true)
            if (onDismissItem) await onDismissItem(id)
            else await api.notifications.markAsRead({ pathParams: { id } })

            setItems((prev) => {
                const remaining = prev.filter((item) => item.id !== id)
                if (remaining.length === 0) setViewState("empty")
                return remaining
            })
        } finally {
            setIsProcessing(false)
        }
    }

    const handleMarkAllRead = async () => {
        try {
            setIsProcessing(true)
            if (onMarkAllRead) await onMarkAllRead()
            else await api.notifications.markAllAsRead()

            setItems([])
            setViewState("empty")
        } finally {
            setIsProcessing(false)
        }
    }

    return {
        items,
        viewState,
        setViewState: handleViewStateChange,
        isProcessing,
        handleDismiss,
        handleMarkAllRead,
    }
}

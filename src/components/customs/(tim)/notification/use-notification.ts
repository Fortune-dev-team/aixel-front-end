"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { MOCK_NOTIFIKASI_ITEMS } from "./constants"
import type { NotifikasiItem } from "./interfaces"

interface UseNotifikasiOptions {
    initialItems?: NotifikasiItem[]
    onDismissItem?: (id: string) => Promise<void> | void
    onMarkAllRead?: () => Promise<void> | void
}

export function useNotifikasi({
    initialItems = MOCK_NOTIFIKASI_ITEMS,
    onDismissItem,
    onMarkAllRead,
}: UseNotifikasiOptions = {}) {
    const [items, setItems] = React.useState<NotifikasiItem[]>(initialItems)
    const [isProcessing, setIsProcessing] = React.useState(false)

    const handleDismiss = async (id: string) => {
        try {
            setIsProcessing(true)
            await onDismissItem?.(id)

            setItems((prev) => prev.filter((item) => item.id !== id))
        } finally {
            setIsProcessing(false)
        }
    }

    const handleMarkAllRead = async () => {
        try {
            setIsProcessing(true)
            await onMarkAllRead?.()

            setItems((prev) => prev.map((item) => ({ ...item, isRead: true })))
            toast.success("Semua notifikasi ditandai sudah dibaca.", {
                timeout: 4000,
            })
        } finally {
            setIsProcessing(false)
        }
    }

    return {
        items,
        isProcessing,
        handleDismiss,
        handleMarkAllRead,
    }
}
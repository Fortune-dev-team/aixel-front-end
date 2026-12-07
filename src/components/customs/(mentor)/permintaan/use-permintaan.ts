"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { api } from "@/lib/api"
import { formatMentorDateTime, listMentorInbox } from "@/lib/mentor-workflows"
import type {
    JadwalSlotOption,
    PermintaanItem,
    PermintaanViewState,
} from "./interfaces"

interface UsePermintaanOptions {
    initialItems?: PermintaanItem[]
    availableSlots?: JadwalSlotOption[]
    onApprove?: (id: string) => Promise<void> | void
    onReject?: (id: string, alasan: string) => Promise<void> | void
    onProposeSchedule?: (id: string, slotId: string) => Promise<void> | void
}

export function usePermintaan({
    initialItems = [],
    availableSlots = [],
    onApprove,
    onReject,
    onProposeSchedule,
}: UsePermintaanOptions = {}) {
    const [items, setItems] = React.useState<PermintaanItem[]>(initialItems)
    const [viewState, setViewState] = React.useState<PermintaanViewState>(
        initialItems.length > 0 ? "active" : "empty"
    )
    const [isProcessing, setIsProcessing] = React.useState(false)

    const [rejectTarget, setRejectTarget] =
        React.useState<PermintaanItem | null>(null)
    const [proposeTarget, setProposeTarget] =
        React.useState<PermintaanItem | null>(null)

    const loadInbox = React.useCallback(async (signal?: AbortSignal) => {
        const requests = await listMentorInbox(undefined, signal)
        return requests.map((request) => {
            const interview = request.interview
            const selectedSlot = interview?.slots.find((slot) => slot.status === "SELECTED")
            const teamSlot = interview?.slots.find((slot) => slot.proposerRole === "TEAM")
            const normalizedStatus = request.status.toUpperCase()
            return {
                id: request.id,
                interviewId: interview?.id,
                kandidatId: request.mentee?.id ?? "",
                peranAtribut: `Mentee ${request.attribute?.name ?? "Atribut"}`,
                namaMentee: request.mentee?.fullName ?? "Mentee",
                jadwalDiajukan: formatMentorDateTime(
                    interview?.scheduledStart ?? selectedSlot?.startAt ?? teamSlot?.startAt,
                ),
                catatan: request.message,
                status: normalizedStatus === "REJECTED"
                    ? "Ditolak" as const
                    : normalizedStatus === "ACCEPTED"
                      ? "Dijadwalkan" as const
                      : normalizedStatus.includes("WAIT")
                        ? "Menunggu respon" as const
                        : "Menunggu" as const,
            }
        })
    }, [])

    React.useEffect(() => {
        if (initialItems.length > 0) return
        const controller = new AbortController()
        void loadInbox(controller.signal).then((nextItems) => {
            if (!controller.signal.aborted) setItems(nextItems)
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                toast(error instanceof Error ? error.message : "Gagal memuat permintaan mentor.", { variant: "danger" })
            }
        })
        return () => controller.abort()
    }, [initialItems.length, loadInbox])

    const refreshItems = async () => {
        setItems(await loadInbox())
    }

    const handleViewStateChange = (nextState: PermintaanViewState) => {
        setViewState(nextState)
        if (nextState === "empty") {
            setItems([])
        } else {
            setItems(initialItems)
        }
    }

    const handleApprove = async (id: string) => {
        try {
            setIsProcessing(true)
            if (onApprove) await onApprove(id)
            else await api.mentoring.acceptRequest({ pathParams: { id } })

            await refreshItems()
            toast("Permintaan jadwal disetujui.", { variant: "success" })
        } catch (error) {
            toast(error instanceof Error ? error.message : "Gagal menyetujui permintaan.", { variant: "danger" })
        } finally {
            setIsProcessing(false)
        }
    }

    const handleReject = async (id: string, alasan: string): Promise<boolean> => {
        try {
            setIsProcessing(true)
            if (onReject) await onReject(id, alasan)
            else await api.mentoring.rejectRequest({ pathParams: { id }, body: { reason: alasan } })

            await refreshItems()
            toast("Permintaan jadwal ditolak.", { variant: "success" })
            return true
        } catch (error) {
            toast(error instanceof Error ? error.message : "Gagal menolak permintaan.", { variant: "danger" })
            return false
        } finally {
            setIsProcessing(false)
        }
    }

    const handleProposeSchedule = async (
        id: string,
        slotId: string
    ): Promise<boolean> => {
        try {
            setIsProcessing(true)
            if (onProposeSchedule) await onProposeSchedule(id, slotId)
            else {
                const request = items.find((item) => item.id === id)
                const chosenSlot = availableSlots.find((slot) => slot.id === slotId)
                if (!request?.interviewId || !chosenSlot?.startAt || !chosenSlot.endAt) {
                    throw new Error("Interview atau waktu alternatif tidak tersedia.")
                }
                await api.interviews.proposeAlternativeSlot({
                    pathParams: { id: request.interviewId },
                    body: { slot: { startAt: chosenSlot.startAt, endAt: chosenSlot.endAt } },
                })
            }

            await refreshItems()
            toast("Usulan jadwal lain berhasil dikirim.", { variant: "success" })
            return true
        } catch (error) {
            toast(error instanceof Error ? error.message : "Gagal mengusulkan jadwal lain.", { variant: "danger" })
            return false
        } finally {
            setIsProcessing(false)
        }
    }

    return {
        items,
        availableSlots,
        viewState,
        setViewState: handleViewStateChange,
        isProcessing,
        rejectTarget,
        setRejectTarget,
        proposeTarget,
        setProposeTarget,
        handleApprove,
        handleReject,
        handleProposeSchedule,
    }
}

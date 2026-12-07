"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { api } from "@/lib/api-endpoints"
import { formatMentorDateTime, listMentorInbox } from "@/lib/mentor-workflows"
import { EmptyPermintaanCard } from "./cards/empty-card"
import { PermintaanCard } from "./cards/permintaan-card"
import type { PermintaanContentProps, PermintaanItem } from "./interfaces"
import { TolakPermintaanModal } from "./modals/tolak-modal"
import { UsulkanJadwalModal } from "./modals/usulkan-modal"
import { usePermintaan } from "./use-permintaan"
import { PermintaanHeader } from "./widgets/header"

export function PermintaanContent({
    initialItems,
    availableSlots,
    isLoading = false,
    onApprove,
    onReject,
    onProposeSchedule,
}: PermintaanContentProps) {
    const [remoteItems, setRemoteItems] = React.useState<PermintaanItem[] | undefined>()
    const requestById = React.useRef(new Map<string, { interviewId?: string }>());
    const slotById = React.useRef(new Map<string, { startAt: string; endAt: string }>());
    const [remoteSlots, setRemoteSlots] = React.useState<typeof availableSlots>()
    const [isFetching, setIsFetching] = React.useState(true)

    React.useEffect(() => {
        const controller = new AbortController()
        void listMentorInbox(undefined, controller.signal)
            .then((requests) => {
                const slots = requests.flatMap((request) => request.interview?.slots ?? []).map((slot) => {
                    slotById.current.set(slot.id, { startAt: slot.startAt, endAt: slot.endAt })
                    return {
                        id: slot.id,
                        label: formatMentorDateTime(slot.startAt),
                        startAt: slot.startAt,
                        endAt: slot.endAt,
                    }
                })
                setRemoteSlots(slots)
                setRemoteItems(requests.map((request) => {
                requestById.current.set(request.id, { interviewId: request.interview?.id })
                const status = request.status.toUpperCase()
                return {
                id: request.id,
                interviewId: request.interview?.id,
                peranAtribut: request.attribute?.name ?? "Atribut",
                namaMentee: request.mentee?.fullName ?? "Kandidat",
                jadwalDiajukan: formatMentorDateTime(request.interview?.slots?.[0]?.startAt),
                catatan: request.message,
                status: status === "REJECTED"
                    ? "Ditolak"
                    : status === "ACCEPTED"
                      ? "Dijadwalkan"
                      : status.includes("WAIT")
                        ? "Menunggu respon"
                        : "Menunggu",
                }
                }))
            })
            .catch((error: unknown) => {
                if (!(error instanceof DOMException && error.name === "AbortError")) {
                    setRemoteItems([])
                    toast.danger(
                        error instanceof Error ? error.message : "Gagal memuat permintaan mentor.",
                        { timeout: 5000 },
                    )
                }
            })
            .finally(() => setIsFetching(false))
        return () => controller.abort()
    }, [])

    const {
        items,
        availableSlots: slots,
        viewState,
        setViewState,
        isProcessing,
        rejectTarget,
        setRejectTarget,
        proposeTarget,
        setProposeTarget,
        handleApprove,
        handleReject,
        handleProposeSchedule,
    } = usePermintaan({
        initialItems: remoteItems ?? initialItems,
        availableSlots: remoteSlots ?? availableSlots,
        onApprove: onApprove ?? ((id) => api.mentoring.acceptRequest({ pathParams: { id } })),
        onReject: onReject ?? ((id, reason) => api.mentoring.rejectRequest({ pathParams: { id }, body: { reason } })),
        onProposeSchedule: onProposeSchedule ?? (async (id, slotId) => {
            const interviewId = requestById.current.get(id)?.interviewId
            if (!interviewId) throw new Error("Interview tidak ditemukan")
            const selected = slotById.current.get(slotId)
            if (!selected) throw new Error("Slot tidak ditemukan")
            await api.interviews.proposeAlternativeSlot({
                pathParams: { id: interviewId },
                body: { slot: selected },
            })
        }),
    })

    return (
        <div className="w-full">
            <PermintaanHeader
                viewState={viewState}
                onViewStateChange={setViewState}
            />

            {!isLoading && !isFetching && items.length === 0 ? (
                <EmptyPermintaanCard />
            ) : (
                <div className="flex w-full flex-col gap-3.5">
                    {items.map((item) => (
                        <PermintaanCard
                            key={item.id}
                            data={item}
                            isProcessing={isProcessing}
                            onApprove={handleApprove}
                            onOpenReject={setRejectTarget}
                            onOpenPropose={setProposeTarget}
                        />
                    ))}
                </div>
            )}

            <TolakPermintaanModal
                key={rejectTarget?.id ?? "closed"}
                item={rejectTarget}
                isOpen={Boolean(rejectTarget)}
                onOpenChange={(open) => {
                    if (!open) setRejectTarget(null)
                }}
                onSubmit={handleReject}
                isSubmitting={isProcessing}
            />

            <UsulkanJadwalModal
                key={proposeTarget?.id ?? "closed"}
                item={proposeTarget}
                slots={slots}
                isOpen={Boolean(proposeTarget)}
                onOpenChange={(open) => {
                    if (!open) setProposeTarget(null)
                }}
                onSubmit={handleProposeSchedule}
                isSubmitting={isProcessing}
            />
        </div>
    )
}

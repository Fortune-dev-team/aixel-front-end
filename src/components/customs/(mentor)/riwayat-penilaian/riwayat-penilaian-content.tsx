"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { api } from "@/lib/api-endpoints"
import { listMentorInbox, formatMentorDateTime } from "@/lib/mentor-workflows"
import { EmptyRiwayatCard } from "./cards/empty-card"
import { RiwayatTableCard } from "./cards/table-card"
import type { RiwayatPenilaianContentProps } from "./interfaces"
import { useRiwayatPenilaian } from "./use-riwayat-penilaian"
import { RiwayatPenilaianHeader } from "./widgets/header"

export function RiwayatPenilaianContent({
    initialItems,
    isLoading = false,
}: RiwayatPenilaianContentProps) {
    const [remoteItems, setRemoteItems] = React.useState<RiwayatPenilaianContentProps["initialItems"]>()
    const [isFetching, setIsFetching] = React.useState(true)

    React.useEffect(() => {
        const controller = new AbortController()
        void listMentorInbox("ACCEPTED", controller.signal)
            .then(async (requests) => {
                const completedRequests = requests.filter(
                    (request) => request.interview?.status === "COMPLETED",
                )
                const rows = await Promise.all(completedRequests.flatMap((request) => request.interview ? [
                    api.interviews.getEvaluation<{ data?: Record<string, unknown> }>({ pathParams: { id: request.interview.id }, signal: controller.signal })
                        .then((response) => ({ request, evaluation: response.data ?? {} }))
                ] : []))
                setRemoteItems(rows.map((row) => ({
                    id: row.request.interview?.id ?? row.request.id,
                    anggota: row.request.mentee?.fullName ?? "Kandidat",
                    atribut: row.request.attribute?.name ?? "Atribut",
                    keputusan: ["APPROVED", "PASS"].includes(String(row.evaluation.decision).toUpperCase())
                        ? "Lulus"
                        : ["NOT_APPROVED", "FAIL"].includes(String(row.evaluation.decision).toUpperCase())
                          ? "Tidak Lulus"
                          : "Ulang",
                    catatan: String(row.evaluation.notes ?? ""),
                    tanggalWawancara: formatMentorDateTime(
                        typeof row.evaluation.submitted_at === "string"
                            ? row.evaluation.submitted_at
                            : row.request.interview?.scheduledStart,
                    ),
                })))
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) return
                setRemoteItems([])
                toast.danger(
                    error instanceof Error ? `Gagal memuat riwayat penilaian: ${error.message}` : "Gagal memuat riwayat penilaian.",
                    { timeout: 5000 },
                )
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsFetching(false)
            })
        return () => controller.abort()
    }, [])

    const { items } = useRiwayatPenilaian({
        initialItems: remoteItems ?? initialItems,
    })

    return (
        <div className="w-full">
            <RiwayatPenilaianHeader />

            {!isLoading && !isFetching && items.length === 0 ? (
                <EmptyRiwayatCard />
            ) : (
                <RiwayatTableCard items={items} isLoading={isLoading || isFetching} />
            )}
        </div>
    )
}

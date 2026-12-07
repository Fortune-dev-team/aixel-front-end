"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "@heroui/react"
import { api } from "@/lib/api-endpoints"
import { asArray, asRecord, numberValue, text } from "@/lib/role-data"
import type { TesAwalResultRow } from "./interfaces"

export function useTesAwal() {
    const router = useRouter()
    const [data, setData] = React.useState<TesAwalResultRow[]>([])

    React.useEffect(() => {
        const controller = new AbortController()
        void api.pretest.latestResult<{ results?: Array<Record<string, unknown>> }>({ signal: controller.signal })
            .then((response) => {
                const rows = asArray<Record<string, unknown>>(asRecord(response).results)
                setData(rows.map((row) => {
                    const attribute = asRecord(row.attribute)
                    const self = numberValue(row.self_score)
                    return {
                        id: text(attribute.id, "attribute"),
                        atribut: text(attribute.name, "Atribut"),
                        penilaianDiri: `${self}/5`,
                        statusKasus: Boolean(row.recommended) ? "Sesuai" : "Kurang sesuai",
                        isMatch: Boolean(row.recommended),
                    }
                }))
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    toast.danger(
                        error instanceof Error ? error.message : "Gagal memuat hasil tes awal.",
                        { timeout: 5000 },
                    )
                }
            })
        return () => controller.abort()
    }, [])

    const handleUlangiTes = () => {
        router.push("/onboarding")
    }

    return {
        data,
        handleUlangiTes,
    }
}

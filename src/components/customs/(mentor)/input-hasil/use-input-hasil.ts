"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { DEFAULT_FORM_VALUES } from "./constants"
import type {
    InputHasilFormErrors,
    InputHasilFormValues,
    KandidatSesi,
    SubmitPenilaianPayload,
} from "./interfaces"

interface UseInputHasilProps {
    initialCandidates?: KandidatSesi[]
    onSubmitPenilaian?: (payload: SubmitPenilaianPayload) => Promise<void> | void
}

export function useInputHasil({
    initialCandidates = [],
    onSubmitPenilaian,
}: UseInputHasilProps = {}) {
    const [dismissedCandidateIds, setDismissedCandidateIds] =
        React.useState<Set<string>>(() => new Set())
    const candidates = initialCandidates.filter(
        (candidate) => !dismissedCandidateIds.has(candidate.id)
    )
    const [values, setValues] =
        React.useState<InputHasilFormValues>(DEFAULT_FORM_VALUES)
    const [errors, setErrors] = React.useState<InputHasilFormErrors>({})
    const [isSubmitting, setIsSubmitting] = React.useState(false)

    const handleFieldChange = <K extends keyof InputHasilFormValues>(
        field: K,
        value: InputHasilFormValues[K]
    ) => {
        setValues((prev) => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev }
                delete next[field]
                return next
            })
        }
    }

    const validate = (): boolean => {
        const nextErrors: InputHasilFormErrors = {}

        if (!values.kandidatId) nextErrors.kandidatId = "Pilih kandidat."
        if (!values.pemahamanKonsep) nextErrors.pemahamanKonsep = "Wajib dipilih."
        if (!values.ketepatanPenerapan)
            nextErrors.ketepatanPenerapan = "Wajib dipilih."
        if (!values.komunikasiAlasan) nextErrors.komunikasiAlasan = "Wajib dipilih."
        if (!values.refleksiTindakLanjut)
            nextErrors.refleksiTindakLanjut = "Wajib dipilih."
        if (!values.catatan.trim())
            nextErrors.catatan = "Catatan hasil wawancara wajib diisi."
        if (!values.keputusan) nextErrors.keputusan = "Pilih keputusan."

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validate() || !values.keputusan) return

        const payload: SubmitPenilaianPayload = {
            kandidatId: values.kandidatId,
            pemahamanKonsep: Number(values.pemahamanKonsep),
            ketepatanPenerapan: Number(values.ketepatanPenerapan),
            komunikasiAlasan: Number(values.komunikasiAlasan),
            refleksiTindakLanjut: Number(values.refleksiTindakLanjut),
            catatan: values.catatan.trim(),
            keputusan: values.keputusan,
        }

        try {
            setIsSubmitting(true)
            await onSubmitPenilaian?.(payload)

            setDismissedCandidateIds((previous) => new Set(previous).add(payload.kandidatId))
            setValues(DEFAULT_FORM_VALUES)
            toast.success("Hasil telah berhasil dikirim.", { timeout: 4000 })
        } catch (error) {
            toast.danger(
                error instanceof Error ? error.message : "Penilaian gagal dikirim.",
                { timeout: 4000 },
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return {
        candidates,
        values,
        errors,
        isSubmitting,
        handleFieldChange,
        handleSubmit,
    }
}
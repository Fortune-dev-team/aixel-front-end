"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { api } from "@/lib/api-endpoints"
import { listMentorInbox } from "@/lib/mentor-workflows"
import { RUBRIK_SKOR_OPTIONS } from "./constants"
import type { SelectOption } from "./interfaces"
import { EmptySesiCard } from "./cards/empty-card"
import { InputHasilFormCard } from "./cards/input-card"
import type { InputHasilContentProps } from "./interfaces"
import { useInputHasil } from "./use-input-hasil"
import { InputHasilHeader } from "./widgets/input-hasil-header"

export function InputHasilContent({
    initialCandidates,
    onSubmitPenilaian,
}: InputHasilContentProps) {
    const [remoteCandidates, setRemoteCandidates] = React.useState<InputHasilContentProps["initialCandidates"]>()
    const [scoreOptions, setScoreOptions] = React.useState<SelectOption[]>(RUBRIK_SKOR_OPTIONS)
    const interviewByCandidate = React.useRef(new Map<string, string>())
    const [isLoadingCandidates, setIsLoadingCandidates] = React.useState(true)

    React.useEffect(() => {
        const controller = new AbortController()
        void listMentorInbox("ACCEPTED", controller.signal)
            .then((requests) => {
                const candidates = requests.flatMap((request) => {
                    if (!request.mentee || !request.interview) return []
                    interviewByCandidate.current.set(request.mentee.id, request.interview.id)
                    return [{ id: request.mentee.id, nama: request.mentee.fullName ?? "Kandidat", jadwalId: request.interview.id }]
                })
                setRemoteCandidates(candidates)
                const firstInterviewId = candidates[0]?.jadwalId
                if (firstInterviewId) {
                    return api.interviews.getInterviewRubric<{ data?: { criteria?: Array<{ descriptors?: Array<{ score?: number; label?: string | null }> }> } }>({ pathParams: { id: firstInterviewId }, signal: controller.signal })
                        .then((response) => {
                            const descriptors = response.data?.criteria?.flatMap((criterion) => criterion.descriptors ?? []) ?? []
                            const unique = Array.from(new Map(descriptors.map((descriptor) => [descriptor.score, descriptor])).values())
                                .filter((descriptor) => typeof descriptor.score === "number")
                                .sort((left, right) => Number(left.score) - Number(right.score))
                                .map((descriptor) => ({ id: String(descriptor.score), label: descriptor.label ?? `Skor ${descriptor.score}` }))
                            if (unique.length > 0) setScoreOptions(unique)
                        })
                }
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    setRemoteCandidates([])
                    toast.danger(
                        error instanceof Error ? error.message : "Gagal memuat kandidat.",
                        { timeout: 5000 },
                    )
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoadingCandidates(false)
            })
        return () => controller.abort()
    }, [])

    const submitRemoteEvaluation = React.useCallback(async (payload: Parameters<NonNullable<InputHasilContentProps["onSubmitPenilaian"]>>[0]) => {
        const interviewId = interviewByCandidate.current.get(payload.kandidatId)
        if (!interviewId) throw new Error("Interview kandidat tidak ditemukan")
        const rubricResponse = await api.interviews.getInterviewRubric<{ data?: { criteria?: Array<{ id: string }> } }>({ pathParams: { id: interviewId } })
        const criteria = rubricResponse.data?.criteria ?? []
        if (criteria.length < 4) throw new Error("Rubrik wawancara belum lengkap")
        const decision = payload.keputusan === "Memadai" ? "APPROVED" : "NOT_APPROVED"
        await api.interviews.submitEvaluation({
            pathParams: { id: interviewId },
            body: {
                decision,
                notes: payload.catatan,
                improvementNotes: decision === "NOT_APPROVED" ? payload.catatan : undefined,
                scores: [payload.pemahamanKonsep, payload.ketepatanPenerapan, payload.komunikasiAlasan, payload.refleksiTindakLanjut].map((score, index) => ({
                    criterionId: criteria[index].id,
                    score: score * 20,
                })),
            },
        })
    }, [])

    const {
        candidates,
        values,
        errors,
        isSubmitting,
        handleFieldChange,
        handleSubmit,
    } = useInputHasil({
        initialCandidates: remoteCandidates ?? initialCandidates,
        onSubmitPenilaian: onSubmitPenilaian ?? submitRemoteEvaluation,
    })

    return (
        <div className="w-full">
            <InputHasilHeader
            />

            {isLoadingCandidates ? (
                <p className="font-sans text-xs text-[#6B6B6B]">Memuat kandidat...</p>
            ) : candidates.length === 0 ? (
                <EmptySesiCard />
            ) : (
                <InputHasilFormCard
                    candidates={candidates}
                    values={values}
                    errors={errors}
                    isSubmitting={isSubmitting}
                    onFieldChange={handleFieldChange}
                    onSubmit={handleSubmit}
                    scoreOptions={scoreOptions}
                />
            )}

        </div>
    )
}

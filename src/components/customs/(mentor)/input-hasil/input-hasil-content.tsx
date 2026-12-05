"use client"

import { EmptySesiCard } from "./cards/empty-card"
import { InputHasilFormCard } from "./cards/input-card"
import { RubrikTableCard } from "./cards/rubrik-table-card"
import type { InputHasilContentProps } from "./interfaces"
import { useInputHasil } from "./use-input-hasil"
import { InputHasilHeader } from "./widgets/input-hasil-header"
import { RubrikWawancaraHeader } from "./widgets/rubrik-header"

export function InputHasilContent({
    initialCandidates,
    onSubmitPenilaian,
    items,
    columns,
    isLoading = false,
}: InputHasilContentProps) {
    const {
        viewState,
        setViewState,
        candidates,
        values,
        errors,
        isSubmitting,
        handleFieldChange,
        handleSubmit,
    } = useInputHasil({
        initialCandidates,
        onSubmitPenilaian,
    })

    return (
        <div className="flex w-full flex-col gap-8">
            <div className="flex flex-col">
                <RubrikWawancaraHeader />
                <RubrikTableCard
                    items={items}
                    columns={columns}
                    isLoading={isLoading}
                />
            </div>

            <div className="flex flex-col">
                <InputHasilHeader
                    viewState={viewState}
                    onViewStateChange={setViewState}
                />

                {candidates.length === 0 ? (
                    <EmptySesiCard />
                ) : (
                    <InputHasilFormCard
                        candidates={candidates}
                        values={values}
                        errors={errors}
                        isSubmitting={isSubmitting}
                        onFieldChange={handleFieldChange}
                        onSubmit={handleSubmit}
                    />
                )}
            </div>
        </div>
    )
}
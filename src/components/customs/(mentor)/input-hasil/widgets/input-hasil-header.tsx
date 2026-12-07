"use client"

import { Button } from "@heroui/react"
import { cn } from "@/lib/utils"
import type { InputHasilViewState } from "../interfaces"

interface InputHasilHeaderProps {
    viewState?: InputHasilViewState
    onViewStateChange?: (state: InputHasilViewState) => void
}

export function InputHasilHeader({
    viewState,
    onViewStateChange,
}: InputHasilHeaderProps) {
    return (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div>
                <h1 className="font-heading text-xl font-extrabold tracking-tight text-[#0A0A0A]">
                    Input Hasil
                </h1>
                <p className="mt-1 font-sans text-xs text-[#404040]">
                    Isi skor kompetensi, tulis catatan, lalu putuskan.
                </p>
            </div>
        </div>
    )
}
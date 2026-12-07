"use client"

import { useState } from "react"
import { Button } from "@heroui/react"
import { Clock } from "lucide-react"
import { INITIAL_AVAILABILITY_SLOTS } from "../constants"
import type {
    MentorAvailabilitySlot,
    PermintaanViewState,
} from "../interfaces"
import { AvailableSlotModal } from "../modals/available-slot-modal"

interface PermintaanHeaderProps {
    viewState?: PermintaanViewState
    onViewStateChange?: (state: PermintaanViewState) => void
    slots?: MentorAvailabilitySlot[]
    onAddSlot?: (newSlot: Omit<MentorAvailabilitySlot, "id">) => void
    onDeleteSlot?: (id: string) => void
}

export function PermintaanHeader({
    slots: externalSlots,
    onAddSlot: externalAddSlot,
    onDeleteSlot: externalDeleteSlot,
}: PermintaanHeaderProps) {
    const [isSlotModalOpen, setIsSlotModalOpen] = useState(false)
    const [internalSlots, setInternalSlots] = useState<MentorAvailabilitySlot[]>(
        INITIAL_AVAILABILITY_SLOTS
    )

    const slots = externalSlots ?? internalSlots

    const handleAddSlot = (newSlot: Omit<MentorAvailabilitySlot, "id">) => {
        if (externalAddSlot) {
            externalAddSlot(newSlot)
            return
        }
        setInternalSlots((prev) => [
            ...prev,
            { ...newSlot, id: `slot-${Date.now()}` },
        ])
    }

    const handleDeleteSlot = (id: string) => {
        if (externalDeleteSlot) {
            externalDeleteSlot(id)
            return
        }
        setInternalSlots((prev) => prev.filter((item) => item.id !== id))
    }

    return (
        <>
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="font-heading text-xl font-extrabold tracking-tight text-[#0A0A0A]">
                        Permintaan
                    </h1>
                    <p className="mt-1 font-sans text-xs text-[#404040]">
                        Permintaan wawancara yang masuk. Setujui, tolak, atau usulkan
                        jadwal lain.
                    </p>
                </div>

                <Button
                    type="button"
                    onPress={() => setIsSlotModalOpen(true)}
                    className="h-9 shrink-0 cursor-pointer gap-1.5 rounded-lg border-[1.5px] border-[#0A0A0A] bg-white px-3.5 font-mono text-xs font-bold text-[#0A0A0A] shadow-[2px_3px_0px_#0A0A0A] transition-transform data-[hovered=true]:bg-[#EFEFEB] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                >
                    <Clock size={14} />
                    Available Time Slot ({slots.length})
                </Button>
            </div>

            <AvailableSlotModal
                isOpen={isSlotModalOpen}
                onClose={() => setIsSlotModalOpen(false)}
                slots={slots}
                onAddSlot={handleAddSlot}
                onDeleteSlot={handleDeleteSlot}
            />
        </>
    )
}
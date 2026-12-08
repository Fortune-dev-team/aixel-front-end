"use client"

import { useEffect, useState } from "react"
import { Button, Modal } from "@heroui/react"
import { ChevronDown, Clock, Plus, Trash2, X } from "lucide-react"
import { HARI_OPTIONS } from "../constants"
import type { HariType, MentorAvailabilitySlot } from "../interfaces"

interface AvailableSlotModalProps {
    isOpen: boolean
    onClose: () => void
    slots: MentorAvailabilitySlot[]
    onAddSlot: (newSlot: Omit<MentorAvailabilitySlot, "id">) => void
    onDeleteSlot: (id: string) => void
}

function normalizeTime24(raw: string, fallback = "09:00"): string {
    const digits = raw.replace(/\D/g, "")
    if (digits.length === 0) return fallback
    const padded = digits.padEnd(4, "0")
    const hh = Math.min(23, Number(padded.slice(0, 2)))
    const mm = Math.min(59, Number(padded.slice(2, 4)))
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`
}

function Time24Input({
    id,
    label,
    value,
    onChange,
}: {
    id: string
    label: string
    value: string
    onChange: (nextValue: string) => void
}) {
    const [text, setText] = useState(value)

    useEffect(() => {
        setText(value)
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 4)
        const formatted =
            digits.length >= 3
                ? `${digits.slice(0, 2)}:${digits.slice(2)}`
                : digits

        setText(formatted)

        if (digits.length === 4) {
            onChange(normalizeTime24(digits, value))
        }
    }

    const handleBlur = () => {
        const normalized = normalizeTime24(text, value)
        setText(normalized)
        onChange(normalized)
    }

    return (
        <div className="flex flex-col gap-1">
            <label
                htmlFor={id}
                className="font-mono text-xs font-bold text-[#0A0A0A]"
            >
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    placeholder="09:00"
                    maxLength={5}
                    value={text}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="h-9 w-full rounded-lg border-[1.5px] border-[#0A0A0A] bg-white px-3 pr-8 font-mono text-xs text-[#0A0A0A] focus:outline-2 focus:outline-offset-2 focus:outline-[#0A0A0A]"
                />
                <Clock
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                />
            </div>
        </div>
    )
}

export function AvailableSlotModal({
    isOpen,
    onClose,
    slots,
    onAddSlot,
    onDeleteSlot,
}: AvailableSlotModalProps) {
    const [isAdding, setIsAdding] = useState(false)
    const [hari, setHari] = useState<HariType>("Senin")
    const [jamMulai, setJamMulai] = useState("09:00")
    const [jamSelesai, setJamSelesai] = useState("10:00")
    const [error, setError] = useState("")
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

    const handleSaveSlot = (e: React.FormEvent) => {
        e.preventDefault()

        const start = normalizeTime24(jamMulai, "09:00")
        const end = normalizeTime24(jamSelesai, "10:00")

        if (end <= start) {
            setError("Jam selesai harus lebih akhir dari jam mulai.")
            return
        }

        const isDuplicate = slots.some(
            (s) =>
                s.hari === hari &&
                s.jamMulai === start &&
                s.jamSelesai === end
        )

        if (isDuplicate) {
            setError("Slot hari dan jam tersebut sudah ada.")
            return
        }

        onAddSlot({ hari, jamMulai: start, jamSelesai: end })
        setError("")
        setIsAdding(false)
    }

    const handleConfirmDelete = (id: string) => {
        onDeleteSlot(id)
        setConfirmDeleteId(null)
    }

    const handleCloseModal = () => {
        setIsAdding(false)
        setError("")
        setConfirmDeleteId(null)
        onClose()
    }

    return (
        <Modal.Backdrop
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) handleCloseModal()
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
            <Modal.Container className="w-full max-w-[480px]">
                <Modal.Dialog className="flex max-h-[85vh] w-full flex-col overflow-hidden rounded-xl border-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] p-6 text-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A]">
                    <Modal.Header className="flex w-full shrink-0 flex-row items-center justify-between gap-4 border-b-[1.5px] border-[#0A0A0A] p-0 pb-4">
                        <Modal.Heading className="font-mono text-base font-bold text-[#0A0A0A] sm:text-lg">
                            Available Time Slot
                        </Modal.Heading>

                        <Button
                            type="button"
                            size="sm"
                            aria-label="Tambah slot waktu"
                            onPress={() => {
                                setIsAdding((prev) => !prev)
                                setError("")
                                setConfirmDeleteId(null)
                            }}
                            className="ml-auto flex h-8 w-8 min-w-0 shrink-0 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-[#0A0A0A] bg-[#ff4405] p-0 text-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] transition-transform data-[hovered=true]:bg-[#f23d00] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[1px] data-[pressed=true]:shadow-none"
                        >
                            {isAdding ? <X size={16} /> : <Plus size={16} />}
                        </Button>
                    </Modal.Header>

                    <Modal.Body className="mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-0 pb-1 pr-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {isAdding && (
                            <form
                                onSubmit={handleSaveSlot}
                                className="flex flex-col gap-3 rounded-xl border-[1.5px] border-[#0A0A0A] bg-[#EFEFEB] p-4 shadow-[2px_2px_0px_#0A0A0A]"
                            >
                                <div className="flex flex-col gap-1">
                                    <label
                                        htmlFor="slot-hari"
                                        className="font-mono text-xs font-bold text-[#0A0A0A]"
                                    >
                                        Hari
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="slot-hari"
                                            value={hari}
                                            onChange={(e) =>
                                                setHari(e.target.value as HariType)
                                            }
                                            className="h-9 w-full appearance-none rounded-lg border-[1.5px] border-[#0A0A0A] bg-white px-3 pr-8 font-sans text-xs font-medium text-[#0A0A0A] focus:outline-2 focus:outline-offset-2 focus:outline-[#0A0A0A]"
                                        >
                                            {HARI_OPTIONS.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={14}
                                            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <Time24Input
                                        id="slot-mulai"
                                        label="Jam Mulai"
                                        value={jamMulai}
                                        onChange={setJamMulai}
                                    />

                                    <Time24Input
                                        id="slot-selesai"
                                        label="Jam Selesai"
                                        value={jamSelesai}
                                        onChange={setJamSelesai}
                                    />
                                </div>

                                {error && (
                                    <p className="font-sans text-xs font-medium text-[#e11d48]">
                                        {error}
                                    </p>
                                )}

                                <div className="mt-1 flex justify-end gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onPress={() => {
                                            setIsAdding(false)
                                            setError("")
                                        }}
                                        className="h-8 cursor-pointer rounded-lg border-[1.5px] border-[#0A0A0A] bg-white px-3 font-mono text-xs font-bold text-[#0A0A0A]"
                                    >
                                        Batal
                                    </Button>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        className="h-8 cursor-pointer rounded-lg border-[1.5px] border-[#0A0A0A] bg-[#ff4405] px-4 font-mono text-xs font-bold text-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] data-[hovered=true]:bg-[#f23d00]"
                                    >
                                        Simpan Slot
                                    </Button>
                                </div>
                            </form>
                        )}

                        {/* Daftar Slot Tersedia */}
                        <div className="flex flex-col gap-2">
                            {slots.length === 0 ? (
                                <div className="rounded-xl border-[1.5px] border-dashed border-[#0A0A0A]/40 bg-white px-4 py-8 text-center">
                                    <p className="font-mono text-xs font-semibold text-[#262626]">
                                        Belum ada slot waktu tersedia.
                                    </p>
                                    <p className="mt-1 font-sans text-xs text-[#525252]">
                                        Klik tombol <span className="font-bold">+</span> di
                                        pojok kanan atas untuk menambahkan jadwal.
                                    </p>
                                </div>
                            ) : (
                                slots.map((slot) => {
                                    const isConfirming = confirmDeleteId === slot.id

                                    return (
                                        <div
                                            key={slot.id}
                                            className={`flex items-center justify-between gap-3 rounded-lg border-[1.5px] border-[#0A0A0A] px-3.5 py-2.5 shadow-[2px_2px_0px_#0A0A0A] transition-colors ${
                                                isConfirming
                                                    ? "bg-[#ffe4e6]"
                                                    : "bg-white"
                                            }`}
                                        >
                                            {isConfirming ? (
                                                <>
                                                    <span className="font-mono text-xs font-bold text-[#0A0A0A]">
                                                        Hapus slot {slot.hari} ({slot.jamMulai} - {slot.jamSelesai})?
                                                    </span>

                                                    <div className="flex shrink-0 items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setConfirmDeleteId(null)
                                                            }
                                                            className="cursor-pointer rounded-md border-[1.5px] border-[#0A0A0A] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0A] hover:bg-[#EFEFEB]"
                                                        >
                                                            Batal
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleConfirmDelete(slot.id)
                                                            }
                                                            className="cursor-pointer rounded-md border-[1.5px] border-[#0A0A0A] bg-[#e11d48] px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-[1.5px_1.5px_0px_#0A0A0A] hover:bg-[#be123c]"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="rounded border border-[#0A0A0A] bg-[#ff4405]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#0A0A0A]">
                                                            {slot.hari}
                                                        </span>
                                                        <span className="flex items-center gap-1.5 font-mono text-xs text-[#262626]">
                                                            <Clock size={13} />
                                                            {slot.jamMulai} - {slot.jamSelesai}
                                                        </span>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setConfirmDeleteId(slot.id)
                                                        }
                                                        aria-label={`Hapus slot ${slot.hari}`}
                                                        className="cursor-pointer rounded-md p-1.5 text-[#525252] transition-colors hover:bg-[#fee2e2] hover:text-[#e11d48]"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </Modal.Body>

                    <Modal.Footer className="mt-5 flex shrink-0 justify-end p-0">
                        <Button
                            type="button"
                            onPress={handleCloseModal}
                            className="h-9 cursor-pointer rounded-lg border-[1.5px] border-[#0A0A0A] bg-white px-4 font-mono text-xs font-bold text-[#0A0A0A] shadow-[2px_3px_0px_#0A0A0A] transition-transform data-[hovered=true]:bg-[#EFEFEB] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                        >
                            Selesai
                        </Button>
                    </Modal.Footer>
                </Modal.Dialog>
            </Modal.Container>
        </Modal.Backdrop>
    )
}
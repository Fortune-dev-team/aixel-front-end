"use client"

import type { RiwayatPenilaianItem } from "./interfaces"

interface UseRiwayatPenilaianOptions {
    initialItems?: RiwayatPenilaianItem[]
}

export function useRiwayatPenilaian({
    initialItems = [],
}: UseRiwayatPenilaianOptions = {}) {
    return {
        items: initialItems,
    }
}
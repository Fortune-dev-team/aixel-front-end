export type PermintaanStatusType =
    | "Menunggu"
    | "Menunggu respon"
    | "Dijadwalkan"
    | "Ditolak"

export type PermintaanViewState = "active" | "empty"

export interface JadwalSlotOption {
    id: string
    label: string
    startAt?: string
    endAt?: string
}

export interface RingkasanBagianItem {
    bagian: string
    isi: string
}

export interface KandidatRingkasanDetail {
    id: string
    nama: string
    tesAwal: string
    sesiLevel1: string
    sesiLevel2: string
    jawabanStudiKasus: string
    catatanWawancaraSebelumnya?: string | null
}

export interface PermintaanItem {
    id: string
    interviewId?: string
    kandidatId?: string
    peranAtribut: string
    namaMentee: string
    jadwalDiajukan: string
    catatan?: string | null
    status: PermintaanStatusType
    ringkasan?: KandidatRingkasanDetail | null
}

export interface PermintaanContentProps {
    initialItems?: PermintaanItem[]
    availableSlots?: JadwalSlotOption[]
    isLoading?: boolean
    onApprove?: (id: string) => Promise<void> | void
    onReject?: (id: string, alasan: string) => Promise<void> | void
    onProposeSchedule?: (id: string, slotId: string) => Promise<void> | void
}

export interface PermintaanCardProps {
    data: PermintaanItem
    ringkasanDetail?: KandidatRingkasanDetail | null
    onApprove: (id: string) => void
    onOpenReject: (item: PermintaanItem) => void
    onOpenPropose: (item: PermintaanItem) => void
    isProcessing?: boolean
}

export interface RingkasanTableCardProps {
    detail: KandidatRingkasanDetail | null
    isLoading?: boolean
    showHeader?: boolean
    onClose?: () => void
}

export interface RingkasanKandidatModalProps {
    isOpen: boolean
    onClose: () => void
    namaKandidat: string
    detail: KandidatRingkasanDetail | null
}

// Tetap dipertahankan jika halaman standalone Ringkasan Kandidat masih dipakai
export type RingkasanViewState = "active" | "empty"

export interface RingkasanKandidatContentProps {
    initialCandidates?: KandidatRingkasanDetail[]
    defaultSelectedId?: string
    onSelectCandidate?: (
        kandidatId: string
    ) => Promise<KandidatRingkasanDetail | null> | KandidatRingkasanDetail | null
}

export type HariType =
    | "Senin"
    | "Selasa"
    | "Rabu"
    | "Kamis"
    | "Jumat"
    | "Sabtu"
    | "Minggu"

export interface MentorAvailabilitySlot {
    id: string
    hari: HariType
    jamMulai: string
    jamSelesai: string
}
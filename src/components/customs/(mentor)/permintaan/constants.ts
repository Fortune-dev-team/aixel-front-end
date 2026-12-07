import type {
    JadwalSlotOption,
    PermintaanItem,
    PermintaanStatusType,
} from "./interfaces"

export const PERMINTAAN_STATUS_STYLES: Record<PermintaanStatusType, string> = {
    Menunggu: "border-[#D97706] bg-[#FFFBEB] text-[#B45309]",
    "Menunggu respon": "border-[#EA580C] bg-[#FFF7ED] text-[#C2410C]",
    Dijadwalkan: "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]",
    Ditolak: "border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]",
}

export const DEFAULT_JADWAL_SLOTS: JadwalSlotOption[] = [
    { id: "slot-01", label: "Kamis, 3 Des 2026, 10.00" },
    { id: "slot-02", label: "Jumat, 4 Des 2026, 14.00" },
    { id: "slot-03", label: "Senin, 7 Des 2026, 09.30" },
]

export const MOCK_PERMINTAAN_ITEMS: PermintaanItem[] = [
    {
        id: "prm-01",
        peranAtribut: "Mentee Komunikasi",
        namaMentee: "Rani Kusuma",
        jadwalDiajukan: "Selasa, 1 Des 2026, 12.21",
        catatan: "Siap untuk sesi penilaian level 2.",
        status: "Menunggu",
    },
]

import type {
    KandidatRingkasanDetail,
    RingkasanBagianItem,
} from "./interfaces"

export const MOCK_KANDIDAT_RINGKASAN: KandidatRingkasanDetail[] = [
    {
        id: "knd-01",
        nama: "Rani Kusuma",
        tesAwal: "Kesiapan: 65/100 · fokus: tingkat lanjut",
        sesiLevel1: "100% · 5 percobaan",
        sesiLevel2: "Pengenalan masalah · 4/5 · 1 percobaan",
        jawabanStudiKasus:
            "Identifikasi dulu pihak, menyusun prioritas, lalu mengevaluasi hasilnya.",
        catatanWawancaraSebelumnya: null,
    },
    {
        id: "knd-02",
        nama: "Nadia Putri",
        tesAwal: "Kesiapan: 78/100 · fokus: pengambilan keputusan",
        sesiLevel1: "100% · 1 percobaan",
        sesiLevel2: "Analisis akar masalah · 5/5 · 1 percobaan",
        jawabanStudiKasus:
            "Memetakan dampak jangka pendek dan menyelaraskan solusi lintas divisi.",
        catatanWawancaraSebelumnya:
            "Komunikasi terstruktur, perlu pendalaman pada mitigasi risiko.",
    },
    {
        id: "knd-03",
        nama: "Raka Mahendra",
        tesAwal: "Kesiapan: 60/100 · fokus: komunikasi",
        sesiLevel1: "90% · 2 percobaan",
        sesiLevel2: "Pengenalan masalah · 3/5 · 1 percobaan",
        jawabanStudiKasus:
            "Mengumpulkan data lapangan terlebih dahulu sebelum menentukan langkah.",
        catatanWawancaraSebelumnya: null,
    },
]

export function mapDetailToRows(
    detail: KandidatRingkasanDetail
): RingkasanBagianItem[] {
    return [
        {
            bagian: "Tes Awal",
            isi: detail.tesAwal,
        },
        {
            bagian: "Sesi Level 1",
            isi: detail.sesiLevel1,
        },
        {
            bagian: "Sesi Level 2",
            isi: detail.sesiLevel2,
        },
        {
            bagian: "Jawaban studi kasus",
            isi: detail.jawabanStudiKasus,
        },
        {
            bagian: "Catatan wawancara sebelumnya",
            isi: detail.catatanWawancaraSebelumnya?.trim() || "Belum ada",
        },
    ]
}

import type {
    HariType,
    MentorAvailabilitySlot,
} from "./interfaces"

export const HARI_OPTIONS: HariType[] = [
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
    "Minggu",
]

export const INITIAL_AVAILABILITY_SLOTS: MentorAvailabilitySlot[] = [
    { id: "slot-1", hari: "Selasa", jamMulai: "13:00", jamSelesai: "14:00" },
    { id: "slot-2", hari: "Kamis", jamMulai: "10:00", jamSelesai: "11:00" },
]

export function formatSlotToOption(
    slot: MentorAvailabilitySlot
): JadwalSlotOption {
    return {
        id: slot.id,
        label: `${slot.hari} · ${slot.jamMulai} - ${slot.jamSelesai}`,
    }
}
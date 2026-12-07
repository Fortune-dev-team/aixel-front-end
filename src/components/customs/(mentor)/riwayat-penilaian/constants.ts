import type {
    RiwayatKeputusanStatus,
    RiwayatPenilaianItem,
} from "./interfaces"

export const KEPUTUSAN_BADGE_STYLES: Record<RiwayatKeputusanStatus, string> = {
    Ulang:
        "border-[#D97706] bg-[#FFFBEB] text-[#B45309]",
    "Tidak Lulus":
        "border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]",
    Lulus:
        "border-[#16A34A] bg-[#F0FDF4] text-[#15803D]",
}

export const MOCK_RIWAYAT_PENILAIAN: RiwayatPenilaianItem[] = [
    {
        id: "rwy-01",
        anggota: "Rani Kusuma",
        atribut: "Komunikasi",
        keputusan: "Ulang",
        catatan: "Materi belum terbuka.",
    },
    {
        id: "rwy-02",
        anggota: "Budi Santoso",
        atribut: "Komunikasi",
        keputusan: "Tidak Lulus",
        catatan: "Masih terdapat kesalahan alur.",
    },
    {
        id: "rwy-03",
        anggota: "Tia Anggraini",
        atribut: "Komunikasi",
        keputusan: "Lulus",
        catatan: "Contoh jelas dan terstruktur.",
    },
]
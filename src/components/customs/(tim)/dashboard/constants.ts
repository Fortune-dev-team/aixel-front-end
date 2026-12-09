import type { DashboardSnapshot } from "./interfaces"

export const DASHBOARD_SNAPSHOT: DashboardSnapshot = {
    stats: {
        goalAktif: "1/2",
        atributDimiliki: "1",
        level3Terbuka: "1",
        notifikasi: "2",
    },
    goals: [
        {
            id: "komunikasi",
            atribut: "Komunikasi",
            level1: "Lulus",
            level2: "Lulus",
            level3: "Lulus",
            progres: 100,
        },
        {
            id: "problem-solving",
            atribut: "Problem Solving",
            level1: "Lulus",
            level2: "Lulus",
            level3: "Terbuka",
            progres: 65,
        },
    ],
    ownedAttributes: [
        {
            id: "attr-komundfvdvdfikasi",
            atribut: "Komunikasi",
            keterangan: "Lulus wawancara",
            tanggalLulus: "06 Nov 2026",
            mentor: "Dimas Prakoso",
            berlakuHingga: "06 Nov 2027",
            status: "Aktif",
        },
    ],
}
import type { TeamNavGroup } from "./interfaces"

export const TEAM_NAV_GROUPS: TeamNavGroup[] = [
    {
        title: "Tim",
        items: [
            { label: "Dashboard", href: "/team/dashboard" },
            { label: "Goals", href: "/team/goal" },
            { label: "Course", href: "/team/course" },
            { label: "Sertifikat", href: "/team/hasil" },
            { label: "Profil", href: "/team/profil" },
        ],
    },
    {
        title: "Mentor",
        items: [
            { label: "Permintaan", href: "/team/permintaan" },
            { label: "Input Hasil", href: "/team/input-hasil" },
            { label: "Riwayat Penilaian", href: "/team/riwayat-penilaian" },
        ],
    },
]

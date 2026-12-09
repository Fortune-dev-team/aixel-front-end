"use client"

import { useRouter } from "next/navigation"
import { DASHBOARD_SNAPSHOT } from "./constants"

export function useDashboard() {
    const router = useRouter()

    const statItems = [
        { label: "Goal aktif", value: DASHBOARD_SNAPSHOT.stats.goalAktif },
        { label: "Atribut dimiliki", value: DASHBOARD_SNAPSHOT.stats.atributDimiliki },
        { label: "Level 3 terbuka", value: DASHBOARD_SNAPSHOT.stats.level3Terbuka },
        { label: "Notifikasi", value: DASHBOARD_SNAPSHOT.stats.notifikasi },
    ]

    const goToGoalSelection = () => router.push("/team/course")
    const goToCourse = () => router.push("/team/course")

    return {
        statItems,
        goals: DASHBOARD_SNAPSHOT.goals,
        ownedAttributes: DASHBOARD_SNAPSHOT.ownedAttributes,
        goToGoalSelection,
        goToCourse,
    }
}
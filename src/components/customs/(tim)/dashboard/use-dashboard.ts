"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "@heroui/react"
import {
    asArray,
    asRecord,
    dateText,
    getTeamGoals,
    getTeamMemberAttributes,
    getTeamProfile,
    getUnreadNotificationCount,
    mapGoalLevelStatus,
    numberValue,
    text,
} from "@/lib/role-data"
import type { GoalProgressRow, OwnedAttributeRow } from "./interfaces"

export function useDashboard() {
    const router = useRouter()
    const [goals, setGoals] = React.useState<GoalProgressRow[]>([])
    const [ownedAttributes, setOwnedAttributes] = React.useState<OwnedAttributeRow[]>([])
    const [userName, setUserName] = React.useState("Pengguna")
    const [notificationCount, setNotificationCount] = React.useState(0)
    const [isLoading, setIsLoading] = React.useState(true)

    React.useEffect(() => {
        const controller = new AbortController()
        void Promise.all([
            getTeamGoals(controller.signal),
            getTeamMemberAttributes(controller.signal),
            getUnreadNotificationCount(controller.signal),
            getTeamProfile(controller.signal),
        ]).then(([goalRecords, memberAttributes, unreadCount, profile]) => {
            if (controller.signal.aborted) return

            const levelsForGoal = (goal: (typeof goalRecords)[number]) =>
                asArray(goal.levels).map((value) => asRecord(value))
            const nextGoals = goalRecords.map((goal, index) => {
                const levels = levelsForGoal(goal)
                const byLevel = (number: number) =>
                    levels.find((level) =>
                        numberValue(asRecord(level.level).level_number ?? level.level_number) === number
                    )
                const statusLabel = (level: ReturnType<typeof byLevel>) => {
                    if (!level) return "Terkunci" as const
                    const status = mapGoalLevelStatus(level.status)
                    return status === "passed"
                        ? "Lulus" as const
                        : status === "active" || status === "in_progress"
                          ? "Terbuka" as const
                          : "Terkunci" as const
                }
                const passedCount = levels.filter(
                    (level) => mapGoalLevelStatus(level.status) === "passed",
                ).length
                const attribute = asRecord(goal.attribute)
                return {
                    id: text(goal.id, String(index)),
                    atribut: text(attribute.name, "Atribut"),
                    level1: statusLabel(byLevel(1)),
                    level2: statusLabel(byLevel(2)),
                    level3: statusLabel(byLevel(3)),
                    progres: Math.round((passedCount / 3) * 100),
                }
            })
            setGoals(nextGoals)
            setOwnedAttributes(memberAttributes.map((item, index) => {
                const attribute = asRecord(item.attribute)
                return {
                    id: text(item.id, String(index)),
                    atribut: text(attribute.name, "Atribut"),
                    keterangan: text(item.origin, "Pencapaian"),
                    tanggalLulus: dateText(item.achieved_at),
                    mentor: text(asRecord(asRecord(item).mentor).full_name, "Mentor"),
                    berlakuHingga: dateText(item.expires_at),
                    status: item.is_expired ? "Kadaluarsa" : "Aktif",
                }
            }))
            setNotificationCount(unreadCount)
            setUserName(text(profile.full_name, "Pengguna"))
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                toast.danger(error instanceof Error ? error.message : "Gagal memuat dashboard.")
            }
        }).finally(() => {
            if (!controller.signal.aborted) setIsLoading(false)
        })
        return () => controller.abort()
    }, [])

    const statItems = [
        { label: "Goal aktif", value: String(goals.length) },
        { label: "Atribut dimiliki", value: String(ownedAttributes.length) },
        {
            label: "Level 3 terbuka",
            value: String(goals.filter((goal) => ["Terbuka", "Lulus"].includes(goal.level3)).length),
        },
        { label: "Notifikasi", value: String(notificationCount) },
    ]

    const goToGoalSelection = () => router.push("/team/course")
    const goToCourse = () => router.push("/team/course")

    return {
        userName,
        statItems,
        goals,
        ownedAttributes,
        isLoading,
        goToGoalSelection,
        goToCourse,
    }
}
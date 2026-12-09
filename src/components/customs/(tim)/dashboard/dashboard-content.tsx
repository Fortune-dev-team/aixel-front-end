"use client"

import { StatCard } from "./cards/stat-card"
import { GoalProgressTable } from "./tables/goal-progress-table"
import { OwnedAttributesTable } from "./tables/owned-attributes-table"
import { useDashboard } from "./use-dashboard"
import { DashboardHeader } from "./widgets/dashboard-header"
import { Button } from "@/components/ui/button"
import { TesAwalHeader } from "../tes-awal/widgets/tes-awal-header"
import { useTesAwal } from "../tes-awal/use-tes-awal"
export function DashboardContent() {
    const {
        statItems,
        goals,
        ownedAttributes,
        goToGoalSelection,
        goToCourse,
    } = useDashboard()

    const { handleUlangiTes } = useTesAwal()

    return (
        <div className="w-full">
            <DashboardHeader userName="Alex" />

            <section
                aria-label="Ringkasan Statistik"
                className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4"
            >
                {statItems.map((stat) => (
                    <StatCard key={stat.label} label={stat.label} value={stat.value} />
                ))}
            </section>
            <section className="mt-8 w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                <div className="flex items-center justify-between gap-4">
                    <TesAwalHeader />
                    <Button
                        variant="coral"
                        size="sm"
                        onPress={handleUlangiTes}
                        className="shrink-0 cursor-pointer self-center text-[#0A0A0A]"
                    >
                        Ulangi tes
                    </Button>
                </div>
            </section>
            <GoalProgressTable
                rows={goals}
                onOpenCourse={goToCourse}
                onSelectGoal={goToGoalSelection}
            />

            <OwnedAttributesTable rows={ownedAttributes} />
        </div>
    )
}
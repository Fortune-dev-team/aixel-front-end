"use client"

import { StatCard } from "./cards/stat-card"
import { GoalProgressTable } from "./tables/goal-progress-table"
import { OwnedAttributesTable } from "./tables/owned-attributes-table"
import { useDashboard } from "./use-dashboard"
import { DashboardHeader } from "./widgets/dashboard-header"
import { Button } from "@/components/ui/button"
import { TesAwalHeader } from "../tes-awal/widgets/tes-awal-header"
import { TesAwalTable } from "../tes-awal/tables/tes-awal-table"
import { useTesAwal } from "../tes-awal/use-tes-awal"
export function DashboardContent() {
    const {
        demoState,
        setDemoState,
        statItems,
        goals,
        ownedAttributes,
        goToGoalSelection,
        goToCourse,
    } = useDashboard()

    const {
        data: tesAwalData,
        handleUlangiTes,
    } = useTesAwal()

    return (
        <div className="w-full">
            <DashboardHeader
                userName="Alex"
                demoState={demoState}
                onDemoStateChange={setDemoState}
            />

            <section
                aria-label="Ringkasan Statistik"
                className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4"
            >
                {statItems.map((stat) => (
                    <StatCard key={stat.label} label={stat.label} value={stat.value} />
                ))}
            </section>
            <section className="mt-8 w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                <div className="flex flex-col items-center sm:flex-row sm:items-start sm:justify-between ">
                    <div>
                        <TesAwalHeader />
                    </div>
                    <div className="h-full flex items-center justify-center">
                        <Button
                            variant="coral"
                            size="sm"
                            onPress={handleUlangiTes}
                            className="shrink-0 cursor-pointer text-[#0A0A0A]"
                        >
                            Ulangi tes
                        </Button>
                    </div>
                </div>

                {/* <TesAwalTable rows={tesAwalData} /> */}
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
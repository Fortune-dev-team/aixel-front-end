"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Chip, type ChipVariant } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { toast } from "@heroui/react";
import { cn } from "@/lib/utils";
import { LEVEL_METADATA } from "./constants";
import { api } from "@/lib/api-endpoints";
import { asArray, mapGoalLevelStatus, text } from "@/lib/role-data";
import type { LevelStatus } from "./interfaces";
import { useCourseProgress } from "./use-course-progress";
import { CourseHeader } from "./widgets/course-header";

function getBadgeConfig(status: LevelStatus): { label: string; variant: ChipVariant } {
    switch (status) {
        case "passed":
            return {
                label: "Lulus",
                variant: "green",
            };
        case "active":
        case "in_progress":
            return {
                label: "Aktif",
                variant: "blue",
            };
        default:
            return {
                label: "Terkunci",
                variant: "neutral",
            };
    }
}

export function CourseContent() {
    const router = useRouter();
    const {
        hasGoal,
        selectedGoal,
        progress,
        courseGoals,
        selectCourseGoal,
        setCourseGoals,
        updateLevelStatus,
    } = useCourseProgress();

    React.useEffect(() => {
        const controller = new AbortController();
        void api.goals.list({ signal: controller.signal }).then((response) => {
            const goals = asArray<Record<string, unknown>>(response).map((goal) => {
                const attribute = typeof goal.attribute === "object" && goal.attribute !== null ? goal.attribute as Record<string, unknown> : {};
                return {
                    id: text(goal.id, "goal"),
                    title: text(attribute.name, "Atribut"),
                    category: text(attribute.code, "Kompetensi"),
                };
            });
            setCourseGoals(goals);
            const rawGoals = asArray<Record<string, unknown>>(response);
            rawGoals.forEach((goal) => {
                const goalId = text(goal.id, "");
                const levels = Array.isArray(goal.levels) ? goal.levels as Array<Record<string, unknown>> : [];
                levels.forEach((level) => {
                    const definition = typeof level.level === "object" && level.level !== null ? level.level as Record<string, unknown> : {};
                    const number = Number(definition.level_number);
                    if (number === 1 || number === 2 || number === 3) {
                        updateLevelStatus(goalId, number, mapGoalLevelStatus(level.status));
                    }
                });
            });
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                toast.danger(
                    error instanceof Error ? `Gagal memuat course: ${error.message}` : "Gagal memuat course.",
                    { timeout: 5000 },
                );
            }
        });
        return () => controller.abort();
    }, [setCourseGoals, updateLevelStatus]);

    return (
        <div className="w-full">
            <CourseHeader
                title="Course"
                subtitle="Level harus berurutan. Tidak ada batas waktu belajar, progres tersimpan."
            />

            {!hasGoal ? (
                <EmptyState
                    message="Belum ada goal aktif. Pilih goal untuk memulai course."
                />
            ) : (
                <>
                    {/* Dropdown Pemilih Goal */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="relative w-full max-w-[220px]">
                            <select
                                aria-label="Pilih goal aktif"
                                value={selectedGoal.id}
                                onChange={(e) => {
                                    selectCourseGoal(e.target.value);
                                }}
                                className="w-full cursor-pointer appearance-none rounded-lg border-2 border-[#0A0A0A] bg-[#FDFCFA] px-3 py-2 pr-8 font-mono text-xs font-semibold text-[#0A0A0A] shadow-[2px_2px_0_0_#0A0A0A] focus:outline-none"
                            >
                                {courseGoals.map((goal) => (
                                    <option key={goal.id} value={goal.id}>
                                        {goal.title}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#0A0A0A]"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 9l6 6 6-6"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* Grid 3 Kartu Level */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {LEVEL_METADATA.map((item) => {
                            const status = progress[item.key];
                            const badge = getBadgeConfig(status);
                            const isLocked = status === "locked";

                            return (
                                <div
                                    key={item.level}
                                    className={cn(
                                        "flex flex-col justify-between rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-4 shadow-[3px_3px_0_0_#0A0A0A]",
                                        isLocked && "opacity-75"
                                    )}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                                    {item.title}
                                                </h2>
                                                <p className="font-sans text-xs font-medium text-[#525252]">
                                                    {item.subtitle}
                                                </p>
                                            </div>

                                            <Chip
                                                variant={badge.variant}
                                                className="shrink-0"
                                            >
                                                {badge.label}
                                            </Chip>
                                        </div>

                                        <p className="mt-3 font-sans text-xs leading-relaxed text-[#6B6B6B]">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="mt-5">
                                        {isLocked ? (
                                            <Button
                                                variant="white"
                                                size="sm"
                                                className="pointer-events-none opacity-60 select-none"
                                            >
                                                Terkunci
                                            </Button>
                                        ) : status === "passed" ? (
                                            <Button
                                                variant="white"
                                                size="sm"
                                                onPress={() => router.push(item.href)}
                                            >
                                                Lihat detail
                                            </Button>
                                        ) : (
                                            <Button
                                                variant="coral"
                                                size="sm"
                                                onPress={() => router.push(item.href)}
                                            >
                                                {item.level === 3
                                                    ? "Pilih jadwal"
                                                    : status === "in_progress"
                                                        ? "Lanjutkan"
                                                        : "Mulai"}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

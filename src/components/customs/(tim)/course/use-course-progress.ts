"use client";

import { useSyncExternalStore } from "react";
import type {
    CourseGoalOption,
    GoalLevelProgress,
    LevelNumber,
    LevelStatus,
} from "./interfaces";

interface CourseStoreSnapshot {
    hasGoal: boolean;
    selectedGoalId: string;
    goals: CourseGoalOption[];
    progressByGoal: Record<string, GoalLevelProgress>;
}

const EMPTY_GOAL: CourseGoalOption = { id: "", title: "", category: "" };

const DEFAULT_SNAPSHOT: CourseStoreSnapshot = {
    hasGoal: false,
    selectedGoalId: "",
    goals: [],
    progressByGoal: {},
};

let currentSnapshot: CourseStoreSnapshot = DEFAULT_SNAPSHOT;
const listeners = new Set<() => void>();

function emitChange() {
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function getSnapshot(): CourseStoreSnapshot {
    return currentSnapshot;
}

function getServerSnapshot(): CourseStoreSnapshot {
    return DEFAULT_SNAPSHOT;
}

export function selectCourseGoal(goalId: string) {
    if (!currentSnapshot.goals.some((goal) => goal.id === goalId)) return;
    currentSnapshot = {
        ...currentSnapshot,
        selectedGoalId: goalId,
    };
    emitChange();
}

export function setCourseGoals(goals: CourseGoalOption[]) {
    const selectedGoalId = goals.some((goal) => goal.id === currentSnapshot.selectedGoalId)
        ? currentSnapshot.selectedGoalId
        : goals[0]?.id ?? "";
    currentSnapshot = {
        ...currentSnapshot,
        goals,
        selectedGoalId,
        hasGoal: goals.length > 0,
    };
    emitChange();
}

export function updateLevelStatus(
    goalId: string,
    level: LevelNumber,
    status: LevelStatus
) {
    if (!goalId || !currentSnapshot.goals.some((goal) => goal.id === goalId)) return;
    const existing = currentSnapshot.progressByGoal[goalId] ?? {
        level1: "locked",
        level2: "locked",
        level3: "locked",
    };

    const updated: GoalLevelProgress = { ...existing };

    if (level === 1) {
        updated.level1 = status;
        if (status === "passed" && updated.level2 === "locked") {
            updated.level2 = "active";
        }
    } else if (level === 2) {
        updated.level2 = status;
        if (status === "passed" && updated.level3 === "locked") {
            updated.level3 = "active";
        }
    } else if (level === 3) {
        updated.level3 = status;
    }

    currentSnapshot = {
        ...currentSnapshot,
        progressByGoal: {
            ...currentSnapshot.progressByGoal,
            [goalId]: updated,
        },
    };
    emitChange();
}

export function useCourseProgress() {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const selectedGoal =
        snapshot.goals.find((g) => g.id === snapshot.selectedGoalId) ?? EMPTY_GOAL;

    const progress = snapshot.progressByGoal[selectedGoal.id] ?? {
        level1: "locked",
        level2: "locked",
        level3: "locked",
    };

    return {
        hasGoal: snapshot.hasGoal,
        selectedGoal,
        courseGoals: snapshot.goals,
        progress,
        selectCourseGoal,
        setCourseGoals,
        updateLevelStatus,
    };
}

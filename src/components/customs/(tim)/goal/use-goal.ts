"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import { useCourseProgress } from "../course/use-course-progress";
import type { GoalAttribute } from "./interfaces";

export function useGoal() {
    const { activeGoalIds, addActiveGoal, removeActiveGoal } =
        useCourseProgress();
    const [goalToDelete, setGoalToDelete] =
        React.useState<GoalAttribute | null>(null);

    const handleActivateGoal = (attribute: GoalAttribute) => {
        const added = addActiveGoal(attribute.id);
        if (!added) {
            toast.danger("Goal gagal ditambahkan.", { timeout: 3500 });
            return;
        }

        toast.success("Goal ditambahkan.", { timeout: 3500 });
    };

    const handleConfirmDelete = () => {
        if (!goalToDelete) return;
        removeActiveGoal(goalToDelete.id);
        setGoalToDelete(null);
    };

    return {
        activeGoalIds,
        goalToDelete,
        setGoalToDelete,
        handleActivateGoal,
        handleConfirmDelete,
    };
}

"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import type { GoalAttribute } from "./interfaces";

export function useGoal() {
    const [activeGoalIds, setActiveGoalIds] = React.useState<string[]>([]);
    const [goalToDelete, setGoalToDelete] =
        React.useState<GoalAttribute | null>(null);

    const handleActivateGoal = (attribute: GoalAttribute) => {
        if (activeGoalIds.includes(attribute.id)) {
            toast.danger("Goal gagal ditambahkan.", { timeout: 3500 });
            return;
        }

        setActiveGoalIds((previous) => [...previous, attribute.id]);
        toast.success("Goal ditambahkan.", { timeout: 3500 });
    };

    const handleConfirmDelete = () => {
        if (!goalToDelete) return;
        setActiveGoalIds((previous) =>
            previous.filter((id) => id !== goalToDelete.id)
        );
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

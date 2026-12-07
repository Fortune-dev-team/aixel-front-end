"use client";

import * as React from "react";

export interface MentorStatusState {
    status: "empty" | "pending" | "active";
    attributeTitle: string;
    validUntil: string;
    rejectionReason?: string;
}

interface TeamStateContextValue {
    mentorState: MentorStatusState;
    acceptMentorInvitation: () => void;
    rejectMentorInvitation: (reason: string) => void;
}

const INITIAL_MENTOR_STATE: MentorStatusState = {
    status: "pending",
    attributeTitle: "Komunikasi",
    validUntil: "19 Nov 2027",
};

const TeamStateContext =
    React.createContext<TeamStateContextValue | null>(null);

export function TeamStateProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [mentorState, setMentorState] =
        React.useState<MentorStatusState>(INITIAL_MENTOR_STATE);

    const acceptMentorInvitation = React.useCallback(() => {
        setMentorState((prev) => {
            if (prev.status !== "pending") return prev;

            return {
                ...prev,
                status: "active",
                rejectionReason: undefined,
            };
        });
    }, []);

    const rejectMentorInvitation = React.useCallback((reason: string) => {
        const trimmedReason = reason.trim();
        if (!trimmedReason) {
            throw new Error("Alasan penolakan wajib diisi.");
        }

        setMentorState({
            status: "empty",
            attributeTitle: "",
            validUntil: "",
            rejectionReason: trimmedReason,
        });
    }, []);

    const value = React.useMemo(
        () => ({
            mentorState,
            acceptMentorInvitation,
            rejectMentorInvitation,
        }),
        [mentorState, acceptMentorInvitation, rejectMentorInvitation]
    );

    return (
        <TeamStateContext.Provider value={value}>
            {children}
        </TeamStateContext.Provider>
    );
}

export function useTeamState() {
    const context = React.useContext(TeamStateContext);

    if (!context) {
        throw new Error(
            "useTeamState harus digunakan di dalam TeamStateProvider."
        );
    }

    return context;
}
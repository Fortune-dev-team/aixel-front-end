
"use client";

import * as React from "react";

export interface MentorStatusState {
    status: "empty" | "pending" | "active";
    invitationStatus: "none" | "pending" | "accepted" | "rejected";
    attributeTitle: string;
    validUntil: string;
}

interface TeamStateContextValue {
    mentorState: MentorStatusState;
    invitationNotificationVisible: boolean;
    acceptMentorInvitation: () => void;
    rejectMentorInvitation: (reason: string) => void;
    dismissMentorInvitationNotification: () => void;
}

const INITIAL_MENTOR_STATE: MentorStatusState = {
    status: "pending",
    invitationStatus: "pending",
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

    const [invitationNotificationVisible, setInvitationNotificationVisible] =
        React.useState(false);

    const acceptMentorInvitation = React.useCallback(() => {
        setMentorState((prev) => ({
            ...prev,
            status: "active",
            invitationStatus: "accepted",
        }));

        setInvitationNotificationVisible(true);
    }, []);

    const rejectMentorInvitation = React.useCallback((reason: string) => {
        if (!reason.trim()) {
            throw new Error("Alasan penolakan wajib diisi.");
        }

        setMentorState((prev) => ({
            ...prev,
            status: "empty",
            invitationStatus: "rejected",
        }));

        setInvitationNotificationVisible(true);
    }, []);

    const dismissMentorInvitationNotification =
        React.useCallback(() => {
            setInvitationNotificationVisible(false);
        }, []);

    const value = React.useMemo(
        () => ({
            mentorState,
            invitationNotificationVisible,
            acceptMentorInvitation,
            rejectMentorInvitation,
            dismissMentorInvitationNotification,
        }),
        [
            mentorState,
            invitationNotificationVisible,
            acceptMentorInvitation,
            rejectMentorInvitation,
            dismissMentorInvitationNotification,
        ]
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

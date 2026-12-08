
"use client"

import * as React from "react"
import { toast } from "@heroui/react"
import { useTeamState } from "@/components/layout/team/team-state-context"
import { MentorInviteBanner } from "@/components/ui/MentorInviteBanner"
import { TandaiDibacaButton } from "./buttons/mark-read"
import { EmptyNotifikasiCard } from "./cards/empty-card"
import { NotifikasiItemCard } from "./cards/notification-item-card"
import type { NotifikasiContentProps, NotifikasiItem } from "./interfaces"
import { useNotifikasi } from "./use-notification"
import { NotifikasiHeader } from "./widgets/header"
import { RejectMentorModal } from "../hasil/modals/reject-mentor-modal"

export function NotificationContent({
    initialItems,
    isLoading = false,
    onDismissItem,
    onMarkAllRead,
}: NotifikasiContentProps) {
    const {
        items,
        isProcessing,
        handleDismiss,
        handleMarkAllRead,
    } = useNotifikasi({
        initialItems,
        onDismissItem,
        onMarkAllRead,
    })

    const {
        mentorState,
        invitationNotificationVisible,
        acceptMentorInvitation,
        rejectMentorInvitation,
        dismissMentorInvitationNotification,
    } = useTeamState()

    const [isRejectModalOpen, setIsRejectModalOpen] = React.useState(false)
    const [isSubmittingInvitation, setIsSubmittingInvitation] =
        React.useState(false)

    const invitationSubmissionRef = React.useRef(false)

    const hasPendingInvitation =
        mentorState.invitationStatus === "pending" &&
        mentorState.status === "pending"

    const hasInvitationResponse =
        invitationNotificationVisible &&
        (mentorState.invitationStatus === "accepted" ||
            mentorState.invitationStatus === "rejected")

    const beginInvitationSubmission = () => {
        if (
            invitationSubmissionRef.current ||
            !hasPendingInvitation
        ) {
            return false
        }

        invitationSubmissionRef.current = true
        setIsSubmittingInvitation(true)
        return true
    }

    const endInvitationSubmission = () => {
        invitationSubmissionRef.current = false
        setIsSubmittingInvitation(false)
    }

    const handleAcceptInvitation = () => {
        if (!beginInvitationSubmission()) return

        try {
            acceptMentorInvitation()

            toast.success(
                `Anda menjadi mentor ${mentorState.attributeTitle}.`,
                { timeout: 4000 }
            )
        } catch {
            toast.danger("Gagal menerima undangan mentor.", {
                timeout: 4000,
            })
        } finally {
            endInvitationSubmission()
        }
    }

    const handleRejectInvitation = (reason: string): boolean => {
        if (!reason.trim()) {
            toast.danger("Alasan penolakan wajib diisi.", {
                timeout: 4000,
            })
            return false
        }

        if (!beginInvitationSubmission()) return false

        try {
            rejectMentorInvitation(reason)

            setIsRejectModalOpen(false)

            toast.success("Penolakan undangan mentor berhasil dikirim.", {
                timeout: 4000,
            })

            return true
        } catch {
            toast.danger(
                "Gagal menolak undangan mentor. Silakan coba lagi.",
                { timeout: 4000 }
            )

            return false
        } finally {
            endInvitationSubmission()
        }
    }

    const mentorResponseNotification: NotifikasiItem | null =
        hasInvitationResponse
            ? {
                  id: "mentor-invitation-response",
                  pesan:
                      mentorState.invitationStatus === "accepted"
                          ? `Undangan menjadi mentor ${mentorState.attributeTitle} telah diterima.`
                          : `Undangan menjadi mentor ${mentorState.attributeTitle} telah ditolak.`,
                  waktu: "Baru saja",
                  isRead: true,
              }
            : null

    const hasNotifications =
        items.length > 0 ||
        hasPendingInvitation ||
        hasInvitationResponse

    return (
        <div className="w-full">
            <NotifikasiHeader />

            {!isLoading && !hasNotifications ? (
                <EmptyNotifikasiCard />
            ) : (
                <div className="flex w-full flex-col gap-4">
                    {hasPendingInvitation && (
                        <MentorInviteBanner
                            description={`Admin menunjuk Anda untuk menjadi mentor ${mentorState.attributeTitle}.`}
                            acceptLabel="Terima"
                            declineLabel="Tolak"
                            onAccept={handleAcceptInvitation}
                            onDecline={() => setIsRejectModalOpen(true)}
                            isDisabled={isSubmittingInvitation}
                        />
                    )}

                    {mentorResponseNotification && (
                        <NotifikasiItemCard
                            item={mentorResponseNotification}
                            isDisabled={isProcessing}
                            onDismiss={dismissMentorInvitationNotification}
                        />
                    )}

                    <div className="flex w-full flex-col gap-2.5">
                        {items.map((item) => (
                            <NotifikasiItemCard
                                key={item.id}
                                item={item}
                                isDisabled={isProcessing}
                                onDismiss={handleDismiss}
                            />
                        ))}
                    </div>

                    {items.length > 0 && (
                        <div>
                            <TandaiDibacaButton
                                isLoading={isProcessing}
                                onPress={handleMarkAllRead}
                            />
                        </div>
                    )}
                </div>
            )}

            <RejectMentorModal
                isOpen={isRejectModalOpen && hasPendingInvitation}
                attributeTitle={mentorState.attributeTitle}
                onClose={() => setIsRejectModalOpen(false)}
                onSubmit={handleRejectInvitation}
                isSubmitting={isSubmittingInvitation}
            />
        </div>
    )
}

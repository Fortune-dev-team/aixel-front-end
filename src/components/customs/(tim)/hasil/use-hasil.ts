"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import { api } from "@/lib/api-endpoints";
import { asArray, asRecord, dateText, getTeamMemberAttributes, text } from "@/lib/role-data";
import type { AttributeResultItem, CertificateData, MentorStatusState } from "./interfaces";

interface UseHasilOptions {
    initialResults?: AttributeResultItem[];
    initialMentorStatus?: MentorStatusState;
    onAcceptMentor?: () => Promise<void> | void;
    onRejectMentor?: (reason: string) => Promise<void> | void;
}

export function useHasil({
    initialResults = [],
    initialMentorStatus = { status: "empty", attributeTitle: "", validUntil: "" },
    onAcceptMentor,
    onRejectMentor,
}: UseHasilOptions = {}) {
    const [results, setResults] =
        React.useState<AttributeResultItem[]>(initialResults);
    const [mentorState, setMentorState] =
        React.useState<MentorStatusState>(initialMentorStatus);
    const [activeCertificate, setActiveCertificate] =
        React.useState<CertificateData | null>(null);
    const [isRejectModalOpen, setIsRejectModalOpen] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [mentorAttributeId, setMentorAttributeId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const controller = new AbortController();
        void Promise.all([
            getTeamMemberAttributes(controller.signal),
            api.certificates.findAll({ signal: controller.signal }),
        ]).then(([memberAttributes, certificateResponse]) => {
            const certificates = asArray<Record<string, unknown>>(certificateResponse);
            const mappedResults: AttributeResultItem[] = memberAttributes.map((item) => {
                const attribute = item.attribute ?? {};
                const certificate = certificates.find((value) => value.member_attribute_id === item.id);
                return {
                    id: text(attribute.id, text(item.id, "attribute")),
                    title: text(attribute.name, "Atribut"),
                    mentorName: "Mentor",
                    mentorNote: text(item.mentor_status_reason, "Belum ada catatan."),
                    status: String(item.status).toUpperCase() === "ACTIVE" ? "passed" : "failed_final",
                    certificate: certificate ? {
                        certificateNumber: text(certificate.certificate_number),
                        recipientName: text(asRecord(certificate.Users_user_id).full_name, "Anda"),
                        attributeTitle: text(attribute.name, "Atribut"),
                        mentorName: "Mentor",
                        passedDate: dateText(certificate.issued_at),
                        validUntil: dateText(certificate.valid_until),
                    } : undefined,
                };
            });
            setResults(mappedResults);
            const invitation = memberAttributes.find((item) => String(item.mentor_invitation_status).toUpperCase() === "INVITED");
            if (invitation) {
                setMentorAttributeId(invitation.id ?? null);
                setMentorState({
                    status: "pending",
                    attributeTitle: text(invitation.attribute?.name, "Atribut"),
                    validUntil: dateText(invitation.expires_at),
                });
            } else {
                const activeMentor = memberAttributes.find(
                    (item) => String(item.mentor_invitation_status).toUpperCase() === "ACCEPTED",
                );
                setMentorState(activeMentor
                    ? {
                        status: "active",
                        attributeTitle: text(activeMentor.attribute?.name, "Atribut"),
                        validUntil: dateText(activeMentor.expires_at),
                    }
                    : { status: "empty", attributeTitle: "", validUntil: "" });
            }
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                toast.danger(
                    error instanceof Error ? `Gagal memuat hasil: ${error.message}` : "Gagal memuat hasil.",
                    { timeout: 5000 },
                );
            }
        });
        return () => controller.abort();
    }, []);

    const handleAcceptMentor = async () => {
        try {
            setIsSubmitting(true);
            if (mentorAttributeId) {
                await api.memberAttributes.respondToMentorInvitation({
                    pathParams: { id: mentorAttributeId },
                    body: { accept: true },
                });
            }
            await onAcceptMentor?.();

            setMentorState((prev) => ({
                ...prev,
                status: "active",
            }));
            toast.success(
                `Anda menjadi mentor ${mentorState.attributeTitle.toLowerCase()}.`,
                { timeout: 4000 }
            );
        } catch (error) {
            toast.danger(
                error instanceof Error ? error.message : "Gagal menerima undangan mentor.",
                { timeout: 5000 },
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitRejectMentor = async (reason: string) => {
        if (!reason.trim()) {
            toast.danger("Penolakan gagal terkirim.", { timeout: 4000 });
            return;
        }

        try {
            setIsSubmitting(true);
            if (mentorAttributeId) {
                await api.memberAttributes.respondToMentorInvitation({
                    pathParams: { id: mentorAttributeId },
                    body: { accept: false, reason: reason.trim() },
                });
            }
            await onRejectMentor?.(reason.trim());

            setIsRejectModalOpen(false);
            setMentorState((prev) => ({
                ...prev,
                status: "empty",
            }));
            toast.success("Penolakan terkirim.", { timeout: 4000 });
        } catch (error) {
            toast.danger(
                error instanceof Error ? error.message : "Penolakan gagal terkirim.",
                { timeout: 5000 },
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        results,
        mentorState,
        activeCertificate,
        setActiveCertificate,
        isRejectModalOpen,
        setIsRejectModalOpen,
        isSubmitting,
        handleAcceptMentor,
        handleSubmitRejectMentor,
    };
}

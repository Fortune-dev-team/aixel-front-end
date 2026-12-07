"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import { api } from "@/lib/api-endpoints";
import { asArray, asRecord, dateText, getTeamMemberAttributes, text, unwrapData } from "@/lib/role-data";
import type { AttributeRenewalItem } from "./interfaces";

export function usePerpanjanganAtribut() {
    const [items, setItems] = React.useState<AttributeRenewalItem[]>([]);
    const [selectedItem, setSelectedItem] =
        React.useState<AttributeRenewalItem | null>(null);

    React.useEffect(() => {
        const controller = new AbortController();
        void Promise.all([
            getTeamMemberAttributes(controller.signal),
            api.renewals.findMine({ signal: controller.signal }),
        ]).then(([memberAttributes, renewalResponse]) => {
            const renewals = asArray<Record<string, unknown>>(renewalResponse);
            const mapped = memberAttributes.map((attribute) => {
                const renewal = renewals.find((item) => item.member_attribute_id === attribute.id);
                const status = String(renewal?.status ?? "").toUpperCase();
                const expired = Boolean(attribute.is_expired);
                return {
                    id: text(attribute.id, "attribute"),
                    attributeTitle: text(attribute.attribute?.name, "Atribut"),
                    expiresAt: dateText(attribute.expires_at),
                    status: status === "SUBMITTED" ? "pending_review" : status === "REJECTED" ? "rejected" : expired ? "expiring_soon" : "active",
                    note: text(renewal?.review_notes, "") || undefined,
                } as AttributeRenewalItem;
            });
            setItems(mapped);
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                toast.danger(
                    error instanceof Error ? `Gagal memuat perpanjangan: ${error.message}` : "Gagal memuat perpanjangan.",
                    { timeout: 5000 },
                );
            }
        });
        return () => controller.abort();
    }, []);

    const handleOpenUploadModal = (item: AttributeRenewalItem) => {
        setSelectedItem(item);
    };

    const handleCloseUploadModal = React.useCallback(() => {
        setSelectedItem(null);
    }, []);

    const handleSubmitProof = async (file: File | null, projectNote: string) => {
        if (!selectedItem) return;

        if (!file || !projectNote.trim()) {
            toast.danger("Bukti gagal dikirim.", { timeout: 4000 });
            return;
        }

        try {
            const renewal = await api.renewals.createRenewal({
                body: {
                    member_attribute_id: selectedItem.id,
                    project_name: projectNote.trim(),
                    project_description: projectNote.trim(),
                    role_in_project: "Team member",
                    project_period: new Date().getFullYear().toString(),
                },
            });
            const renewalId = asRecord(unwrapData(renewal)).id;
            if (typeof renewalId !== "string" || !renewalId) {
                throw new Error("ID permohonan perpanjangan tidak diterima dari server.");
            }
            await api.renewals.addEvidence({
                pathParams: { id: renewalId },
                body: {
                    evidence_type: "PROJECT_DOCUMENT",
                    file_name: file.name,
                    file_mime: file.type || "application/octet-stream",
                    file_size: file.size,
                },
            });
            setItems((prev) => prev.map((item) => item.id === selectedItem.id ? { ...item, status: "pending_review", note: undefined } : item));
            setSelectedItem(null);
            toast.success("Bukti perpanjangan terkirim.", { timeout: 4000 });
        } catch (error) {
            toast.danger(
                error instanceof Error ? error.message : "Bukti gagal dikirim.",
                { timeout: 5000 },
            );
        }
    };

    return {
        items,
        selectedItem,
        handleOpenUploadModal,
        handleCloseUploadModal,
        handleSubmitProof,
    };
}

"use client";

import * as React from "react";
import { toast } from "@heroui/react";
import { api } from "@/lib/api-endpoints";
import { asRecord, getTeamMemberAttributes, getTeamProfile, mapMemberAttribute, text } from "@/lib/role-data";
import type {
    OwnedAttributeItem,
    TeamProfileForm,
} from "./interfaces";

export function useProfil() {
    const [formData, setFormData] = React.useState<TeamProfileForm>({
        name: "",
        email: "",
        projectNote: "",
    });
    const [savedFormData, setSavedFormData] =
        React.useState<TeamProfileForm>(formData);
    const [isEditing, setIsEditing] = React.useState(false);
    const [errors, setErrors] = React.useState<
        Partial<Record<keyof TeamProfileForm, string>>
    >({});
    const [attributes, setAttributes] = React.useState<OwnedAttributeItem[]>([]);

    React.useEffect(() => {
        const controller = new AbortController();
        void Promise.all([
            getTeamProfile(controller.signal),
            getTeamMemberAttributes(controller.signal),
        ]).then(([profile, memberAttributes]) => {
            const loadedProfile = {
                name: text(profile.full_name, ""),
                email: text(profile.email, ""),
                projectNote: text(profile.bio, text(profile.job_title, "")),
            };
            setFormData(loadedProfile);
            setSavedFormData(loadedProfile);
            setAttributes(memberAttributes.map(mapMemberAttribute));
        }).catch((error: unknown) => {
            if (controller.signal.aborted) return;
            toast.danger(
                error instanceof Error
                    ? `Profil gagal dimuat: ${error.message}`
                    : "Profil gagal dimuat.",
                { timeout: 5000 },
            );
        });
        return () => controller.abort();
    }, []);

    const handleEdit = () => {
        setSavedFormData(formData);
        setIsEditing(true);
    };

    const handleCancel = () => {
        setFormData(savedFormData);
        setErrors({});
        setIsEditing(false);
    };

    const handleFieldChange = (field: keyof TeamProfileForm, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    const submitForm = async () => {
        const nextErrors: Partial<Record<keyof TeamProfileForm, string>> = {};
        if (!formData.name.trim()) {
            nextErrors.name = "Nama wajib diisi.";
        }
        if (
            !formData.email.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            nextErrors.email = "Format email tidak valid.";
        }
        if (!formData.projectNote.trim()) {
            nextErrors.projectNote = "Keterangan proyek wajib diisi.";
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            toast.danger("Perubahan gagal tersimpan.", { timeout: 4000 });
            return;
        }

        setErrors({});
        try {
            const updated = await api.profile.updateMyProfile({
                body: {
                    full_name: formData.name,
                    email: formData.email,
                    bio: formData.projectNote,
                },
            });
            const profile = asRecord(updated);
            const saved = {
                name: text(profile.full_name, formData.name),
                email: text(profile.email, formData.email),
                projectNote: text(profile.bio, formData.projectNote),
            };
            setFormData(saved);
            setSavedFormData(saved);
            setIsEditing(false);
            toast.success("Perubahan berhasil tersimpan.", { timeout: 4000 });
        } catch (error) {
            toast.danger(
                error instanceof Error
                    ? `Perubahan gagal tersimpan: ${error.message}`
                    : "Perubahan gagal tersimpan.",
                { timeout: 5000 },
            );
        }
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submitForm();
    };

    return {
        formData,
        errors,
        attributes,
        isEditing,
        handleFieldChange,
        handleSubmit,
        submitForm,
        handleEdit,
        handleCancel,
    };
}

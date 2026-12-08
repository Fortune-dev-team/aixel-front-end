"use client";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { TeamProfileForm } from "../interfaces";

interface ProfilFormCardProps {
    formData: TeamProfileForm;
    errors: Partial<Record<keyof TeamProfileForm, string>>;
    isEditing: boolean;
    onChange: (field: keyof TeamProfileForm, value: string) => void;
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    onEdit: () => void;
    onCancel: () => void;
}

export function ProfilFormCard({
    formData,
    errors,
    isEditing,
    onChange,
    onSubmit,
    onEdit,
    onCancel,
}: ProfilFormCardProps) {
    const readOnlyProps = !isEditing
        ? {
            readOnly: true,
            tabIndex: -1,
            className:
                "bg-white text-[#0A0A0A] pointer-events-none select-none cursor-default",
        }
        : {
            className: "bg-white text-[#0A0A0A]",
        };

    return (
        <div className="w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
            <form onSubmit={onSubmit} noValidate>
                <div className="space-y-4">
                    <FormField
                        label="Nama"
                        htmlFor="profil-name"
                        error={isEditing ? errors.name : undefined}
                    >
                        <Input
                            id="profil-name"
                            type="text"
                            size="sm"
                            value={formData.name}
                            onChange={(e) => onChange("name", e.target.value)}
                            placeholder="Masukkan nama lengkap"
                            {...readOnlyProps}
                        />
                    </FormField>

                    <FormField
                        label="Email"
                        htmlFor="profil-email"
                        error={isEditing ? errors.email : undefined}
                    >
                        <Input
                            id="profil-email"
                            type="email"
                            size="sm"
                            value={formData.email}
                            onChange={(e) => onChange("email", e.target.value)}
                            placeholder="nama@email.com"
                            {...readOnlyProps}
                        />
                    </FormField>

                    <FormField
                        label="Keterangan proyek"
                        htmlFor="profil-project-note"
                        error={isEditing ? errors.projectNote : undefined}
                    >
                        <Input
                            id="profil-project-note"
                            type="text"
                            size="sm"
                            value={formData.projectNote}
                            onChange={(e) =>
                                onChange("projectNote", e.target.value)
                            }
                            placeholder="Peran · Nama perusahaan atau proyek"
                            {...readOnlyProps}
                        />
                    </FormField>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                    {isEditing ? (
                        <>
                            <Button
                                type="button"
                                variant="white"
                                size="sm"
                                onPress={onCancel}
                            >
                                Batal
                            </Button>
                            <Button type="submit" variant="coral" size="sm">
                                Simpan
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="button"
                            variant="coral"
                            size="sm"
                            onPress={onEdit}
                        >
                            Edit
                        </Button>
                    )}
                </div>
            </form>
        </div>
    );
}
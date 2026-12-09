"use client";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/formfield";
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
    return (
        <div className="w-full rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#111111]">
            <form onSubmit={onSubmit} noValidate>
                <div className="space-y-4">
                    <FormField
                        label="Nama"
                        type="text"
                        value={formData.name}
                        onChange={(value) => onChange("name", value)}
                        placeholder="Masukkan nama lengkap"
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                        errorMessage={isEditing ? errors.name : undefined}
                    />
                    <FormField
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(value) => onChange("email", value)}
                        placeholder="nama@email.com"
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                        errorMessage={isEditing ? errors.email : undefined}
                    />
                    <FormField
                        label="Keterangan proyek"
                        type="text"
                        value={formData.projectNote}
                        onChange={(value) => onChange("projectNote", value)}
                        placeholder="Peran · Nama perusahaan atau proyek"
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                        errorMessage={
                            isEditing ? errors.projectNote : undefined
                        }
                    />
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
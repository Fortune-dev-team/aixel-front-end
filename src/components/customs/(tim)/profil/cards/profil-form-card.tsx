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

function ProfileValue({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="font-mono text-sm font-bold text-foreground">{label}</p>
            <p className="mt-1 font-sans text-sm text-[#262626]">{value}</p>
        </div>
    );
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
        <div className="w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
            {isEditing ? (
                <form onSubmit={onSubmit} noValidate>
                    <div className="space-y-4">
                        <FormField
                            label="Nama"
                            htmlFor="profil-name"
                            error={errors.name}
                        >
                            <Input
                                id="profil-name"
                                type="text"
                                size="sm"
                                value={formData.name}
                                onChange={(e) => onChange("name", e.target.value)}
                                placeholder="Masukkan nama lengkap"
                                className="bg-white"
                            />
                        </FormField>

                        <FormField
                            label="Email"
                            htmlFor="profil-email"
                            error={errors.email}
                        >
                            <Input
                                id="profil-email"
                                type="email"
                                size="sm"
                                value={formData.email}
                                onChange={(e) => onChange("email", e.target.value)}
                                placeholder="nama@email.com"
                                className="bg-white"
                            />
                        </FormField>

                        <FormField
                            label="Keterangan proyek"
                            htmlFor="profil-project-note"
                            error={errors.projectNote}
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
                                className="bg-white"
                            />
                        </FormField>
                    </div>

                    <div className="mt-5 flex justify-end gap-2">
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
                    </div>
                </form>
            ) : (
                <>
                    <div className="space-y-4">
                        <ProfileValue label="Nama" value={formData.name} />
                        <ProfileValue label="Email" value={formData.email} />
                        <ProfileValue
                            label="Keterangan proyek"
                            value={formData.projectNote}
                        />
                    </div>

                    <div className="mt-5 flex justify-end">
                        <Button
                            type="button"
                            variant="coral"
                            size="sm"
                            onPress={onEdit}
                        >
                            Edit
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}
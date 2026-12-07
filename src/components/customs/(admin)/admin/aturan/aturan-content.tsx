"use client";

import React, { useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { FormField } from "@/components/ui/formfield";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "../widgets/confirm-modal";
import { api } from "@/lib/api";
import { asArray, asRecord, text } from "@/lib/role-data";

interface AturanFormValues {
    batasGoalAktif: string;
    nilaiLulus: string;
    skorMinimalLevel2: string;
    lamaJedaWawancara: string;
    batasPengajuanUlang: string;
    batasMenteePerMentor: string;
    masaBerlakuAtribut: string;
}

const INITIAL_VALUES: AturanFormValues = {
    batasGoalAktif: "",
    nilaiLulus: "",
    skorMinimalLevel2: "",
    lamaJedaWawancara: "",
    batasPengajuanUlang: "",
    batasMenteePerMentor: "",
    masaBerlakuAtribut: "",
};

export function AturanContent() {
    const [savedValues, setSavedValues] = useState<AturanFormValues>(INITIAL_VALUES);
    const [formValues, setFormValues] = useState<AturanFormValues>(INITIAL_VALUES);
    const [rules, setRules] = useState<Map<string, unknown>>(new Map());
    const [isEditing, setIsEditing] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        void api.adminSystemRules.findAll({ signal: controller.signal })
            .then((response) => {
                if (controller.signal.aborted) return;
                const nextRules = new Map<string, unknown>();
                const nextValues = { ...INITIAL_VALUES };
                const fields: Record<string, keyof AturanFormValues> = {
                    max_active_goals: "batasGoalAktif",
                    pass_score_default: "nilaiLulus",
                    interview_cooldown_days: "lamaJedaWawancara",
                    interview_retry_limit: "batasPengajuanUlang",
                    max_active_mentees_per_mentor: "batasMenteePerMentor",
                    attribute_validity_months: "masaBerlakuAtribut",
                };
                for (const value of asArray(response)) {
                    const rule = asRecord(value);
                    const key = text(rule.key, "");
                    if (!key) continue;
                    nextRules.set(key, rule.value);
                    const field = fields[key];
                    if (field) {
                        const ruleValue = asRecord(rule.value).value ?? rule.value;
                        if (ruleValue !== undefined && ruleValue !== null) {
                            nextValues[field] = String(ruleValue);
                        }
                    }
                }
                setRules(nextRules);
                setSavedValues(nextValues);
                setFormValues(nextValues);
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    toast.danger(error instanceof Error ? error.message : "Gagal memuat aturan.", { timeout: 4000 });
                }
            });
        return () => controller.abort();
    }, []);

    const handleChange = (field: keyof AturanFormValues) => (value: string) => {
        setFormValues((prev) => ({ ...prev, [field]: value }));
    };

    const handleCancelEdit = () => {
        setFormValues(savedValues);
        setIsEditing(false);
    };

    const handleConfirmSave = async () => {
        const fieldKeys: Array<[keyof AturanFormValues, string]> = [
            ["batasGoalAktif", "max_active_goals"],
            ["nilaiLulus", "pass_score_default"],
            ["lamaJedaWawancara", "interview_cooldown_days"],
            ["batasPengajuanUlang", "interview_retry_limit"],
            ["batasMenteePerMentor", "max_active_mentees_per_mentor"],
            ["masaBerlakuAtribut", "attribute_validity_months"],
        ];
        try {
            await Promise.all(fieldKeys.flatMap(([field, key]) => {
                const currentValue = rules.get(key);
                if (currentValue === undefined || !formValues[field]) return [];
                const parsed = Number(formValues[field]);
                if (!Number.isFinite(parsed)) throw new Error(`Nilai aturan ${key} harus berupa angka.`);
                const storedValue = asRecord(currentValue);
                const value = Object.keys(storedValue).length > 0
                    ? { ...storedValue, value: parsed }
                    : parsed;
                return [api.adminSystemRules.update({ pathParams: { key }, body: { value } })];
            }));
            setSavedValues(formValues);
            setIsEditing(false);
            toast.success("Aturan berhasil disimpan.", { timeout: 4000 });
        } catch (error) {
            toast.danger(error instanceof Error ? error.message : "Gagal menyimpan aturan.", { timeout: 4000 });
        }
    };

    return (
        <div className="flex flex-col gap-6 max-w-full mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl font-black text-black tracking-tight">
                    Kelola Aturan
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    Angka-angka sistem. Nilai awal hanya contoh.
                </p>
            </div>

            {/* Form Card */}
            <div className="max-w-full rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0_0_#111111]">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (isEditing) {
                            setIsConfirmOpen(true);
                        }
                    }}
                    className="flex flex-col gap-4"
                >
                    <FormField
                        label="Batas goal aktif"
                        placeholder="Contoh: 3"
                        value={formValues.batasGoalAktif}
                        onChange={handleChange("batasGoalAktif")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />
                    <FormField
                        label="Nilai lulus (%)"
                        placeholder="Contoh: 75"
                        value={formValues.nilaiLulus}
                        onChange={handleChange("nilaiLulus")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />
                    <FormField
                        label="Skor minimal kriteria Level 2 (1-4)"
                        placeholder="Contoh: 3"
                        value={formValues.skorMinimalLevel2}
                        onChange={handleChange("skorMinimalLevel2")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />
                    <FormField
                        label="Lama jeda wawancara (7-14 hari)"
                        placeholder="Contoh: 7"
                        value={formValues.lamaJedaWawancara}
                        onChange={handleChange("lamaJedaWawancara")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />
                    <FormField
                        label="Batas pengajuan ulang wawancara"
                        placeholder="Contoh: 2"
                        value={formValues.batasPengajuanUlang}
                        onChange={handleChange("batasPengajuanUlang")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />
                    <FormField
                        label="Batas mentee per mentor"
                        placeholder="Contoh: 5"
                        value={formValues.batasMenteePerMentor}
                        onChange={handleChange("batasMenteePerMentor")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />
                    <FormField
                        label="Masa berlaku atribut (12-18 bulan)"
                        placeholder="Contoh: 12"
                        value={formValues.masaBerlakuAtribut}
                        onChange={handleChange("masaBerlakuAtribut")}
                        isReadOnly={!isEditing}
                        isDisabled={!isEditing}
                        isRequired
                    />

                    <div className="flex flex-row justify-end items-center gap-2.5 pt-2">
                        {isEditing ? (
                            <>
                                <Button
                                    variant="coral"
                                    size="md"
                                    onPress={() => setIsConfirmOpen(true)}
                                >
                                    Simpan Aturan
                                </Button>
                                <Button
                                    variant="white"
                                    size="md"
                                    onPress={handleCancelEdit}
                                >
                                    Batal
                                </Button>
                            </>
                        ) : (
                            <Button
                                variant="coral"
                                size="md"
                                onPress={() => setIsEditing(true)}
                            >
                                Edit
                            </Button>
                        )}
                    </div>
                </form>
            </div>

            <ConfirmModal
                isOpen={isConfirmOpen}
                onOpenChange={setIsConfirmOpen}
                title="Konfirmasi"
                message="Simpan aturan? Aturan akan berlaku untuk semua pengguna."
                confirmLabel="Simpan"
                confirmVariant="coral"
                onConfirm={handleConfirmSave}
            />
        </div>
    );
}

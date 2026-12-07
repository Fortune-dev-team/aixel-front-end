"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export interface InterviewRubricDraft {
    name: string;
    criteria: Array<{
        name: string;
        description: string;
        weight: number;
        descriptors: Array<{ score: number; label: string; descriptor: string }>;
    }>;
}

interface InterviewRubricModalProps {
    isOpen: boolean;
    attributeName: string;
    initialDraft: InterviewRubricDraft;
    isSaving?: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (draft: InterviewRubricDraft) => Promise<void>;
}

export function InterviewRubricModal({
    isOpen,
    attributeName,
    initialDraft,
    isSaving = false,
    onOpenChange,
    onSave,
}: InterviewRubricModalProps) {
    const [draft, setDraft] = React.useState(initialDraft);
    const [error, setError] = React.useState("");

    const updateCriterion = (index: number, name: string) => {
        setDraft((current) => ({
            ...current,
            criteria: current.criteria.map((criterion, criterionIndex) =>
                criterionIndex === index ? { ...criterion, name } : criterion,
            ),
        }));
    };

    const updateDescriptors = (index: number, value: string) => {
        const lines = value.split(/\r?\n/);
        setDraft((current) => ({
            ...current,
            criteria: current.criteria.map((criterion, criterionIndex) =>
                criterionIndex === index
                    ? {
                        ...criterion,
                        descriptors: criterion.descriptors.map((descriptor, descriptorIndex) => ({
                            ...descriptor,
                            descriptor: lines[descriptorIndex]?.trim() ?? "",
                        })),
                    }
                    : criterion,
            ),
        }));
    };

    const handleSave = async () => {
        if (!draft.name.trim()) {
            setError("Nama rubrik wajib diisi.");
            return;
        }
        if (draft.criteria.length !== 4 || draft.criteria.some((criterion) =>
            !criterion.name.trim() ||
            criterion.descriptors.length !== 4 ||
            criterion.descriptors.some((descriptor) => !descriptor.descriptor.trim()),
        )) {
            setError("Isi empat kriteria dan empat deskriptor skor untuk setiap kriteria.");
            return;
        }
        try {
            setError("");
            await onSave({
                ...draft,
                name: draft.name.trim(),
                criteria: draft.criteria.map((criterion) => ({
                    ...criterion,
                    name: criterion.name.trim(),
                    weight: 0.25,
                    descriptors: criterion.descriptors.map((descriptor) => ({
                        ...descriptor,
                        descriptor: descriptor.descriptor.trim(),
                    })),
                })),
            });
            onOpenChange(false);
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Rubrik wawancara gagal disimpan.");
        }
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
            <Modal.Backdrop className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/40 p-4">
                <Modal.Container className="w-full max-w-3xl">
                    <Modal.Dialog className="max-h-[90vh] overflow-y-auto rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none">
                        <Modal.Header className="flex flex-col gap-1 p-0">
                            <Modal.Heading className="font-mono text-base font-extrabold">
                                Rubrik Wawancara · {attributeName}
                            </Modal.Heading>
                            <p className="font-sans text-xs text-[#525252]">
                                Susun empat kriteria dan deskriptor skor 1–4. Bobot dibagi rata.
                            </p>
                        </Modal.Header>

                        <Modal.Body className="mt-4 flex flex-col gap-4 p-0">
                            <FormField label="Nama rubrik" required htmlFor="interview-rubric-name">
                                <Input
                                    id="interview-rubric-name"
                                    value={draft.name}
                                    onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                                    disabled={isSaving}
                                    className="bg-white"
                                />
                            </FormField>
                            {draft.criteria.map((criterion, index) => (
                                <section key={index} className="rounded-lg border border-[#0A0A0A]/30 p-3">
                                    <FormField label={`Kriteria ${index + 1}`} required htmlFor={`interview-criterion-${index}`}>
                                        <Input
                                            id={`interview-criterion-${index}`}
                                            value={criterion.name}
                                            onChange={(event) => updateCriterion(index, event.target.value)}
                                            disabled={isSaving}
                                            className="bg-white"
                                        />
                                    </FormField>
                                    <FormField
                                        className="mt-3"
                                        label="Deskriptor skor 1, 2, 3, 4 (satu per baris)"
                                        required
                                        htmlFor={`interview-descriptors-${index}`}
                                    >
                                        <Textarea
                                            id={`interview-descriptors-${index}`}
                                            rows={4}
                                            value={criterion.descriptors.map((descriptor) => descriptor.descriptor).join("\n")}
                                            onChange={(event) => updateDescriptors(index, event.target.value)}
                                            disabled={isSaving}
                                            className="bg-white"
                                        />
                                    </FormField>
                                </section>
                            ))}
                            {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
                        </Modal.Body>

                        <Modal.Footer className="mt-4 flex justify-end gap-2 p-0">
                            <Button variant="white" size="sm" isDisabled={isSaving} onPress={() => onOpenChange(false)}>
                                Batal
                            </Button>
                            <Button variant="coral" size="sm" isDisabled={isSaving} onPress={() => void handleSave()}>
                                {isSaving ? "Menyimpan..." : "Simpan draf"}
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}

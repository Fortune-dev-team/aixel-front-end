"use client";

import * as React from "react";
import {
    FieldError,
    ListBox,
    Modal,
    Select,
    type Key,
} from "@heroui/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/formfield";
import { TextLabel } from "@/components/ui/textlabel";

export interface TambahAtributModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: { nama: string; kategori: string; level: 1 | 2 | 3 }) => void;
}

const LEVEL_OPTIONS: Array<{ value: "1" | "2" | "3"; label: string }> = [
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3", label: "3" },
];

export function TambahAtributModal({
    isOpen,
    onOpenChange,
    onSubmit,
}: TambahAtributModalProps) {
    const [nama, setNama] = React.useState("");
    const [kategori, setKategori] = React.useState("");
    const [level, setLevel] = React.useState<"" | "1" | "2" | "3">("3");
    const [errors, setErrors] = React.useState<{
        nama?: string;
        kategori?: string;
        level?: string;
    }>({});

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            setNama("");
            setKategori("");
            setLevel("3");
            setErrors({});
        }
        onOpenChange(open);
    };

    const handleSave = () => {
        const nextErrors: { nama?: string; kategori?: string; level?: string } = {};
        if (!nama.trim()) nextErrors.nama = "Nama atribut wajib diisi.";
        if (!kategori.trim()) nextErrors.kategori = "Kategori wajib diisi.";
        if (!level) nextErrors.level = "Pilih level terlebih dahulu.";

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        onSubmit({
            nama: nama.trim(),
            kategori: kategori.trim(),
            level: Number(level) as 1 | 2 | 3,
        });
        handleOpenChange(false);
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={handleOpenChange}>
            <Modal.Backdrop className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/40 p-4">
                <Modal.Container placement="center" className="flex w-full max-w-md items-center justify-center">
                    <Modal.Dialog className="w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none">
                        <Modal.Header className="flex flex-row items-start justify-between gap-3 p-0">
                            <Modal.Heading className="font-mono text-base font-extrabold text-[#0A0A0A]">
                                Tambah Atribut
                            </Modal.Heading>
                            <button
                                type="button"
                                onClick={() => onOpenChange(false)}
                                aria-label="Tutup modal"
                                className="cursor-pointer rounded p-0.5 text-[#0A0A0A] transition-colors hover:bg-black/5"
                            >
                                <X className="size-4 stroke-[2.2]" />
                            </button>
                        </Modal.Header>

                        <Modal.Body className="mt-4 flex flex-col gap-3.5 p-0">
                            <FormField
                                label="Nama Atribut"
                                value={nama}
                                onChange={(val) => {
                                    setNama(val);
                                    if (errors.nama) setErrors((prev) => ({ ...prev, nama: undefined }));
                                }}
                                errorMessage={errors.nama}
                                isRequired
                            />
                            <FormField
                                label="Kategori"
                                placeholder="Mis. Teknologi, Desain"
                                value={kategori}
                                onChange={(val) => {
                                    setKategori(val);
                                    if (errors.kategori) setErrors((prev) => ({ ...prev, kategori: undefined }));
                                }}
                                errorMessage={errors.kategori}
                                isRequired
                            />
                            <Select
                                aria-label="Level"
                                placeholder="Pilih level"
                                selectedKey={level || null}
                                onSelectionChange={(key: Key | null) => {
                                    if (key === "1" || key === "2" || key === "3") {
                                        setLevel(key);
                                    } else {
                                        setLevel("");
                                    }
                                    if (errors.level) setErrors((prev) => ({ ...prev, level: undefined }));
                                }}
                                isInvalid={Boolean(errors.level)}
                                className="flex w-full flex-col gap-1"
                            >
                                <TextLabel required>Level</TextLabel>
                                <Select.Trigger className="flex h-10 w-full cursor-pointer items-center justify-between rounded-lg border-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] px-3 font-sans text-xs text-[#0A0A0A] outline-none focus-visible:shadow-[2px_2px_0px_#FF5722]">
                                    <Select.Value className="truncate text-left data-[placeholder=true]:text-[#737373]" />
                                    <Select.Indicator className="size-3.5 shrink-0 text-[#0A0A0A]" />
                                </Select.Trigger>
                                <Select.Popover className="z-[60] min-w-[var(--trigger-width)] rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-1 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none">
                                    <ListBox className="flex flex-col gap-0.5 outline-none">
                                        {LEVEL_OPTIONS.map((item) => (
                                            <ListBox.Item
                                                key={item.value}
                                                id={item.value}
                                                textValue={item.label}
                                                className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 font-sans text-xs text-[#0A0A0A] outline-none hover:bg-[#EFEFEB] data-[focused=true]:bg-[#EFEFEB] data-[selected=true]:bg-[#FF5722] data-[selected=true]:font-medium data-[selected=true]:text-[#FDFCFA]"
                                            >
                                                {item.label}
                                                <ListBox.ItemIndicator />
                                            </ListBox.Item>
                                        ))}
                                    </ListBox>
                                </Select.Popover>
                                {errors.level && (
                                    <FieldError className="font-sans text-[11px] font-medium text-[#DC2626]">
                                        {errors.level}
                                    </FieldError>
                                )}
                            </Select>
                        </Modal.Body>

                        <Modal.Footer className="mt-5 flex flex-row items-center justify-start gap-2.5 p-0">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => onOpenChange(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="coral"
                                size="sm"
                                onPress={handleSave}
                            >
                                Simpan
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}

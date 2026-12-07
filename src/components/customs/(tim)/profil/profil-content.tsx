"use client";

import * as React from "react";
import { Tabs } from "@heroui/react";
import { cn } from "@/lib/utils";
import { ProfilFormCard } from "./cards/profil-form-card";
import { OwnedAttributesTable } from "./tables/owned-attributes-table";
import { useProfil } from "./use-profil";
import { ProfilHeader } from "./widgets/profil-header";
import { useTeamState } from "@/components/layout/team/team-state-context";
import { Chip } from "@/components/ui/Chip";
import { UploadRenewalModal } from "../perpanjangan-atribut/modals/upload-renewal-modal";
import { usePerpanjanganAtribut } from "../perpanjangan-atribut/use-perpanjangan-atribut";

type ProfileTab = "attributes" | "mentor";

const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
    { id: "attributes", label: "Atribut" },
    { id: "mentor", label: "Status Mentor" },
];

export function ProfilContent() {
    const [selectedTab, setSelectedTab] =
        React.useState<ProfileTab>("attributes");
    const { mentorState } = useTeamState();
    const {
        formData,
        errors,
        attributes,
        isEditing,
        handleFieldChange,
        handleSubmit,
        handleEdit,
        handleCancel,
    } = useProfil();
    const {
        items,
        selectedItem,
        handleOpenUploadModal,
        handleCloseUploadModal,
        handleSubmitProof,
        simulateKomunikasiStatus,
    } = usePerpanjanganAtribut();

    const komunikasiStatus = items.find((item) => item.id === "komunikasi")?.status;

    return (
        <div className="w-full">
            <ProfilHeader />

            <ProfilFormCard
                formData={formData}
                errors={errors}
                isEditing={isEditing}
                onChange={handleFieldChange}
                onSubmit={handleSubmit}
                onEdit={handleEdit}
                onCancel={handleCancel}
            />

            <section className="mt-6 w-full" aria-label="Atribut dan status mentor">
                <Tabs
                    selectedKey={selectedTab}
                    onSelectionChange={(key) => {
                        if (key === "attributes" || key === "mentor") {
                            setSelectedTab(key);
                        }
                    }}
                    aria-label="Bagian profil"
                >
                    <div className="overflow-hidden rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] shadow-[3px_3px_0_0_#0A0A0A]">
                        <Tabs.ListContainer className="border-b-2 rounded-xl border-[#0A0A0A] bg-[#FDFCFA] p-1.5">
                            <Tabs.List className="flex w-full items-center gap-1 rounded-lg bg-[#EFEFEB] p-1">
                                {PROFILE_TABS.map((tab) => {
                                    const isSelected = selectedTab === tab.id;

                                    return (
                                        <Tabs.Tab
                                            key={tab.id}
                                            id={tab.id}
                                            className={cn(
                                                "flex-1 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-center font-mono text-xs font-medium transition-colors outline-none",
                                                isSelected
                                                    ? "bg-[#0A0A0A] text-[#FDFCFA]"
                                                    : "text-[#404040] hover:bg-[#EFEFEB]"
                                            )}
                                        >
                                            {tab.label}
                                        </Tabs.Tab>
                                    );
                                })}
                            </Tabs.List>
                        </Tabs.ListContainer>

                        <Tabs.Panel id="attributes" className="p-3 outline-none sm:p-5">
                            <OwnedAttributesTable
                                data={attributes}
                                renewalItems={items}
                                onUploadClick={handleOpenUploadModal}
                            />

                            {/* <div className="mt-6 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-[#0A0A0A]/40 bg-[#FDFCFA] px-3.5 py-2.5">
                                <span className="font-mono text-[11px] font-semibold text-[#525252]">
                                    Simulasi status Komunikasi:
                                </span>
                                {(
                                    [
                                        { key: "expiring_soon", label: "Hampir habis" },
                                        { key: "pending_review", label: "Menunggu tinjauan" },
                                        { key: "active", label: "Aktif" },
                                        { key: "rejected", label: "Ditolak" },
                                    ] as const
                                ).map((option) => (
                                    <button
                                        key={option.key}
                                        type="button"
                                        onClick={() =>
                                            simulateKomunikasiStatus(option.key)
                                        }
                                        className={cn(
                                            "cursor-pointer rounded border px-2 py-0.5 font-mono text-[11px] transition-colors",
                                            komunikasiStatus === option.key
                                                ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                                                : "border-[#0A0A0A]/30 bg-white text-[#0A0A0A] hover:bg-[#EFEFEB]"
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div> */}

                            <UploadRenewalModal
                                item={selectedItem}
                                onClose={handleCloseUploadModal}
                                onSubmit={handleSubmitProof}
                            />
                        </Tabs.Panel>

                        <Tabs.Panel id="mentor" className="p-3 outline-none sm:p-5">
                            <div>
                                {/* {mentorState.status === "active" && ( */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div>
                                            <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                                Status: Mentor Aktif
                                            </h2>
                                            <p className="mt-2 font-sans text-xs text-[#404040]">
                                                Atribut: {mentorState.attributeTitle}
                                            </p>
                                            <p className="mt-1 font-sans text-xs text-[#404040]">
                                                Masa berlaku: {mentorState.validUntil}
                                            </p>
                                        </div>
                                        <Chip variant="green" className="w-fit shrink-0">
                                            Aktif
                                        </Chip>
                                    </div>
                                {/* )} */}

                                {/* {mentorState.status === "pending" && (
                                    <div>
                                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                            Undangan mentor menunggu respons
                                        </h2>
                                        <p className="mt-2 font-sans text-xs text-[#404040]">
                                            Undangan menjadi mentor {mentorState.attributeTitle} masih menunggu respons.
                                        </p>
                                        <p className="mt-1 font-sans text-xs text-[#6B6B6B]">
                                            Buka halaman Notifikasi untuk merespons undangan.
                                        </p>
                                    </div>
                                )}

                                {mentorState.status === "empty" && (
                                    <div>
                                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                            Belum menjadi mentor
                                        </h2>
                                        <p className="mt-2 font-sans text-xs text-[#6B6B6B]">
                                            Saat ini Anda belum menjadi mentor.
                                        </p>
                                    </div>
                                )} */}
                            </div>
                        </Tabs.Panel>
                    </div>
                </Tabs>
            </section>
        </div>
    );
}
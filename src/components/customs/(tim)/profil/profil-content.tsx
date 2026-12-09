"use client";

import * as React from "react";
import { Tabs } from "@heroui/react";
import { cn } from "@/lib/utils";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { ProfilFormCard } from "./cards/profil-form-card";
import { OwnedAttributesTable } from "./tables/owned-attributes-table";
import { useProfil } from "./use-profil";
import { ProfilHeader } from "./widgets/profil-header";
import { useTeamState } from "@/components/layout/team/team-state-context";
import { Chip } from "@/components/ui/Chip";
import { UploadRenewalModal } from "../perpanjangan-atribut/modals/upload-renewal-modal";
import { usePerpanjanganAtribut } from "../perpanjangan-atribut/use-perpanjangan-atribut";

type ProfileTab = "attributes" | "mentor";

interface MentorStatusRow {
    id: string;
    attribute: string;
    status: "pending" | "active";
    validUntil: string;
}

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
    } = usePerpanjanganAtribut();
    const mentorRows: MentorStatusRow[] =
        mentorState.status === "empty"
            ? []
            : [
                {
                    id: "mentor-status",
                    attribute: mentorState.attributeTitle,
                    status: mentorState.status,
                    validUntil:
                        mentorState.status === "active"
                            ? mentorState.validUntil
                            : "Buka Notifikasi untuk merespons undangan.",
                },
            ];

    const mentorColumns: DataTableColumn<MentorStatusRow>[] = [
        {
            key: "attribute",
            label: "Atribut",
            width: "min-w-[180px]",
        },
        {
            key: "status",
            label: "Status",
            width: "min-w-[170px]",
            render: (row) => (
                <Chip variant={row.status === "active" ? "green" : "amber"}>
                    {row.status === "active" ? "Aktif" : "Menunggu respons"}
                </Chip>
            ),
        },
        {
            key: "validUntil",
            label: "Masa Berlaku / Keterangan",
            width: "min-w-[280px]",
            render: (row) =>
                row.status === "active"
                    ? row.validUntil
                    : "Menunggu respons melalui halaman Notifikasi.",
        },
    ];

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



<section
    className="mt-6 w-full"
    aria-label="Atribut dan status mentor"
>
    <Tabs
        selectedKey={selectedTab}
        onSelectionChange={(key) => {
            if (key === "attributes" || key === "mentor") {
                setSelectedTab(key);
            }
        }}
        aria-label="Bagian profil"
    >
        <>
            <Tabs.ListContainer className="w-full border-b-2 border-[#0A0A0A] bg-transparent p-0">
                <Tabs.List className="!inline-flex !w-fit !min-w-0 !flex-none items-end gap-2 rounded-none bg-transparent p-0">
                    {PROFILE_TABS.map((tab) => {
                        const isSelected = selectedTab === tab.id;

                        return (
                            <Tabs.Tab
                                key={tab.id}
                                id={tab.id}
                                className={cn(
                                    "!inline-flex !w-auto !min-w-fit !flex-none shrink-0 cursor-pointer whitespace-nowrap rounded-t-md rounded-b-none border-2 border-b-0 border-[#0A0A0A] px-5 py-3 font-mono text-xs font-bold outline-none transition-colors",
                                    isSelected
                                        ? "bg-[#0A0A0A] text-[#FDFCFA]"
                                        : "bg-[#FDFCFA] text-[#0A0A0A] hover:bg-[#EFEFEB]"
                                )}
                            >
                                {tab.label}
                            </Tabs.Tab>
                        );
                    })}
                </Tabs.List>
            </Tabs.ListContainer>

            <Tabs.Panel id="attributes" className="pt-5 outline-none">
                <OwnedAttributesTable
                    data={attributes}
                    renewalItems={items}
                    onUploadClick={handleOpenUploadModal}
                />

                <UploadRenewalModal
                    item={selectedItem}
                    onClose={handleCloseUploadModal}
                    onSubmit={handleSubmitProof}
                />
            </Tabs.Panel>

            <Tabs.Panel id="mentor" className="pt-5 outline-none">
                <DataTable<MentorStatusRow>
                    ariaLabel="Tabel Status Mentor"
                    columns={mentorColumns}
                    rows={mentorRows}
                    emptyText="Anda belum memiliki status mentor aktif."
                />
            </Tabs.Panel>
        </>
    </Tabs>
</section>


        </div>
    );
}
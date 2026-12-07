"use client";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/Chip";
import type { ChipVariant } from "@/components/ui/Chip";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import type {
    AttributeRenewalItem,
    AttributeRenewalStatus,
} from "../../perpanjangan-atribut/interfaces";
import type { OwnedAttributeItem } from "../interfaces";

interface OwnedAttributesTableProps {
    data: OwnedAttributeItem[];
    renewalItems: AttributeRenewalItem[];
    onUploadClick: (item: AttributeRenewalItem) => void;
}

type AttributeTableStatus = OwnedAttributeItem["status"] | AttributeRenewalStatus;

interface AttributeTableRow {
    id: string;
    attribute: string;
    source: string;
    passedDate: string;
    approvedBy: string;
    expiresAt: string;
    status: AttributeTableStatus;
    renewalItem: AttributeRenewalItem | null;
}

function normalizeAttributeName(name: string) {
    return name.trim().toLowerCase();
}

function getStatusBadge(status: AttributeTableStatus): {
    label: string;
    variant: ChipVariant;
} {
    switch (status) {
        case "active":
        case "Aktif":
            return { label: "Aktif", variant: "green" };
        case "expiring_soon":
            return { label: "Hampir habis", variant: "amber" };
        case "pending_review":
            return { label: "Menunggu tinjauan", variant: "amber" };
        case "rejected":
            return { label: "Ditolak", variant: "red" };
        case "Kadaluarsa":
            return { label: "Kadaluarsa", variant: "red" };
    }
}

function mergeAttributes(
    ownedAttributes: OwnedAttributeItem[],
    renewalItems: AttributeRenewalItem[]
): AttributeTableRow[] {
    const ownedByName = new Map(
        ownedAttributes.map((item) => [
            normalizeAttributeName(item.attribute),
            item,
        ])
    );
    const renewalNames = new Set(
        renewalItems.map((item) => normalizeAttributeName(item.attributeTitle))
    );

    const renewalRows = renewalItems.map((renewalItem): AttributeTableRow => {
        const ownedItem = ownedByName.get(
            normalizeAttributeName(renewalItem.attributeTitle)
        );

        return {
            id: ownedItem?.id ?? `renewal-${renewalItem.id}`,
            attribute: ownedItem?.attribute ?? renewalItem.attributeTitle,
            source: ownedItem?.source ?? "-",
            passedDate: ownedItem?.passedDate ?? "-",
            approvedBy: ownedItem?.approvedBy ?? "-",
            expiresAt: renewalItem.expiresAt || ownedItem?.expiresAt || "-",
            status:
                renewalItem.status === "active"
                    ? "Aktif"
                    : renewalItem.status,
            renewalItem,
        };
    });

    const ownedOnlyRows = ownedAttributes
        .filter(
            (item) => !renewalNames.has(normalizeAttributeName(item.attribute))
        )
        .map(
            (item): AttributeTableRow => ({
                ...item,
                renewalItem: null,
            })
        );

    return [...renewalRows, ...ownedOnlyRows];
}

export function OwnedAttributesTable({
    data,
    renewalItems,
    onUploadClick,
}: OwnedAttributesTableProps) {
    const rows = mergeAttributes(data, renewalItems);
    const hasNotes = renewalItems.some((item) => Boolean(item.note));

    const columns: DataTableColumn<AttributeTableRow>[] = [
        {
            key: "attribute",
            label: "Atribut",
        },
        { key: "source", label: "Asal" },
        { key: "passedDate", label: "Tanggal lulus" },
        { key: "approvedBy", label: "Mentor yang menyetujui" },
        { key: "expiresAt", label: "Berakhir" },
        {
            key: "status",
            label: "Status",
            render: (row) => {
                const badge = getStatusBadge(row.status);
                return <Chip variant={badge.variant}>{badge.label}</Chip>;
            },
        },
        ...(hasNotes
            ? [
                  {
                      key: "note",
                      label: "Catatan",
                      render: (row: AttributeTableRow) => (
                          <span className="font-sans text-xs leading-relaxed text-[#404040]">
                              {row.renewalItem?.note ?? "-"}
                          </span>
                      ),
                  },
              ]
            : []),
        {
            key: "aksi",
            label: "Aksi",
            render: (row) => {
                const renewalItem = row.renewalItem;
                const canUpload =
                    renewalItem?.status === "expiring_soon" ||
                    renewalItem?.status === "rejected";

                return (
                    <Button
                        variant={canUpload ? "coral" : "white"}
                        size="sm"
                        disabled={!canUpload}
                        onPress={() => {
                            if (canUpload && renewalItem) {
                                onUploadClick(renewalItem);
                            }
                        }}
                        className={
                            canUpload
                                ? ""
                                : "pointer-events-none opacity-55 select-none"
                        }
                    >
                        Unggah bukti
                    </Button>
                );
            },
        },
    ];

    return (
        <section>
            <h2 className="mb-3 font-mono text-sm font-bold text-[#0A0A0A]">
                Atribut
            </h2>
            <DataTable<AttributeTableRow>
                ariaLabel="Tabel Atribut"
                columns={columns}
                rows={rows}
                pageSize={5}
            />
        </section>
    );
}
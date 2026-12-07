"use client";

import { Table } from "@heroui/react";
import { useState, type Key, type ReactNode } from "react";

export interface DataTableColumn<T> {
    key: Extract<keyof T, string> | (string & {});
    label: string;
    width?: string;
    align?: "left" | "center" | "right";
    render?: (row: T) => ReactNode;
}

export interface DataTableProps<T extends { id: Key }> {
    columns: DataTableColumn<T>[];
    rows: T[];
    ariaLabel: string;
    emptyText?: string;
    className?: string;
    pageSize?: number;
}

const alignClass = { left: "text-left", center: "text-center", right: "text-right" } as const;

export function DataTable<T extends { id: Key }>({
    columns,
    rows,
    ariaLabel,
    emptyText = "Tidak ada data",
    className,
    pageSize,
}: DataTableProps<T>) {
    const [page, setPage] = useState(1);
    const safePageSize =
        typeof pageSize === "number" &&
        Number.isInteger(pageSize) &&
        pageSize > 0
            ? pageSize
            : undefined;

    const totalPages = safePageSize
        ? Math.max(1, Math.ceil(rows.length / safePageSize))
        : 1;

    const currentPage = Math.min(page, totalPages);

    const paginatedRows = safePageSize
        ? rows.slice(
            (currentPage - 1) * safePageSize,
            currentPage * safePageSize
        )
        : rows;
    return (
        <div
            className={[
                "overflow-hidden rounded-lg border-2 border-[#0A0A0A] bg-[#FDFCFA] shadow-[3px_3px_0_0_#0A0A0A]",
                "[&_th]:rounded-none! [&_td]:rounded-none! [&_tr]:rounded-none!",
                "[&_th]:before:hidden! [&_th]:after:hidden! [&_td]:before:hidden! [&_td]:after:hidden!",
                "[&_tr]:before:hidden! [&_tr]:after:hidden!",
                className ?? "",
            ].join(" ")}
        >
            <Table className="rounded-none! bg-transparent! p-0! shadow-none!">
                <Table.ScrollContainer className="rounded-none! bg-transparent!">
                    <Table.Content aria-label={ariaLabel} className="rounded-none! bg-transparent!">
                        <Table.Header className="bg-[#0A0A0A]! rounded-none!">
                            {columns.map((c, i) => (
                                <Table.Column
                                    key={c.key}
                                    id={c.key}
                                    isRowHeader={i === 0}
                                    className={[
                                        "bg-[#0A0A0A]! px-4 py-3 font-mono text-xs font-bold text-white!",
                                        alignClass[c.align ?? "left"],
                                        c.width ?? "",
                                    ].join(" ")}
                                >
                                    {c.label}
                                </Table.Column>
                            ))}
                        </Table.Header>
                        <Table.Body renderEmptyState={() => <p className="p-4 text-sm text-[#6B6B6B]">{emptyText}</p>}>
                            {paginatedRows.map((row) => (
                                <Table.Row
                                    key={row.id}
                                    // id={row.id}
                                    className="border-t-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] font-mono text-[#0A0A0A] transition-colors first:border-t-0 hover:bg-[#FFDDD3]"
                                >
                                    {columns.map((c) => (
                                        <Table.Cell key={c.key} className={`px-4 py-3 text-sm ${alignClass[c.align ?? "left"]}`}>
                                            {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? "")}
                                        </Table.Cell>
                                    ))}
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table.Content>
                </Table.ScrollContainer>
            </Table>
            {safePageSize && rows.length > safePageSize && (
                <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => setPage(currentPage - 1)}
                        className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                            currentPage === 1
                                ? "bg-[#d4d4d8] text-zinc-600 cursor-not-allowed opacity-80"
                                : "bg-white text-black hover:bg-zinc-100 cursor-pointer"
                        }`}
                    >
                        Sebelumnya
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (pageNum) => (
                            <button
                                key={pageNum}
                                type="button"
                                onClick={() => setPage(pageNum)}
                                aria-current={currentPage === pageNum ? "page" : undefined}
                                className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all cursor-pointer ${
                                    currentPage === pageNum
                                        ? "bg-[#ff4a1c] text-white shadow-[2px_2px_0_0_#111111]"
                                        : "bg-white text-black hover:bg-zinc-100"
                                }`}
                            >
                                {pageNum}
                            </button>
                        )
                    )}

                    <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(currentPage + 1)}
                        className={`rounded-lg border-2 border-black px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                            currentPage === totalPages
                                ? "bg-[#d4d4d8] text-zinc-600 cursor-not-allowed opacity-80"
                                : "bg-white text-black hover:bg-zinc-100 cursor-pointer"
                        }`}
                    >
                        Berikutnya
                    </button>
                </div>
            )}
        </div>
    );
}

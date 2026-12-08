"use client";

import { Table } from "@heroui/react";
import { useEffect, useState, type Key, type ReactNode } from "react";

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

const alignClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
} as const;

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

    useEffect(() => {
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [page, totalPages]);

    const currentPage = Math.min(page, totalPages);

    const startIndex = safePageSize ? (currentPage - 1) * safePageSize : 0;
    const paginatedRows = safePageSize
        ? rows.slice(startIndex, startIndex + safePageSize)
        : rows;

    const keyedRows = paginatedRows.map((row, index) => ({
        id: `${String(row.id)}-${startIndex + index}`,
        raw: row,
    }));

    return (
        <div className={["w-full", className ?? ""].join(" ")}>
            <div
                className={[
                    "overflow-hidden rounded-lg border-2 border-[#0A0A0A] bg-[#FDFCFA] shadow-[3px_3px_0_0_#0A0A0A]",
                    "[&_th]:rounded-none! [&_td]:rounded-none! [&_tr]:rounded-none!",
                    "[&_th]:before:hidden! [&_th]:after:hidden! [&_td]:before:hidden! [&_td]:after:hidden!",
                    "[&_tr]:before:hidden! [&_tr]:after:hidden!",
                ].join(" ")}
            >
                <Table className="rounded-none! bg-transparent! p-0! shadow-none!">
                    <Table.ScrollContainer className="rounded-none! bg-transparent!">
                        <Table.Content
                            aria-label={ariaLabel}
                            className="rounded-none! bg-transparent!"
                        >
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
                            <Table.Body
                                items={keyedRows}
                                renderEmptyState={() => (
                                    <p className="p-4 text-sm text-[#6B6B6B]">
                                        {emptyText}
                                    </p>
                                )}
                            >
                                {(item) => {
                                    const row = item.raw;
                                    return (
                                        <Table.Row
                                            key={item.id}
                                            className="border-t-[1.5px] border-[#0A0A0A] bg-[#FDFCFA] font-mono text-[#0A0A0A] transition-colors first:border-t-0 hover:bg-[#FFDDD3]"
                                        >
                                            {columns.map((c) => (
                                                <Table.Cell
                                                    key={c.key}
                                                    className={`px-4 py-3 text-sm ${alignClass[c.align ?? "left"]}`}
                                                >
                                                    {c.render
                                                        ? c.render(row)
                                                        : String(
                                                            (row as Record<string, unknown>)[
                                                            c.key
                                                            ] ?? ""
                                                        )}
                                                </Table.Cell>
                                            ))}
                                        </Table.Row>
                                    );
                                }}
                            </Table.Body>
                        </Table.Content>
                    </Table.ScrollContainer>
                </Table>
            </div>

            {safePageSize && rows.length > safePageSize && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-[#404040]">
                        Menampilkan {startIndex + 1}–
                        {Math.min(startIndex + safePageSize, rows.length)} dari{" "}
                        {rows.length} data
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className={`rounded-lg border-2 border-[#0A0A0A] px-3 py-1.5 font-mono text-xs font-bold transition-all ${currentPage === 1
                                ? "cursor-not-allowed bg-[#d4d4d8] text-zinc-600 opacity-70"
                                : "cursor-pointer bg-white text-[#0A0A0A] shadow-[2px_2px_0_0_#0A0A0A] hover:bg-zinc-100 active:translate-x-px active:translate-y-px active:shadow-none"
                                }`}
                        >
                            Sebelumnya
                        </button>

                        {Array.from(
                            { length: totalPages },
                            (_, i) => i + 1
                        ).map((pageNum) => (
                            <button
                                key={pageNum}
                                type="button"
                                onClick={() => setPage(pageNum)}
                                aria-current={
                                    currentPage === pageNum ? "page" : undefined
                                }
                                className={`cursor-pointer rounded-lg border-2 border-[#0A0A0A] px-3 py-1.5 font-mono text-xs font-bold transition-all ${currentPage === pageNum
                                    ? "bg-[#ff4a1c] text-white shadow-[2px_2px_0_0_#0A0A0A]"
                                    : "bg-white text-[#0A0A0A] shadow-[2px_2px_0_0_#0A0A0A] hover:bg-zinc-100 active:translate-x-px active:translate-y-px active:shadow-none"
                                    }`}
                            >
                                {pageNum}
                            </button>
                        ))}

                        <button
                            type="button"
                            disabled={currentPage === totalPages}
                            onClick={() =>
                                setPage((p) => Math.min(totalPages, p + 1))
                            }
                            className={`rounded-lg border-2 border-[#0A0A0A] px-3 py-1.5 font-mono text-xs font-bold transition-all ${currentPage === totalPages
                                ? "cursor-not-allowed bg-[#d4d4d8] text-zinc-600 opacity-70"
                                : "cursor-pointer bg-white text-[#0A0A0A] shadow-[2px_2px_0_0_#0A0A0A] hover:bg-zinc-100 active:translate-x-px active:translate-y-px active:shadow-none"
                                }`}
                        >
                            Berikutnya
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
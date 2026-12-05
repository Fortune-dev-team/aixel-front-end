"use client";

import React, { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
    { label: "Level Mandiri", href: "/admin/rubrik/level-mandiri" },
    { label: "Rubrik Wawancara", href: "/admin/rubrik/rubrik-wawancara" },
];

export default function RubrikLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    return (
        <div className="flex flex-col gap-6 max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="font-mono text-2xl md:text-3xl font-black text-black tracking-tight">
                    Kelola Rubrik
                </h1>
                <p className="mt-1 text-sm text-zinc-600 max-w-3xl leading-relaxed">
                    Rubrik Level Mandiri: AI membuat draft, admin mengedit lalu menyetujui. Hanya rubrik yang disetujui boleh di pakai AI. Rubrik wawancara disusun admin.
                </p>
            </div>

            {/* Route-based tabs */}
            <nav aria-label="Tab Rubrik" className="flex items-end gap-3 border-b border-black">
                {TABS.map((tab) => {
                    const active = pathname.startsWith(tab.href);
                    return (
                        <Link
                            key={tab.href}
                            href={tab.href}
                            aria-current={active ? "page" : undefined}
                            className={`rounded-t-lg border-2 border-b-0 border-black px-3 py-3 font-mono text-sm font-bold transition-colors ${
                                active ? "bg-[#0d0d0d] text-white" : "bg-white text-black hover:bg-[#f0ede6]"
                            }`}
                        >
                            {tab.label}
                        </Link>
                    );
                })}
            </nav>

            {children}
        </div>
    );
}

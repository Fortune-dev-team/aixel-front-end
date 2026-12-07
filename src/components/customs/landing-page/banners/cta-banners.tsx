"use client";

import { Button } from '@/components/ui/button';
import { useRouter } from "next/navigation";
import React from 'react'

export default function CtaBanner() {
    const router = useRouter();
    return (
        <div className="w-full bg-black/95 rounded-xl shadow-[4px_4px_0px_0px_#ff3b00] text-white p-5 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="w-full">
                <h1 className="text-xl sm:text-2xl font-bold">Mulai dari Tes Awal Anda</h1>
                <p className="mt-2 text-sm text-gray-300">Satu akun untuk anggota dan mentor.</p>
            </div>
            <Button 
            onPress={() => router.push("/sign-up")}
            className="w-full sm:w-auto shrink-0">
                Daftar sekarang
            </Button>
        </div>
    )
}
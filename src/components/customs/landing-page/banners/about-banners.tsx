import React from 'react'

export default function AboutBanner() {
    return (
        <div className="w-full bg-white/95 border border-gray-950 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-5 sm:p-8 flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold text-black">Tentang Aixel</h1>
            <p className="mt-2 font-sans text-sm sm:text-base text-black leading-relaxed">
                Aixel dibuat untuk startup yang ingin berkembang dari dalam. Mentor bukan akun terpisah: mereka adalah anggota tim yang ditetapkan admin dan sudah menyatakan bersedia.
            </p>
        </div>
    )
}
import React from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button';

export default function HeroSection() {
    return (
        <section className="py-10 px-4 sm:px-8 lg:py-16 lg:px-16">
            <div className="flex flex-col-reverse items-center gap-8 lg:flex-row lg:justify-between">
                <div className="max-w-xl mx-auto lg:mx-0 flex flex-col items-center text-center lg:items-start lg:text-left gap-4 lg:gap-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black leading-tight">
                        Belajar soft skill, diuji, lalu diakui
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600">
                        Aixel membantu anggota tim belajar mandiri, diwawancara rekan yang sudah mahir, lalu menjadi penguji bagi anggota lain.
                    </p>
                    <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-3 sm:gap-4 pt-2">
                        <Button variant="coral" className="w-full sm:w-auto">
                            Mulai tes awal
                        </Button>
                        <Button variant="white" className="w-full sm:w-auto">
                            Pelajari lebih lanjut
                        </Button>
                    </div>
                </div>
                <div className="w-full max-w-lg lg:max-w-xl">
                    <Image
                        src="/assets/images/landing-page/hero-image.png"
                        alt="Hero Image"
                        width={1000}
                        height={800}
                        className="w-full h-auto object-contain"
                        priority
                    />
                </div>
            </div>
        </section>
    )
}
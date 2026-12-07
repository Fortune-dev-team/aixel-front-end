"use client";

import * as React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

interface AnswerFeedbackModalProps {
    isOpen: boolean;
    title: string;
    description: string;
    onContinue: () => void;
    continueLabel?: string;
}

function FeedbackCat() {
    return (
        <div aria-hidden="true" className="relative mx-auto h-28 w-28 overflow-hidden">
            <Image
                src="/assets/images/landing-page/hero-image.png"
                alt=""
                width={2568}
                height={1592}
                className="absolute left-[54.5%] top-1/2 h-[120%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2"
            />
        </div>
    );
}

export function AnswerFeedbackModal({
    isOpen,
    title,
    description,
    onContinue,
    continueLabel = "Lanjut",
}: AnswerFeedbackModalProps) {
    const titleId = React.useId();
    const descriptionId = React.useId();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                className="w-full max-w-xs rounded-2xl border border-[#0A0A0A] bg-white p-6 text-center shadow-[5px_5px_0_0_#0A0A0A] motion-safe:animate-in motion-safe:zoom-in-90 motion-safe:fade-in duration-200"
            >
                <FeedbackCat />
                <h3
                    id={titleId}
                    className="mt-2 font-sans text-lg font-bold text-[#0A0A0A]"
                >
                    {title}
                </h3>
                <p
                    id={descriptionId}
                    className="mt-1 font-sans text-sm text-[#6B6B6B]"
                >
                    {description}
                </p>
                <Button
                    variant="coral"
                    size="sm"
                    onPress={onContinue}
                    className="mt-4"
                >
                    {continueLabel}
                </Button>
            </div>
        </div>
    );
}

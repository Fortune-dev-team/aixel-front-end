"use client";

import * as React from "react";
import { Modal } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progressbar";

export interface GenerateRubrikModalProps {
    atribut: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onComplete: () => void;
}

export function GenerateRubrikModal({
    atribut,
    isOpen,
    onOpenChange,
    onComplete,
}: GenerateRubrikModalProps) {
    if (!isOpen) return null;

    return (
        <GenerateRubrikModalInner
            key={atribut}
            atribut={atribut}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onComplete={onComplete}
        />
    );
}

function GenerateRubrikModalInner({
    atribut,
    isOpen,
    onOpenChange,
    onComplete,
}: GenerateRubrikModalProps) {
    const [progress, setProgress] = React.useState(15);
    const completedRef = React.useRef(false);

    React.useEffect(() => {
        const timer = window.setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    window.clearInterval(timer);
                    return 100;
                }
                return Math.min(100, prev + 25);
            });
        }, 300);
        return () => window.clearInterval(timer);
    }, []);

    React.useEffect(() => {
        if (progress >= 100 && !completedRef.current) {
            completedRef.current = true;
            const timeout = window.setTimeout(() => {
                onComplete();
                onOpenChange(false);
            }, 250);
            return () => window.clearTimeout(timeout);
        }
    }, [progress, onComplete, onOpenChange]);

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
            <Modal.Backdrop className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/40 p-4">
                <Modal.Container
                    placement="center"
                    className="flex w-full max-w-md items-center justify-center"
                >
                    <Modal.Dialog className="w-full rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 text-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] outline-none">
                        <Modal.Header className="flex flex-col gap-1 p-0">
                            <Modal.Heading className="font-mono text-base font-extrabold text-[#0A0A0A]">
                                Sedang membuat draf rubrik
                            </Modal.Heading>
                            <p className="font-sans text-xs text-[#525252]">
                                Menyiapkan draf rubrik AI untuk {atribut}...
                            </p>
                        </Modal.Header>

                        <Modal.Body className="mt-4 flex flex-col gap-1.5 p-0">
                            <ProgressBar
                                value={progress}
                                label="Progress pembuatan draf rubrik"
                                size="md"
                            />
                            <span className="font-sans text-xs font-medium text-[#525252]">
                                {progress}%
                            </span>
                        </Modal.Body>

                        <Modal.Footer className="mt-4 flex flex-row items-center justify-start p-0">
                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => onOpenChange(false)}
                            >
                                Batalkan
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}

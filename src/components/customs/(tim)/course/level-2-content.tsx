"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Textarea } from "@/components/ui/textarea";
import { Chip } from "@/components/ui/Chip";
import {
    LEVEL2_CASE_BY_GOAL,
    LEVEL2_FAILED_RUBRIC,
    LEVEL2_PASSED_RUBRIC,
} from "./constants";
import type { CaseRubricRow } from "./interfaces";
import { useCourseProgress } from "./use-course-progress";
import { AnswerFeedbackModal } from "./widgets/answer-feedback-modal";
import { CourseHeader } from "./widgets/course-header";

type Level2Step = "materi" | "latihan" | "hasil";

const RUBRIC_COLUMNS: DataTableColumn<CaseRubricRow>[] = [
    { key: "kriteria", label: "Kriteria", width: "w-[26%]" },
    { key: "skor", label: "Skor", width: "w-[12%]" },
    { key: "tingkat", label: "Tingkat", width: "w-[18%]" },
    { key: "deskripsi", label: "Deskripsi" },
];

export function Level2Content() {
    const router = useRouter();
    const { selectedGoal, progress, updateLevelStatus } = useCourseProgress();

    const [step, setStep] = React.useState<Level2Step>("materi");
    const [caseIndex, setCaseIndex] = React.useState(0);
    const [answers, setAnswers] = React.useState<Record<number, string>>({});
    const [answerText, setAnswerText] = React.useState("");
    const [feedback, setFeedback] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isPassed, setIsPassed] = React.useState(false);

    const activeCase =
        LEVEL2_CASE_BY_GOAL[selectedGoal.id] ??
        LEVEL2_CASE_BY_GOAL["problem-solving"];
    const caseQuestions = activeCase.questions;
    const activeQuestion = caseQuestions[caseIndex];
    const isLastQuestion = caseIndex === caseQuestions.length - 1;

    const handleStartCase = () => {
        if (progress.level2 === "active") {
            updateLevelStatus(selectedGoal.id, 2, "in_progress");
        }
        setCaseIndex(0);
        setAnswers({});
        setAnswerText("");
        setStep("latihan");
    };

    const handleFinishCases = () => {
        // Dummy result for the frontend preview; answers are not evaluated yet.
        const passed = true;

        setIsPassed(passed);

        if (passed) {
            updateLevelStatus(selectedGoal.id, 2, "passed");
        }

        setStep("hasil");
    };

    const handleSubmitCase = () => {
        const trimmed = answerText.trim();

        if (!trimmed || isSubmitting) return;

        setAnswers((prev) => ({
            ...prev,
            [caseIndex]: trimmed,
        }));

        setIsSubmitting(true);
        setFeedback(true);
    };

    const handleContinueCase = () => {
        if (!feedback) return;

        setFeedback(false);
        setIsSubmitting(false);
        setAnswerText("");

        if (isLastQuestion) {
            handleFinishCases();
        } else {
            setCaseIndex((prev) => prev + 1);
        }
    };

    const handleRetryNewCase = () => {
        setCaseIndex(0);
        setAnswers({});
        setAnswerText("");
        setIsSubmitting(false);
        setIsPassed(false);
        setStep("latihan");
    };

    const headerTitle =
        step === "materi"
            ? `Level 2: Konseptual · ${selectedGoal.title} · Materi`
            : `Level 2: Studi kasus · ${selectedGoal.title} · Latihan`;

    const headerSubtitle =
        step === "materi"
            ? "Ringkasan materi dan buka sumber aslinya. Setelah itu lanjut ke latihan."
            : step === "latihan"
                ? "Kirim jawaban untuk setiap studi kasus."
                : "Semua jawaban telah dikirim. Berikut ringkasan hasil Anda.";

    const caseContext = (
        <div className="rounded-lg border-2 border-[#0A0A0A] bg-[#FFF7F3] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-mono text-xs font-bold text-[#0A0A0A] sm:text-sm">
                    {activeCase.title}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] font-medium text-[#6B6B6B]">
                    {activeCase.scope}
                </span>
            </div>
            <p className="mt-2 font-sans text-xs leading-relaxed text-[#262626] sm:text-sm">
                {activeCase.scenario}
            </p>
        </div>
    );

    return (
        <div className="w-full">
            <CourseHeader
                title={headerTitle}
                subtitle={headerSubtitle}
                backHref="/team/course"
            />

            <AnswerFeedbackModal
                isOpen={feedback}
                title="Jawaban terkirim!"
                description={
                    isLastQuestion
                        ? "Semua pertanyaan selesai. Lanjut untuk melihat hasil penilaian."
                        : "Jawaban berhasil dicatat. Lanjut ke pertanyaan berikutnya!"
                }
                onContinue={handleContinueCase}
            />

            {/* Step 1: Materi */}
            {step === "materi" && (
                <div className="space-y-4">
                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                            Ringkasan materi
                        </h2>
                        <p className="mt-1 font-sans text-xs text-[#6B6B6B]">
                            Baca ringkasan materi dan buka sumber aslinya. Setelah itu lanjut ke latihan.
                        </p>

                        <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border-2 border-[#0A0A0A] bg-[#FDFCFA] px-4 py-3 sm:flex-row sm:items-center">
                            <span className="font-mono text-xs font-medium text-[#0A0A0A]">
                                Dasar Presentasi Efektif · Video
                            </span>
                            <Button
                                variant="black"
                                size="sm"
                                onPress={() =>
                                    window.open("https://www.youtube.com", "_blank", "noopener,noreferrer")
                                }
                            >
                                Buka sumber
                            </Button>
                        </div>
                    </div>

                    <div>
                        <Button variant="coral" size="sm" onPress={handleStartCase}>
                            Mulai latihan
                        </Button>
                    </div>
                </div>
            )}

            {/* Step 2: Latihan Kasus */}
            {step === "latihan" && (
                <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                    <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                        Studi kasus
                    </h2>

                    <div className="mt-4">{caseContext}</div>

                    <div className="mt-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold">
                                Pertanyaan {caseIndex + 1} dari {caseQuestions.length}
                            </span>
                            <span className="font-mono text-xs text-[#6B6B6B]">
                                {Math.round(
                                    ((caseIndex + (feedback ? 1 : 0)) /
                                        caseQuestions.length) *
                                        100
                                )}%
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#E5E5E5]">
                            <div
                                className="h-full rounded-full bg-[#FF5722] transition-all duration-300"
                                style={{
                                    width: `${((caseIndex + (feedback ? 1 : 0)) / caseQuestions.length) * 100}%`,
                                }}
                            />
                        </div>

                        <p className="font-sans text-xs leading-relaxed text-[#262626] sm:text-sm">
                            {activeQuestion}
                        </p>

                        <Textarea
                            rows={6}
                            size="md"
                            resize="vertical"
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            placeholder="Tulis jawaban Anda..."
                            className="bg-white"
                        />

                        <div className="flex flex-wrap items-center justify-end gap-2">
                            <Button
                                variant="coral"
                                size="sm"
                                onPress={handleSubmitCase}
                                disabled={!answerText.trim() || isSubmitting}
                            >
                                Kirim Jawaban
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Step 3: Hasil Penilaian */}
            {step === "hasil" && (
                <div className="space-y-4">
                    {caseContext}
                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                            Jawaban pertanyaan studi kasus
                        </h2>
                        <div className="mt-3 space-y-4">
                            {caseQuestions.map((question, index) => (
                                <div
                                    key={index}
                                    className="border-t border-[#E5E5E5] pt-3 first:border-t-0 first:pt-0"
                                >
                                    <p className="font-sans text-xs font-medium leading-relaxed text-[#262626] sm:text-sm">
                                        Pertanyaan {index + 1}: {question}
                                    </p>
                                    <p className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#6B6B6B] sm:text-sm">
                                        {answers[index]}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                Hasil penilaian
                            </h2>

                            <Chip
                                variant={isPassed ? "green" : "red"}
                                className="shrink-0"
                            >
                                {isPassed ? "Lulus" : "Belum lulus"}
                            </Chip>
                        </div>

                        <DataTable
                            ariaLabel="Tabel rubrik penilaian"
                            columns={RUBRIC_COLUMNS}
                            rows={isPassed ? LEVEL2_PASSED_RUBRIC : LEVEL2_FAILED_RUBRIC}
                            pageSize={5}
                        />

                        <p className="mt-3 font-sans text-xs text-[#6B6B6B]">
                            {isPassed
                                ? "Minimum tiap kriteria: 3. Level 3 terbuka."
                                : "Minimum tiap kriteria: 3. Perbaiki kriteria bernilai rendah, lalu coba lagi dengan kasus baru."}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                            {isPassed ? (
                                <Button
                                    variant="coral"
                                    size="sm"
                                    onPress={() => router.push("/team/course/level-3")}
                                >
                                    Lanjut ke Level 3
                                </Button>
                            ) : (
                                <Button
                                    variant="coral"
                                    size="sm"
                                    onPress={handleRetryNewCase}
                                >
                                    Coba lagi dengan kasus baru
                                </Button>
                            )}

                            <Button
                                variant="white"
                                size="sm"
                                onPress={() => router.push("/team/course")}
                            >
                                Kembali ke course
                            </Button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

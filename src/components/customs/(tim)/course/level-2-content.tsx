"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Textarea } from "@/components/ui/textarea";
import { Chip } from "@/components/ui/Chip";
import { toast } from "@heroui/react";
import { api } from "@/lib/api-endpoints";
import { asArray, asRecord, text } from "@/lib/role-data";
import type { CaseRubricRow } from "./interfaces";
import { useCourseProgress } from "./use-course-progress";
import { ConfirmModal } from "./widgets/confirm-modal";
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
    const { hasGoal, selectedGoal, updateLevelStatus } = useCourseProgress();

    const [step, setStep] = React.useState<Level2Step>("materi");
    const [answerText, setAnswerText] = React.useState("");
    const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isPassed, setIsPassed] = React.useState(false);
    const [rubricRows, setRubricRows] = React.useState<CaseRubricRow[]>([]);
    const [resultFeedback, setResultFeedback] = React.useState("");
    const [levelId, setLevelId] = React.useState<string | null>(null);
    const [attemptId, setAttemptId] = React.useState<string | null>(null);
    const [questionId, setQuestionId] = React.useState<string | null>(null);
    const [remotePrompt, setRemotePrompt] = React.useState<string | null>(null);
    const [materialId, setMaterialId] = React.useState<string | null>(null);
    const [materialTitle, setMaterialTitle] = React.useState("");
    const [materialSummary, setMaterialSummary] = React.useState("");

    React.useEffect(() => {
        if (!selectedGoal.id) return;
        const controller = new AbortController();
        const load = async () => {
            try {
                const response = await api.goals.getById({
                    pathParams: { id: selectedGoal.id },
                    signal: controller.signal,
                });
                const goal = asRecord(response);
                const level = asArray<Record<string, unknown>>(goal.levels).find(
                    (item) => Number(asRecord(item.level).level_number) === 2,
                );
                const resolvedLevelId = text(asRecord(level?.level).id, text(level?.id, ""));
                if (!resolvedLevelId) throw new Error("Level 2 belum tersedia untuk goal ini.");
                setLevelId(resolvedLevelId || null);
                const materials = asArray<Record<string, unknown>>(
                    await api.courseMaterials.findAll({
                        pathParams: { goalId: selectedGoal.id, levelId: resolvedLevelId },
                        signal: controller.signal,
                    }),
                );
                const material = materials[0];
                setMaterialId(text(material?.id, "") || null);
                setMaterialTitle(text(material?.title, ""));
                setMaterialSummary(text(material?.summaryMd, ""));
            } catch (error) {
                if (!controller.signal.aborted) {
                    toast.danger(
                        error instanceof Error ? error.message : "Gagal memuat materi Level 2.",
                        { timeout: 5000 },
                    );
                }
            }
        };
        void Promise.resolve().then(load);
        return () => controller.abort();
    }, [selectedGoal.id]);

    const currentCasePrompt = remotePrompt ?? "";

    const handleStartCase = async () => {
        if (!levelId) {
            toast.danger("Level 2 belum tersedia untuk goal ini.", { timeout: 5000 });
            return;
        }
        try {
            if (materialId) {
                await api.courseMaterials.saveProgress({
                    pathParams: { goalId: selectedGoal.id, levelId, materialId },
                });
            }
            const attempt = await api.aiAssessment.createAttempt<{
                id: string;
                questions?: Array<Record<string, unknown>>;
            }>({ pathParams: { goalId: selectedGoal.id, levelId } });
            const question = attempt.questions?.[0];
            const resolvedQuestionId = text(question?.question_id, text(question?.id, ""));
            const prompt = text(question?.stem, "");
            if (!attempt.id || !resolvedQuestionId || !prompt) {
                throw new Error("Server tidak mengembalikan studi kasus yang valid.");
            }
            setAttemptId(attempt.id);
            setQuestionId(resolvedQuestionId);
            setRemotePrompt(prompt);
            setAnswerText("");
            setRubricRows([]);
            setResultFeedback("");
            setStep("latihan");
        } catch (error) {
            toast.danger(
                error instanceof Error ? error.message : "Gagal memulai studi kasus.",
                { timeout: 5000 },
            );
        }
    };

    const handleConfirmSubmit = async () => {
        setIsConfirmOpen(false);
        const trimmed = answerText.trim();
        if (!attemptId || !questionId || !trimmed) {
            toast.danger("Lengkapi jawaban sebelum mengirim.", { timeout: 5000 });
            return;
        }
        try {
            setIsSubmitting(true);
            await api.aiAssessment.saveAnswer({
                pathParams: { attemptId, questionId },
                body: { answerText: trimmed },
            });
            await api.aiAssessment.submitAttempt({ pathParams: { attemptId } });

            let result: {
                status?: string;
                passed?: boolean | null;
                feedback_summary?: string | null;
                answers?: Array<Record<string, unknown>>;
            } | null = null;
            for (let attempt = 0; attempt < 20; attempt += 1) {
                result = await api.aiAssessment.getAttemptResult<{
                    status?: string;
                    passed?: boolean | null;
                    feedback_summary?: string | null;
                    answers?: Array<Record<string, unknown>>;
                }>({
                    pathParams: { attemptId },
                });
                if (result.status === "GRADED") break;
                if (result.status === "GRADING_FAILED" || result.status === "FAILED") {
                    throw new Error("Penilaian AI gagal diproses.");
                }
                await new Promise((resolve) => window.setTimeout(resolve, 1000));
            }
            if (result?.status !== "GRADED" || typeof result.passed !== "boolean") {
                throw new Error("Penilaian masih diproses. Muat ulang halaman beberapa saat lagi.");
            }
            const scores = (result.answers ?? []).flatMap((answer) =>
                asArray<Record<string, unknown>>(answer.criterion_scores),
            );
            setRubricRows(
                scores.map((score, index) => {
                    const value = Number(score.score);
                    return {
                        id: text(score.criterionId, `criterion-${index + 1}`),
                        kriteria: `Kriteria ${index + 1}`,
                        skor: Number.isFinite(value) ? `${value}/4` : "-",
                        tingkat: value >= 4 ? "Capstone" : "Benchmark",
                        deskripsi: text(score.evidence, ""),
                    };
                }),
            );
            setResultFeedback(text(result.feedback_summary, ""));
            setIsPassed(result.passed);
            if (result.passed) updateLevelStatus(selectedGoal.id, 2, "passed");
            setStep("hasil");
        } catch (error) {
            toast.danger(
                error instanceof Error ? error.message : "Gagal mengirim jawaban.",
                { timeout: 5000 },
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRetryNewCase = async () => {
        setAnswerText("");
        setIsPassed(false);
        setStep("materi");
        await handleStartCase();
    };

    const headerTitle =
        step === "materi"
            ? `Level 2: Konseptual · ${selectedGoal.title} · Materi`
            : `Level 2: Studi kasus · ${selectedGoal.title} · Latihan`;

    const headerSubtitle =
        step === "materi"
            ? "Baca ringkasan materi yang disiapkan admin, lalu lanjut ke latihan."
            : "Evaluasi berdasarkan rubrik yang disetujui admin.";

    if (!hasGoal || !selectedGoal.id) {
        return (
            <div className="w-full">
                <CourseHeader
                    title="Level 2: Studi kasus"
                    subtitle="Pilih goal aktif untuk melanjutkan materi dan latihan."
                    backHref="/team/course"
                />
                <EmptyState message="Belum ada goal aktif untuk Level 2." />
            </div>
        );
    }

    return (
        <div className="w-full">
            <CourseHeader
                title={headerTitle}
                subtitle={headerSubtitle}
                backHref="/team/course"
            />

            {/* Step 1: Materi */}
            {step === "materi" && (
                <div className="space-y-4">
                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                            Ringkasan materi
                        </h2>
                        <p className="mt-1 font-sans text-xs text-[#6B6B6B]">
                            {materialSummary || "Materi belum tersedia untuk level ini."}
                        </p>

                        <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border-2 border-[#0A0A0A] bg-[#FDFCFA] px-4 py-3 sm:flex-row sm:items-center">
                            <span className="font-mono text-xs font-medium text-[#0A0A0A]">
                                {materialTitle || "Materi belum tersedia"}
                            </span>
                            <Button
                                variant="black"
                                size="sm"
                                disabled={!materialTitle}
                                onPress={() => undefined}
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
                    <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">Kasus</h2>
                    <p className="mt-2 font-sans text-xs leading-relaxed text-[#262626] sm:text-sm">
                        {currentCasePrompt}
                    </p>

                    <Textarea
                        rows={6}
                        size="md"
                        resize="vertical"
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="Tulis jawaban Anda..."
                        className="mt-4 bg-white"
                    />

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#6B6B6B]">
                            {answerText.trim().length} karakter
                        </span>
                        <Button
                            variant="coral"
                            size="sm"
                            disabled={isSubmitting}
                            onPress={() => setIsConfirmOpen(true)}
                        >
                            Kirim jawaban
                        </Button>
                    </div>
                </div>
            )}

            {/* Step 3: Hasil Penilaian AI */}
            {step === "hasil" && (
                <div className="space-y-4">
                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">Kasus</h2>
                        <p className="mt-2 font-sans text-xs leading-relaxed text-[#262626] sm:text-sm">
                            {currentCasePrompt}
                        </p>
                    </div>

                    <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                                Hasil penilaian AI
                            </h2>

                            <Chip
                                variant={isPassed ? "green" : "red"}
                                className="shrink-0"
                            >
                                {isPassed ? "Lulus" : "Belum lulus"}
                            </Chip>
                        </div>

                        <DataTable
                            ariaLabel="Tabel rubrik penilaian AI"
                            columns={RUBRIC_COLUMNS}
                            rows={rubricRows}
                        />

                        <p className="mt-3 font-sans text-xs text-[#6B6B6B]">
                            {resultFeedback}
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

            <ConfirmModal
                isOpen={isConfirmOpen}
                message="Apakah Anda yakin ingin mengirim jawaban?"
                onCancel={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmSubmit}
            />
        </div>
    );
}

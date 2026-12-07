"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnswerOption } from "@/components/ui/answer-option";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { RadioGroup } from "@/components/ui/radio-field";
import { StepBadge } from "@/components/ui/stepbadge";
import { toast } from "@heroui/react";
import { api } from "@/lib/api-endpoints";
import { asArray, asRecord, text } from "@/lib/role-data";
import type { QuizQuestion } from "./interfaces";
import { useCourseProgress } from "./use-course-progress";
import { ConfirmModal } from "./widgets/confirm-modal";
import { CourseHeader } from "./widgets/course-header";

type Level1Step = "materi" | "latihan" | "hasil";

export function Level1Content() {
  const router = useRouter();
  const { hasGoal, selectedGoal, updateLevelStatus } = useCourseProgress();

  const [step, setStep] = React.useState<Level1Step>("materi");
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [scoreResult, setScoreResult] = React.useState<{
    percentage: number;
    passed: boolean;
  } | null>(null);
  const [questions, setQuestions] = React.useState<QuizQuestion[]>([]);
  const [attemptId, setAttemptId] = React.useState<string | null>(null);
  const [levelId, setLevelId] = React.useState<string | null>(null);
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
          (item) => Number(asRecord(item.level).level_number) === 1,
        );
        const resolvedLevelId = text(asRecord(level?.level).id, text(level?.id, ""));
        if (!resolvedLevelId) {
          throw new Error("Level 1 belum tersedia untuk goal ini.");
        }
        setLevelId(resolvedLevelId);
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
            error instanceof Error ? error.message : "Gagal memuat materi Level 1.",
            { timeout: 5000 },
          );
        }
      }
    };
    void Promise.resolve().then(load);
    return () => controller.abort();
  }, [selectedGoal.id]);

  const handleStartQuiz = async () => {
    if (!levelId) {
      toast.danger("Level 1 belum tersedia untuk goal ini.", { timeout: 5000 });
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
      }>({
        pathParams: { goalId: selectedGoal.id, levelId },
      });
      const mapped = (attempt.questions ?? []).map((question, index) => {
        const options = asArray<Record<string, unknown>>(question.options).map((option) => ({
          id: text(option.id, ""),
          label: text(option.label, text(option.text, "")),
        }));
        return {
          id: text(question.question_id, text(question.id, "")),
          number: index + 1,
          question: text(question.stem, ""),
          options,
          correctOptionId: "",
        };
      });
      if (!attempt.id || mapped.length === 0 || mapped.some((question) => !question.id)) {
        throw new Error("Server tidak mengembalikan soal latihan yang valid.");
      }
      setAttemptId(attempt.id);
      setQuestions(mapped);
      setAnswers({});
      setStep("latihan");
    } catch (error) {
      toast.danger(
        error instanceof Error ? error.message : "Gagal memulai latihan.",
        { timeout: 5000 },
      );
    }
  };

  const handleConfirmSubmit = async () => {
    setIsConfirmOpen(false);
    if (!attemptId || questions.length === 0) {
      toast.danger("Attempt latihan tidak tersedia. Mulai ulang latihan.", { timeout: 5000 });
      return;
    }
    try {
      setIsSubmitting(true);
      await Promise.all(
        Object.entries(answers).map(([questionId, selectedOptionId]) =>
          api.aiAssessment.saveAnswer({
            pathParams: { attemptId, questionId },
            body: { selectedOptionId },
          }),
        ),
      );
      const submitted = await api.aiAssessment.submitAttempt<{
        scorePercent?: number;
        passed?: boolean | null;
      }>({ pathParams: { attemptId } });
      if (typeof submitted.passed !== "boolean" || typeof submitted.scorePercent !== "number") {
        throw new Error("Hasil penilaian belum tersedia dari server.");
      }
      const percentage = Math.round(submitted.scorePercent);
      const passed = submitted.passed;
      setScoreResult({
        percentage,
        passed,
      });
      if (passed) updateLevelStatus(selectedGoal.id, 1, "passed");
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

  const handleRetryNewQuestions = async () => {
    setScoreResult(null);
    setStep("materi");
    await handleStartQuiz();
  };

  const headerTitle =
    step === "materi"
      ? `Level 1: Konseptual · ${selectedGoal.title} · Materi`
      : `Level 1: Konseptual · ${selectedGoal.title} · Latihan`;

  const headerSubtitle =
    step === "materi"
      ? "Baca ringkasan materi yang disiapkan admin, lalu lanjut ke latihan."
      : step === "latihan"
        ? "Jawab soal dari materi yang sudah Anda baca. Tidak ada batas waktu."
        : "Ringkasan materi, latihan, dan penilaian.";

  if (!hasGoal || !selectedGoal.id) {
    return (
      <div className="w-full">
        <CourseHeader
          title="Level 1: Konseptual"
          subtitle="Pilih goal aktif untuk melanjutkan materi dan latihan."
          backHref="/team/course"
        />
        <EmptyState message="Belum ada goal aktif untuk Level 1." />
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
            <Button variant="coral" size="sm" onPress={handleStartQuiz}>
              Mulai latihan
            </Button>
          </div>
        </div>
      )}

      {step === "latihan" && (
        <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
          <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
            Latihan
          </h2>

          <div className="mt-4 space-y-6">
            {questions.map((q) => (
              <div key={q.id} className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <StepBadge step={q.number} size="sm" className="shrink-0" />
                  <p className="font-mono text-xs font-bold text-[#0A0A0A] sm:text-sm">
                    {q.question}
                  </p>
                </div>

                <RadioGroup
                  aria-label={q.question}
                  value={answers[q.id] ?? ""}
                  onValueChange={(val) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: val }))
                  }
                  className="gap-3"
                >
                  {q.options.map((opt) => (
                    <AnswerOption
                      key={opt.id}
                      value={opt.id}
                      label={opt.label}
                    />
                  ))}
                </RadioGroup>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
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

      {step === "hasil" && scoreResult && (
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

          <div className="rounded-xl border-2 border-[#0A0A0A] bg-[#FDFCFA] p-5 shadow-[3px_3px_0_0_#0A0A0A]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-mono text-sm font-bold text-[#0A0A0A]">
                  Hasil penilaian
                </h2>
                <p className="mt-1 font-sans text-xs font-medium text-[#262626]">
                  Skor penilaian: {scoreResult.percentage}%.
                </p>
                {!scoreResult.passed && (
                  <p className="mt-1 font-sans text-xs text-[#6B6B6B]">
                    Tidak ada batas pengulangan. Jawaban untuk Level 1 tidak bisa diulang lagi dengan soal yang sama.
                  </p>
                )}
              </div>

              <Chip
                variant={scoreResult.passed ? "green" : "red"}
                className="shrink-0"
              >
                {scoreResult.passed ? "Lulus" : "Belum lulus"}
              </Chip>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {scoreResult.passed ? (
                <Button
                  variant="coral"
                  size="sm"
                  onPress={() => router.push("/team/course/level-2")}
                >
                  Lanjut ke Level 2
                </Button>
              ) : (
                <Button
                  variant="coral"
                  size="sm"
                  onPress={handleRetryNewQuestions}
                >
                  Coba lagi dengan soal baru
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

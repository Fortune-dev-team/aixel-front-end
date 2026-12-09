"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Label, TextField } from "@heroui/react";
import { ChevronDown } from "lucide-react";
import {
    ASSESSMENT_QUESTIONS,
    COMPETENCY_KEYS,
    COMPETENCY_LABELS,
    ROLE_OPTIONS,
    type CompetencyKey,
    type OnboardingProfile,
} from "@/app/(auth)/onboarding/onboarding-data";

// Ubah jumlah pertanyaan yang ditampilkan di sini (default: seluruh 18 soal Pre-test SJT)
const MAX_QUESTIONS = ASSESSMENT_QUESTIONS.length;
const QUESTIONS = ASSESSMENT_QUESTIONS.slice(0, MAX_QUESTIONS);
const TOTAL_STEPS = QUESTIONS.length + 2; // Step 1 (Profil) + N Pertanyaan + Step Terakhir (Hasil)
const GOOD_SCORE_THRESHOLD = 80; // >= 80 = "Sesuai" & disembunyikan dari pilihan fokus utama

const INITIAL_PROFILE: OnboardingProfile = {
    fullName: "",
    role: "",
    bio: "",
};

export default function OnboardingWizard() {
    const router = useRouter();
    const [step, setStep] = useState<number>(1);
    const [profile, setProfile] = useState<OnboardingProfile>(INITIAL_PROFILE);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [manualFocus, setManualFocus] = useState<CompetencyKey | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Reset seluruh jawaban & progres setiap kali masuk ke halaman onboarding
    useEffect(() => {
        setStep(1);
        setProfile(INITIAL_PROFILE);
        setAnswers({});
        setManualFocus(null);
        setIsSubmitting(false);
    }, []);

    const canProceedStep1 =
        profile.fullName.trim().length > 0 && profile.role.trim().length > 0;

    const isQuestionStep = step >= 2 && step <= QUESTIONS.length + 1;
    const currentQuestionIndex = step - 2;
    const currentQuestion = isQuestionStep
        ? QUESTIONS[currentQuestionIndex]
        : null;
    const isLastQuestion = step === QUESTIONS.length + 1;
    const isFinalStep = step === TOTAL_STEPS;

    const canProceedCurrentQuestion = currentQuestion
        ? Boolean(answers[currentQuestion.id])
        : false;

    // Hitung skor 1 - 100 untuk semua 6 atribut
    const { allResults, focusOptions, weakestKey } = useMemo(() => {
        const computed = COMPETENCY_KEYS.map((key) => {
            const aspectQuestions = QUESTIONS.filter((q) => q.aspect === key);
            const answeredScores = aspectQuestions
                .map((q) => q.options.find((opt) => opt.id === answers[q.id])?.score)
                .filter((val): val is number => typeof val === "number");

            const rawAverage =
                answeredScores.length > 0
                    ? answeredScores.reduce((sum, val) => sum + val, 0) /
                      answeredScores.length
                    : 50;

            const score = Math.min(100, Math.max(1, Math.round(rawAverage)));
            const isMatch = score >= GOOD_SCORE_THRESHOLD;

            return {
                key,
                label: COMPETENCY_LABELS[key],
                score,
                isMatch,
                caseStatus: isMatch ? "Sesuai" : "Kurang sesuai",
            };
        });

        const minScore = Math.min(...computed.map((item) => item.score));
        const firstWeakest =
            computed.find((item) => item.score === minScore)?.key ??
            "problemSolving";

        const withSuggestions = computed.map((item) => {
            const isWeakest = item.score === minScore;
            return {
                ...item,
                isWeakest,
                suggestionLabel: isWeakest ? "Disarankan jadi goal" : "-",
            };
        });

        // Hanya atribut yang masih perlu ditingkatkan (< 80) yang muncul di "Pilih atribut fokus utama"
        const needFocusOptions = withSuggestions.filter(
            (item) => item.score < GOOD_SCORE_THRESHOLD
        );

        return {
            allResults: withSuggestions,
            focusOptions: needFocusOptions,
            weakestKey: firstWeakest,
        };
    }, [answers]);

    const selectedFocus = manualFocus ?? weakestKey;

    const handleFinish = async () => {
        setIsSubmitting(true);
        try {
            const attributeScores = allResults.reduce(
                (acc, row) => ({ ...acc, [row.key]: row.score }),
                {} as Record<CompetencyKey, number>
            );

            // Replace with your actual API call to save onboarding & set isOnboarded = true
            console.log("Onboarding completed:", {
                profile,
                answers,
                attributeScores,
                recommendedFocus: weakestKey,
                selectedFocus,
            });

            setAnswers({});
            setManualFocus(null);

            router.refresh();
            router.push("/team/dashboard");
        } finally {
            setIsSubmitting(false);
        }
    };

    const contentScrollClass =
        "min-h-0 flex-1 overflow-y-auto px-7 pb-7 pt-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

    return (
        <main className="flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-hidden bg-[#ece9e2] px-4 py-6 font-sans text-[#111111]">
            {/* Dynamic Segmented Progress Bar + Step Counter */}
            <div className="mb-5 w-full max-w-[540px] shrink-0">
                <div className="mb-2 flex justify-end">
                    <span className="font-mono text-xs font-semibold text-neutral-600">
                        {step} dari {TOTAL_STEPS}
                    </span>
                </div>
                <div
                    className="grid gap-1.5"
                    style={{
                        gridTemplateColumns: `repeat(${TOTAL_STEPS}, minmax(0, 1fr))`,
                    }}
                >
                    {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map(
                        (index) => (
                            <div
                                key={index}
                                className={`h-1.5 rounded-full transition-colors ${
                                    index <= step ? "bg-black" : "bg-neutral-300"
                                }`}
                            />
                        )
                    )}
                </div>
            </div>

            {/* Shadow-safe wrapper so 5px offset shadow doesn't clip */}
            <div
                className={`flex min-h-0 w-full flex-col pb-1.5 pr-1.5 transition-all ${
                    isFinalStep ? "max-w-[720px]" : "max-w-[546px]"
                }`}
            >
                <Card className="flex min-h-0 w-full flex-col rounded-xl border-[1.5px] border-black bg-[#faf9f6] shadow-[5px_5px_0px_0px_#000000]">
                    {/* ================= STEP 1: PROFIL ANDA ================= */}
                    {step === 1 && (
                        <>
                            <Card.Header className="flex shrink-0 flex-col items-start gap-1 px-7 pt-7 pb-5">
                                <Card.Title className="font-mono text-2xl font-bold tracking-tight text-black">
                                    Profil Anda
                                </Card.Title>
                                <p className="text-xs text-neutral-600">
                                    Lengkapi informasi dasar agar pemetaan kompetensi lebih
                                    relevan.
                                </p>
                            </Card.Header>

                            <Card.Content
                                className={`flex flex-col gap-4 ${contentScrollClass}`}
                            >
                                <TextField
                                    value={profile.fullName}
                                    onChange={(val) =>
                                        setProfile({ ...profile, fullName: val })
                                    }
                                    className="flex flex-col gap-1.5"
                                    isRequired
                                >
                                    <Label className="font-mono text-xs font-bold text-black">
                                        Nama lengkap
                                    </Label>
                                    <Input
                                        placeholder="Masukkan nama lengkap"
                                        className="h-10 w-full rounded-lg border-[1.5px] border-black bg-white px-3 text-sm text-black placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                    />
                                </TextField>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="role-select"
                                        className="font-mono text-xs font-bold text-black"
                                    >
                                        Role
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="role-select"
                                            value={profile.role}
                                            onChange={(e) =>
                                                setProfile({
                                                    ...profile,
                                                    role: e.target.value,
                                                })
                                            }
                                            className="h-10 w-full appearance-none rounded-lg border-[1.5px] border-black bg-white px-3 pr-9 text-sm text-black focus:outline-2 focus:outline-offset-2 focus:outline-black"
                                        >
                                            <option value="" disabled>
                                                Pilih role anda
                                            </option>
                                            {ROLE_OPTIONS.map((role) => (
                                                <option key={role} value={role}>
                                                    {role}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            size={16}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black"
                                        />
                                    </div>
                                </div>

                                <TextField
                                    value={profile.bio}
                                    onChange={(val) =>
                                        setProfile({ ...profile, bio: val })
                                    }
                                    className="flex flex-col gap-1.5"
                                >
                                    <Label className="font-mono text-xs font-bold text-black">
                                        Bio singkat
                                    </Label>
                                    <Input
                                        placeholder="Ceritakan singkat fokus kerja Anda"
                                        className="h-10 w-full rounded-lg border-[1.5px] border-black bg-white px-3 text-sm text-black placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                    />
                                </TextField>

                                <div className="mt-4 flex justify-end">
                                    <Button
                                        type="button"
                                        isDisabled={!canProceedStep1}
                                        onPress={() => setStep(2)}
                                        className="h-9 rounded-lg border-[1.5px] border-black bg-[#ff4405] px-5 font-mono text-xs font-bold text-black shadow-[2px_3px_0px_0px_#000000] transition-transform data-[disabled=true]:opacity-50 data-[hovered=true]:bg-[#f23d00] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                                    >
                                        Lanjut
                                    </Button>
                                </div>
                            </Card.Content>
                        </>
                    )}

                    {/* ================= DYNAMIC QUESTION STEPS ================= */}
                    {isQuestionStep && currentQuestion && (
                        <>
                            <Card.Header className="flex shrink-0 flex-col items-start gap-1 px-7 pt-7 pb-5">
                                <Card.Title className="font-mono text-2xl font-bold tracking-tight text-black">
                                    Tes Awal
                                </Card.Title>
                                <p className="text-xs text-neutral-600">
                                    Pilih tindakan yang paling tepat untuk situasi berikut (
                                    {currentQuestionIndex + 1} dari {QUESTIONS.length}).
                                </p>
                            </Card.Header>

                            <Card.Content
                                className={`flex flex-col gap-5 ${contentScrollClass}`}
                            >
                                <div className="flex flex-col gap-3.5">
                                    <div className="flex items-start gap-2.5">
                                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-black font-mono text-[11px] font-bold text-white">
                                            {currentQuestionIndex + 1}
                                        </span>
                                        <p className="whitespace-pre-line text-xs font-semibold leading-relaxed text-black">
                                            {currentQuestion.question}
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        {currentQuestion.options.map((opt) => {
                                            const isSelected =
                                                answers[currentQuestion.id] === opt.id;
                                            return (
                                                <button
                                                    key={opt.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setAnswers({
                                                            ...answers,
                                                            [currentQuestion.id]: opt.id,
                                                        })
                                                    }
                                                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-black px-3.5 py-2.5 text-left text-xs leading-relaxed transition-all ${
                                                        isSelected
                                                            ? "bg-[#ff4405]/15 font-medium text-black shadow-[2px_2px_0px_0px_#000000]"
                                                            : "bg-white text-neutral-800 hover:bg-neutral-50"
                                                    }`}
                                                >
                                                    <span
                                                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-black ${
                                                            isSelected
                                                                ? "bg-[#ff4405]"
                                                                : "bg-white"
                                                        }`}
                                                    >
                                                        {isSelected && (
                                                            <span className="h-1.5 w-1.5 rounded-full bg-black" />
                                                        )}
                                                    </span>
                                                    <span>{opt.text}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="mt-1 flex items-center justify-end gap-2.5">
                                    <Button
                                        type="button"
                                        onPress={() => setStep(step - 1)}
                                        className="h-9 rounded-lg border-[1.5px] border-black bg-white px-4 font-mono text-xs font-bold text-black shadow-[2px_3px_0px_0px_#000000] transition-transform data-[hovered=true]:bg-neutral-100 data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                                    >
                                        Kembali
                                    </Button>
                                    <Button
                                        type="button"
                                        isDisabled={!canProceedCurrentQuestion}
                                        onPress={() => setStep(step + 1)}
                                        className="h-9 rounded-lg border-[1.5px] border-black bg-[#ff4405] px-5 font-mono text-xs font-bold text-black shadow-[2px_3px_0px_0px_#000000] transition-transform data-[disabled=true]:opacity-50 data-[hovered=true]:bg-[#f23d00] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                                    >
                                        {isLastQuestion ? "Lihat Hasil" : "Lanjut"}
                                    </Button>
                                </div>
                            </Card.Content>
                        </>
                    )}

                    {/* ================= FINAL STEP: HASIL TES AWAL ================= */}
                    {isFinalStep && (
                        <>
                            <Card.Header className="flex shrink-0 flex-col items-start gap-1 px-7 pt-7 pb-5">
                                <Card.Title className="font-mono text-2xl font-bold tracking-tight text-black">
                                    Hasil Tes Awal
                                </Card.Title>
                                <p className="text-xs text-neutral-600">
                                    Pemetaan skor enam atribut soft skill dan rekomendasi
                                    fokus pengembangan Anda.
                                </p>
                            </Card.Header>

                            <Card.Content
                                className={`flex flex-col gap-5 ${contentScrollClass}`}
                            >
                                {/* Scrollable Neobrutalist Result Table */}
                                <div className="max-h-[240px] shrink-0 overflow-y-auto rounded-lg border-[1.5px] border-black bg-white">
                                    <table className="w-full border-collapse text-left text-xs">
                                        <thead className="sticky top-0 z-10 bg-black font-mono text-white">
                                            <tr>
                                                <th className="px-3.5 py-2.5 font-semibold">
                                                    Atribut
                                                </th>
                                                <th className="px-3.5 py-2.5 text-center font-semibold">
                                                    Hasil (1–100)
                                                </th>
                                                <th className="px-3.5 py-2.5 font-semibold">
                                                    Kasus singkat
                                                </th>
                                                <th className="px-3.5 py-2.5 font-semibold">
                                                    Saran
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-300">
                                            {allResults.map((row) => (
                                                <tr
                                                    key={row.key}
                                                    className="text-black"
                                                >
                                                    <td className="whitespace-nowrap px-3.5 py-3 font-medium">
                                                        {row.label}
                                                    </td>
                                                    <td className="px-3.5 py-3 text-center font-mono font-bold">
                                                        {row.score}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3.5 py-3">
                                                        <span
                                                            className={`inline-block rounded-md border border-black px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                                                                row.isMatch
                                                                    ? "bg-[#dcfce7] text-[#166534]"
                                                                    : "bg-[#fef3c7] text-[#92400e]"
                                                            }`}
                                                        >
                                                            {row.caseStatus}
                                                        </span>
                                                    </td>
                                                    <td className="px-3.5 py-3">
                                                        {row.isWeakest ? (
                                                            <span className="inline-block rounded-md border border-[#e11d48] bg-[#ffe4e6] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#e11d48]">
                                                                {row.suggestionLabel}
                                                            </span>
                                                        ) : (
                                                            <span className="text-neutral-500">
                                                                -
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pilih Atribut Fokus Bulan Ini (Hanya atribut dengan skor < 80) */}
                                {focusOptions.length > 0 && (
                                    <div className="flex shrink-0 flex-col gap-2.5">
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                            <span className="font-mono text-xs font-bold text-black">
                                                Pilih atribut fokus utama bulan ini:
                                            </span>
                                            <span className="font-sans text-[11px] text-neutral-600">
                                                Disarankan:{" "}
                                                <strong className="font-mono text-black">
                                                    {COMPETENCY_LABELS[weakestKey]}
                                                </strong>
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {focusOptions.map((row) => {
                                                const active = selectedFocus === row.key;
                                                return (
                                                    <button
                                                        key={row.key}
                                                        type="button"
                                                        onClick={() => setManualFocus(row.key)}
                                                        className={`flex cursor-pointer items-center gap-1.5 rounded-md border-[1.5px] border-black px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                                                            active
                                                                ? "bg-black text-white shadow-[2px_2px_0px_0px_#ff4405]"
                                                                : "bg-white text-black hover:bg-neutral-100"
                                                        }`}
                                                    >
                                                        <span>{row.label}</span>
                                                        {row.isWeakest && (
                                                            <span
                                                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                                                    active
                                                                        ? "bg-[#ff4405] text-black"
                                                                        : "border border-[#e11d48] bg-[#ffe4e6] text-[#e11d48]"
                                                                }`}
                                                            >
                                                                Saran
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Final CTA */}
                                <div className="mt-2 flex shrink-0 items-center justify-between gap-2">
                                    <Button
                                        type="button"
                                        onPress={() => setStep(TOTAL_STEPS - 1)}
                                        className="h-9 rounded-lg border-[1.5px] border-black bg-white px-4 font-mono text-xs font-bold text-black shadow-[2px_3px_0px_0px_#000000] transition-transform data-[hovered=true]:bg-neutral-100 data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                                    >
                                        Kembali
                                    </Button>

                                    <Button
                                        type="button"
                                        isDisabled={isSubmitting}
                                        onPress={handleFinish}
                                        className="h-9 rounded-lg border-[1.5px] border-black bg-[#ff4405] px-5 font-mono text-xs font-bold text-black shadow-[2px_3px_0px_0px_#000000] transition-transform data-[hovered=true]:bg-[#f23d00] data-[pressed=true]:translate-x-[1px] data-[pressed=true]:translate-y-[2px] data-[pressed=true]:shadow-none"
                                    >
                                        {isSubmitting
                                            ? "Menyimpan..."
                                            : "Simpan dan lanjut ke Dashboard"}
                                    </Button>
                                </div>
                            </Card.Content>
                        </>
                    )}
                </Card>
            </div>
        </main>
    );
}
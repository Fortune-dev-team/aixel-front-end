"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Form, Link } from "@heroui/react";
import { TextFieldInput } from "../input/text-field-input";
import PasswordFieldInput from "../input/password-field-input";
import { AuthSubmitButton } from "../button/auth-submit-button";
import AuthGoogleButton from "../button/auth-google-button";
import { authApi, ApiError } from "@/lib/api-client";

export default function SignUpForm() {
    const router = useRouter();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        const formData = new FormData(e.currentTarget);
        const password = String(formData.get("password") ?? "");
        const confirmPassword = String(formData.get("confirmPassword") ?? "");

        if (password.length < 8) {
            setError("Kata sandi minimal 8 karakter.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Konfirmasi kata sandi tidak cocok.");
            return;
        }

        setIsLoading(true);
        try {
            const { user } = await authApi.register({
                fullName,
                email,
                password,
                confirmPassword,
            });
            router.replace(
                user.role === "ADMIN"
                    ? "/admin/dashboard"
                    : user.role === "MENTOR"
                      ? "/team/permintaan"
                      : "/team/dashboard",
            );
        } catch (cause) {
            setError(
                cause instanceof ApiError
                    ? cause.message
                    : "Tidak dapat terhubung ke server. Coba lagi.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="flex max-h-full w-full max-w-[440px] flex-col pb-1.5 pr-1.5 font-sans text-[#111111]">
            <Card className="flex min-h-0 w-full flex-col rounded-xl border-[1.5px] border-black bg-[#faf9f6] shadow-[5px_5px_0px_0px_#000000]">
                <Card.Header className="shrink-0 px-6 pt-6 pb-4">
                    <Card.Title className="font-mono text-2xl font-bold tracking-tight text-black">
                        Daftar ke Aixel
                    </Card.Title>
                </Card.Header>

                <Card.Content className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <Form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <TextFieldInput
                            name="fullName"
                            type="text"
                            label="Nama Lengkap"
                            placeholder="John Doe"
                            description="Masukkan nama lengkap Anda"
                            isRequired
                            value={fullName}
                            onChange={setFullName}
                        />

                        <TextFieldInput
                            name="email"
                            type="email"
                            label="Email"
                            placeholder="nama@contoh.com"
                            description="Gunakan email kerja Anda"
                            isRequired
                            value={email}
                            onChange={setEmail}
                        />

                        <PasswordFieldInput
                            label="Kata sandi"
                            name="password"
                            placeholder="Masukkan kata sandi (min. 8 karakter)"
                        />

                        <PasswordFieldInput
                            label="Konfirmasi kata sandi"
                            name="confirmPassword"
                            placeholder="Masukkan ulang kata sandi"
                        />

                        {error && (
                            <p className="text-xs font-medium text-[#e11d48]">{error}</p>
                        )}

                        <AuthSubmitButton label="Daftar" isLoading={isLoading} />
                    </Form>

                    <div className="mt-4 flex items-center justify-center text-xs text-neutral-700">
                        <span>
                            Sudah punya akun?{" "}
                            <Link
                                href="/login"
                                className="font-bold text-black underline underline-offset-2"
                            >
                                Masuk
                            </Link>
                        </span>
                    </div>

                    <div className="my-4 flex items-center gap-4">
                        <div className="h-[1px] flex-1 bg-neutral-400" />
                        <span className="font-mono text-xs text-neutral-600">Atau</span>
                        <div className="h-[1px] flex-1 bg-neutral-400" />
                    </div>

                    <AuthGoogleButton />
                </Card.Content>
            </Card>
        </main>
    );
}

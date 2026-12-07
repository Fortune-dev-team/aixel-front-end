"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Form, Link } from "@heroui/react";
import { TextFieldInput } from "../input/text-field-input";
import { AuthSubmitButton } from "../button/auth-submit-button";
import PasswordFieldInput from "../input/password-field-input";
import AuthGoogleButton from "../button/auth-google-button";
import { authApi, ApiError } from "@/lib/api-client";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const password = String(formData.get("password") ?? "");

        try {
            const { user } = await authApi.login({ email, password });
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
        <main className="w-full max-w-[440px] font-sans text-[#111111]">
            <Card className="w-full rounded-xl border-[1.5px] border-black bg-[#faf9f6] p-6 shadow-[5px_5px_0px_0px_#000000]">
                <Card.Header className="p-0 pb-4">
                    <Card.Title className="font-mono text-2xl font-bold tracking-tight text-black">
                        Masuk ke Aixel
                    </Card.Title>
                </Card.Header>

                <Card.Content className="p-0">
                    <Form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-3.5"
                    >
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
                            placeholder="Masukkan kata sandi"
                        />

                        {error && (
                            <p role="alert" className="text-xs font-medium text-[#e11d48]">
                                {error}
                            </p>
                        )}

                        <AuthSubmitButton isLoading={isLoading} />
                    </Form>

                    <div className="mt-4 flex items-center justify-between text-xs text-neutral-700">
                        <span>
                            Belum punya akun?{" "}
                            <Link
                                href="/sign-up"
                                className="font-bold text-black underline underline-offset-2"
                            >
                                Daftar
                            </Link>
                        </span>

                        <Link
                            href="/forgot-password"
                            className="text-neutral-700 underline underline-offset-2 hover:text-black"
                        >
                            Lupa kata sandi?
                        </Link>
                    </div>

                    <div className="my-3.5 flex items-center gap-4">
                        <div className="h-[1px] flex-1 bg-neutral-400" />
                        <span className="font-mono text-xs text-neutral-600">Atau</span>
                        <div className="h-[1px] flex-1 bg-neutral-400" />
                    </div>

                    <AuthGoogleButton onPress={() => router.push("/team/dashboard")} />
                </Card.Content>
            </Card>
        </main>
    );
}
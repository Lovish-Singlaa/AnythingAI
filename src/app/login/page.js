"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import MessageBanner from "@/components/MessageBanner";
import { apiRequest } from "@/lib/api";
import { setAuth } from "@/lib/auth";

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const trimmedEmail = email.trim().toLowerCase();
        if (!isValidEmail(trimmedEmail) || password.length < 8) {
            setError("Enter a valid email and password (8+ chars)");
            return;
        }

        setIsLoading(true);
        try {
            const data = await apiRequest("/api/v1/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: trimmedEmail,
                    password,
                }),
            });

            setAuth(data.token, data.user);
            setSuccess("Logged in successfully. Redirecting...");
            setTimeout(() => router.push("/dashboard"), 400);
        } catch (err) {
            setError(err.message || "Login failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="app-shell min-h-screen px-6 py-12 sm:px-12">
            <div className="mx-auto max-w-lg">
                <div className="glass-panel rounded-[28px] p-8">
                    <p className="section-title">Welcome back</p>
                    <h1 className="mt-3 text-3xl font-semibold text-zinc-900">Sign in</h1>
                    <p className="mt-2 text-sm text-zinc-600">
                        Access your dashboard and manage tasks.
                    </p>

                    <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                        <div>
                            <label className="text-sm font-semibold text-zinc-800">Email</label>
                            <input
                                className="input-field mt-2"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="you@company.com"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold text-zinc-800">Password</label>
                            <input
                                className="input-field mt-2"
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Minimum 8 characters"
                                required
                            />
                        </div>

                        <MessageBanner message={error} variant="error" />
                        <MessageBanner message={success} variant="success" />

                        <button className="btn-primary w-full cursor-pointer" type="submit" disabled={isLoading}>
                            {isLoading ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-between text-sm">
                        <Link className="text-zinc-700 hover:text-zinc-900" href="/register">
                            Create an account
                        </Link>
                        <Link className="text-zinc-700 hover:text-zinc-900" href="/">
                            Back home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

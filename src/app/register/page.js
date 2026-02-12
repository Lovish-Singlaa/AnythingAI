"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import MessageBanner from "@/components/MessageBanner";
import { apiRequest } from "@/lib/api";
import { setAuth } from "@/lib/auth";

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("user");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const trimmedName = name.trim();
        const trimmedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 2 || !isValidEmail(trimmedEmail) || password.length < 8) {
            setError("Provide name, valid email, and password (8+ chars)");
            return;
        }

        setIsLoading(true);
        try {
            const data = await apiRequest("/api/v1/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    name: trimmedName,
                    email: trimmedEmail,
                    password,
                    role,
                }),
            });

            setAuth(data.token, data.user);
            setSuccess("Account created. Redirecting...");
            setTimeout(() => router.push("/dashboard"), 400);
        } catch (err) {
            setError(err.message || "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="app-shell min-h-screen px-6 py-12 sm:px-12">
            <div className="mx-auto max-w-lg">
                <div className="glass-panel rounded-[28px] p-8">
                    <p className="section-title">Join PrimeTrade</p>
                    <h1 className="mt-3 text-3xl font-semibold text-zinc-900">Create account</h1>
                    <p className="mt-2 text-sm text-zinc-600">
                        Secure access to the task dashboard.
                    </p>

                    <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                        <div>
                            <label className="text-sm font-semibold text-zinc-800">Name</label>
                            <input
                                className="input-field mt-2"
                                type="text"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder="Ada Lovelace"
                                required
                            />
                        </div>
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
                        <div>
                            <label className="text-sm font-semibold text-zinc-800">Role</label>
                            <select
                                className="input-field mt-2"
                                value={role}
                                onChange={(event) => setRole(event.target.value)}
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <MessageBanner message={error} variant="error" />
                        <MessageBanner message={success} variant="success" />

                        <button className="btn-primary w-full cursor-pointer" type="submit" disabled={isLoading}>
                            {isLoading ? "Creating..." : "Create account"}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-between text-sm">
                        <Link className="text-zinc-700 hover:text-zinc-900" href="/login">
                            Already have an account?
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

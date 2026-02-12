"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MessageBanner from "@/components/MessageBanner";
import { apiRequest } from "@/lib/api";
import { clearAuth, getUser, getToken } from "@/lib/auth";

const statusOptions = ["todo", "in_progress", "done"];

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("todo");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingTitle, setEditingTitle] = useState("");
    const [editingDescription, setEditingDescription] = useState("");
    const [editingStatus, setEditingStatus] = useState("todo");

    const token = useMemo(() => getToken(), []);

    const loadUser = async () => {
        try {
            const data = await apiRequest("/api/v1/users/me");
            setUser(data.user);
        } catch (err) {
            setError(err.message || "Unable to load user");
        }
    };

    const loadTasks = async () => {
        try {
            const data = await apiRequest("/api/v1/tasks");
            setTasks(data.items || []);
        } catch (err) {
            setError(err.message || "Unable to load tasks");
        }
    };

    useEffect(() => {
        if (!token) {
            router.push("/login");
            return;
        }

        setUser(getUser());
        loadUser();
        loadTasks();
    }, [router, token]);

    const handleCreate = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const trimmedTitle = title.trim();
        if (trimmedTitle.length < 2) {
            setError("Task title must be at least 2 characters");
            return;
        }

        setIsLoading(true);
        try {
            const data = await apiRequest("/api/v1/tasks", {
                method: "POST",
                body: JSON.stringify({
                    title: trimmedTitle,
                    description: description.trim(),
                    status,
                }),
            });

            setTasks((prev) => [data.task, ...prev]);
            setTitle("");
            setDescription("");
            setStatus("todo");
            setSuccess("Task created");
        } catch (err) {
            setError(err.message || "Task creation failed");
        } finally {
            setIsLoading(false);
        }
    };

    const startEdit = (task) => {
        setEditingId(task._id);
        setEditingTitle(task.title);
        setEditingDescription(task.description || "");
        setEditingStatus(task.status || "todo");
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditingTitle("");
        setEditingDescription("");
        setEditingStatus("todo");
    };

    const saveEdit = async () => {
        setError("");
        setSuccess("");

        if (editingTitle.trim().length < 2) {
            setError("Task title must be at least 2 characters");
            return;
        }

        try {
            const data = await apiRequest(`/api/v1/tasks/${editingId}`, {
                method: "PUT",
                body: JSON.stringify({
                    title: editingTitle.trim(),
                    description: editingDescription.trim(),
                    status: editingStatus,
                }),
            });

            setTasks((prev) =>
                prev.map((item) => (item._id === editingId ? data.task : item))
            );
            setSuccess("Task updated");
            cancelEdit();
        } catch (err) {
            setError(err.message || "Update failed");
        }
    };

    const deleteTask = async (taskId) => {
        setError("");
        setSuccess("");

        try {
            await apiRequest(`/api/v1/tasks/${taskId}`, {
                method: "DELETE",
            });
            setTasks((prev) => prev.filter((item) => item._id !== taskId));
            setSuccess("Task deleted");
        } catch (err) {
            setError(err.message || "Delete failed");
        }
    };

    const handleLogout = () => {
        clearAuth();
        router.push("/login");
    };

    return (
        <div className="app-shell min-h-screen px-6 py-10 sm:px-12">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="section-title">Dashboard</p>
                    <h1 className="text-3xl font-semibold text-zinc-900">Your tasks</h1>
                    <p className="text-sm text-zinc-600">
                        {user ? `${user.name} • ${user.role}` : "Loading user..."}
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link className="btn-ghost" href="/">
                        Home
                    </Link>
                    <button className="btn-primary cursor-pointer" type="button" onClick={handleLogout}>
                        Log out
                    </button>
                </div>
            </header>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
                <section className="glass-panel rounded-[28px] p-6">
                    <h2 className="text-lg font-semibold text-zinc-900">Create task</h2>
                    <form className="mt-4 space-y-4" onSubmit={handleCreate}>
                        <input
                            className="input-field"
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="Task title"
                            required
                        />
                        <textarea
                            className="input-field min-h-[110px]"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Description"
                        />
                        <div className="flex items-center gap-3">
                            <label className="text-sm font-semibold text-zinc-700">Status</label>
                            <select
                                className="input-field"
                                value={status}
                                onChange={(event) => setStatus(event.target.value)}
                            >
                                {statusOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option.replace("_", " ")}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button className="btn-primary w-full cursor-pointer" type="submit" disabled={isLoading}>
                            {isLoading ? "Creating..." : "Create task"}
                        </button>
                    </form>
                </section>

                <section className="space-y-4">
                    <MessageBanner message={error} variant="error" />
                    <MessageBanner message={success} variant="success" />
                    <div className="grid gap-4">
                        {tasks.map((task) => (
                            <div
                                key={task._id}
                                className="glass-panel rounded-[24px] p-5"
                            >
                                {editingId === task._id ? (
                                    <div className="space-y-3">
                                        <input
                                            className="input-field"
                                            value={editingTitle}
                                            onChange={(event) => setEditingTitle(event.target.value)}
                                        />
                                        <textarea
                                            className="input-field min-h-[90px]"
                                            value={editingDescription}
                                            onChange={(event) =>
                                                setEditingDescription(event.target.value)
                                            }
                                        />
                                        <select
                                            className="input-field"
                                            value={editingStatus}
                                            onChange={(event) => setEditingStatus(event.target.value)}
                                        >
                                            {statusOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option.replace("_", " ")}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="flex flex-wrap gap-3">
                                            <button className="btn-primary cursor-pointer" type="button" onClick={saveEdit}>
                                                Save
                                            </button>
                                            <button className="btn-ghost cursor-pointer" type="button" onClick={cancelEdit}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <h3 className="text-lg font-semibold text-zinc-900">
                                                {task.title}
                                            </h3>
                                            <span className="badge">
                                                {task.status?.replace("_", " ")}
                                            </span>
                                        </div>
                                        {task.description ? (
                                            <p className="text-sm text-zinc-600">{task.description}</p>
                                        ) : null}
                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                className="btn-ghost cursor-pointer"
                                                type="button"
                                                onClick={() => startEdit(task)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="btn-ghost cursor-pointer"
                                                type="button"
                                                onClick={() => deleteTask(task._id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        {tasks.length === 0 ? (
                            <div className="glass-panel rounded-[24px] p-6 text-sm text-zinc-600">
                                No tasks yet. Create your first one on the left.
                            </div>
                        ) : null}
                    </div>
                </section>
            </div>
        </div>
    );
}

import { clearAuth, getToken } from "@/lib/auth";

export const apiRequest = async (path, options = {}) => {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {}),
    };

    const token = getToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(path, {
        ...options,
        headers,
    });

    let payload = null;
    try {
        payload = await response.json();
    } catch (error) {
        payload = null;
    }

    if (!response.ok) {
        if (response.status === 401) {
            clearAuth();
        }
        const message = payload?.message || "Request failed";
        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    return payload;
};

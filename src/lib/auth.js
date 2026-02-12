const TOKEN_KEY = "pt_token";
const USER_KEY = "pt_user";

const isBrowser = () => typeof window !== "undefined";

export const getToken = () => {
    if (!isBrowser()) {
        return null;
    }
    return sessionStorage.getItem(TOKEN_KEY);
};

export const getUser = () => {
    if (!isBrowser()) {
        return null;
    }
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) {
        return null;
    }
    try {
        return JSON.parse(raw);
    } catch (error) {
        return null;
    }
};

export const setAuth = (token, user) => {
    if (!isBrowser()) {
        return;
    }
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuth = () => {
    if (!isBrowser()) {
        return;
    }
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
};

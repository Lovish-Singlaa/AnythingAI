const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email) => emailRegex.test(email);

export const isValidPassword = (password) =>
    typeof password === "string" && password.length >= 8 && password.length <= 64;

export const isValidName = (name) =>
    typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 80;

export const isValidTitle = (title) =>
    typeof title === "string" && title.trim().length >= 2 && title.trim().length <= 120;

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const ensureJwtSecret = () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined");
    }
};

export const hashPassword = async (password) => bcrypt.hash(password, 10);

export const verifyPassword = async (password, hash) => bcrypt.compare(password, hash);

export const signToken = (user) => {
    ensureJwtSecret();
    const payload = {
        sub: user._id.toString(),
        role: user.role,
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
};

export const verifyToken = (token) => {
    ensureJwtSecret();
    return jwt.verify(token, process.env.JWT_SECRET);
};

export const getBearerToken = (req) => {
    const header = req.headers.get("authorization") || "";
    if (!header.startsWith("Bearer ")) {
        return null;
    }

    return header.replace("Bearer ", "").trim();
};

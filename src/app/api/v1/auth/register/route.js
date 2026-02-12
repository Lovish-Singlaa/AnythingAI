import dbConnect from "@/utils/db";
import { User } from "@/models/user.model";
import { hashPassword, signToken } from "@/utils/auth";
import { badRequest, jsonResponse, serverError } from "@/utils/response";
import { isValidEmail, isValidName, isValidPassword } from "@/utils/validation";

export async function POST(req) {
    try {
        await dbConnect();

        const body = await req.json();
        const name = body?.name;
        const email = body?.email;
        const password = body?.password;
        const role = body?.role;

        if (!isValidName(name) || !isValidEmail(email) || !isValidPassword(password)) {
            return badRequest("Name, email, and password are required");
        }

        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return badRequest("User already exists");
        }

        const allowedRoles = ["user", "admin"];
        const resolvedRole = allowedRoles.includes(role) ? role : "user";

        const hashedPass = await hashPassword(password);
        const newUser = await User.create({
            name: name.trim(),
            email: email.toLowerCase(),
            password: hashedPass,
            role: resolvedRole,
        });

        const token = signToken(newUser);

        return jsonResponse({
            message: "User registered successfully",
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
            },
        }, 201);
    } catch (error) {
        return serverError("Error registering user");
    }
}

import dbConnect from "@/utils/db";
import { User } from "@/models/user.model";
import { signToken, verifyPassword } from "@/utils/auth";
import { badRequest, jsonResponse, serverError, unauthorized } from "@/utils/response";
import { isValidEmail, isValidPassword } from "@/utils/validation";

export async function POST(req) {
    try {
        await dbConnect();

        const body = await req.json();
        const email = body?.email;
        const password = body?.password;

        if (!isValidEmail(email) || !isValidPassword(password)) {
            return badRequest("Email and password are required");
        }

        const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
        if (!user) {
            return unauthorized("Invalid credentials");
        }

        const passwordOk = await verifyPassword(password, user.password);
        if (!passwordOk) {
            return unauthorized("Invalid credentials");
        }

        const token = signToken(user);

        return jsonResponse({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        return serverError("Error logging in");
    }
}

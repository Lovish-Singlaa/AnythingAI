import dbConnect from "@/utils/db";
import { User } from "@/models/user.model";
import { getBearerToken, verifyToken } from "@/utils/auth";
import { unauthorized } from "@/utils/response";

export const getAuthUser = async (req) => {
    const token = getBearerToken(req);
    if (!token) {
        return { errorResponse: unauthorized("Missing bearer token") };
    }

    try {
        const payload = verifyToken(token);
        await dbConnect();
        const user = await User.findById(payload.sub);
        if (!user) {
            return { errorResponse: unauthorized("Invalid token") };
        }

        return { user };
    } catch (error) {
        return { errorResponse: unauthorized("Invalid token") };
    }
};

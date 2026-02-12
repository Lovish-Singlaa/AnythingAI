import dbConnect from "@/utils/db";
import { User } from "@/models/user.model";
import { getAuthUser } from "@/utils/requireAuth";
import { forbidden, jsonResponse, serverError } from "@/utils/response";

export async function GET(req) {
    try {
        const { user, errorResponse } = await getAuthUser(req);
        if (errorResponse) {
            return errorResponse;
        }

        if (user.role !== "admin") {
            return forbidden("Admin access required");
        }

        await dbConnect();
        const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });

        return jsonResponse({ items: users });
    } catch (error) {
        return serverError("Error fetching users");
    }
}

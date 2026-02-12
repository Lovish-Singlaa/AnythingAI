import { getAuthUser } from "@/utils/requireAuth";
import { jsonResponse } from "@/utils/response";

export async function GET(req) {
    const { user, errorResponse } = await getAuthUser(req);
    if (errorResponse) {
        return errorResponse;
    }

    return jsonResponse({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    });
}

import mongoose from "mongoose";
import dbConnect from "@/utils/db";
import { Task } from "@/models/task.model";
import { getAuthUser } from "@/utils/requireAuth";
import { badRequest, jsonResponse, serverError } from "@/utils/response";
import { isValidTitle } from "@/utils/validation";

export async function GET(req) {
    try {
        const { user, errorResponse } = await getAuthUser(req);
        if (errorResponse) {
            return errorResponse;
        }

        await dbConnect();

        const { searchParams } = new URL(req.url);
        const status = searchParams.get("status");
        const limit = Math.min(Number(searchParams.get("limit") || 20), 100);
        const page = Math.max(Number(searchParams.get("page") || 1), 1);

        const query = {};
        if (user.role !== "admin") {
            query.owner = user._id;
        }
        if (status) {
            query.status = status;
        }

        const tasks = await Task.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return jsonResponse({
            items: tasks,
            page,
            limit,
        });
    } catch (error) {
        return serverError("Error fetching tasks");
    }
}

export async function POST(req) {
    try {
        const { user, errorResponse } = await getAuthUser(req);
        if (errorResponse) {
            return errorResponse;
        }

        await dbConnect();

        const body = await req.json();
        const title = body?.title;
        const description = body?.description || "";
        const status = body?.status || "todo";
        const ownerId = body?.ownerId;

        if (!isValidTitle(title)) {
            return badRequest("Title is required");
        }

        let owner = user._id;
        if (ownerId && user.role === "admin") {
            if (!mongoose.isValidObjectId(ownerId)) {
                return badRequest("Invalid ownerId");
            }
            owner = ownerId;
        }

        const allowedStatuses = ["todo", "in_progress", "done"];
        if (!allowedStatuses.includes(status)) {
            return badRequest("Invalid status");
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            status,
            owner,
        });

        return jsonResponse({ task }, 201);
    } catch (error) {
        return serverError("Error creating task");
    }
}

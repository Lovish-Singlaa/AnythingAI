import mongoose from "mongoose";
import dbConnect from "@/utils/db";
import { Task } from "@/models/task.model";
import { getAuthUser } from "@/utils/requireAuth";
import { badRequest, jsonResponse, notFound, serverError, forbidden } from "@/utils/response";
import { isValidTitle } from "@/utils/validation";

const canAccessTask = (user, task) =>
    user.role === "admin" || task.owner.toString() === user._id.toString();

export async function GET(req, { params }) {
    try {
        const { user, errorResponse } = await getAuthUser(req);
        if (errorResponse) {
            return errorResponse;
        }

        await dbConnect();

        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) {
            return badRequest("Invalid task id");
        }

        const task = await Task.findById(id);
        if (!task) {
            return notFound("Task not found");
        }

        if (!canAccessTask(user, task)) {
            return forbidden("Access denied");
        }

        return jsonResponse({ task });
    } catch (error) {
        return serverError("Error fetching task");
    }
}

export async function PUT(req, { params }) {
    try {
        const { user, errorResponse } = await getAuthUser(req);
        if (errorResponse) {
            return errorResponse;
        }

        await dbConnect();

        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) {
            return badRequest("Invalid task id");
        }

        const task = await Task.findById(id);
        if (!task) {
            return notFound("Task not found");
        }

        if (!canAccessTask(user, task)) {
            return forbidden("Access denied");
        }

        const body = await req.json();
        const title = body?.title;
        const description = body?.description;
        const status = body?.status;

        if (title !== undefined && !isValidTitle(title)) {
            return badRequest("Invalid title");
        }

        if (status !== undefined) {
            const allowedStatuses = ["todo", "in_progress", "done"];
            if (!allowedStatuses.includes(status)) {
                return badRequest("Invalid status");
            }
        }

        if (title !== undefined) {
            task.title = title.trim();
        }
        if (description !== undefined) {
            task.description = description;
        }
        if (status !== undefined) {
            task.status = status;
        }

        await task.save();

        return jsonResponse({ task });
    } catch (error) {
        return serverError("Error updating task");
    }
}

export async function DELETE(req, { params }) {
    try {
        const { user, errorResponse } = await getAuthUser(req);
        if (errorResponse) {
            return errorResponse;
        }

        await dbConnect();

        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) {
            return badRequest("Invalid task id");
        }

        const task = await Task.findById(id);
        if (!task) {
            return notFound("Task not found");
        }

        if (!canAccessTask(user, task)) {
            return forbidden("Access denied");
        }

        await task.deleteOne();

        return jsonResponse({ message: "Task deleted" });
    } catch (error) {
        return serverError("Error deleting task");
    }
}

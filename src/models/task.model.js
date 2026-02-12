import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 120,
    },
    description: {
        type: String,
        trim: true,
        default: "",
        maxlength: 1000,
    },
    status: {
        type: String,
        enum: ["todo", "in_progress", "done"],
        default: "todo",
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true });

export const Task = mongoose.models.Task || mongoose.model("Task", taskSchema);

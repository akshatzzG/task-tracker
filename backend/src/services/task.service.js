const mongoose = require("mongoose");
const Task = require("../models/task.model");
const ApiError = require("../utils/ApiError");

async function createTask(userId, input) {
    return Task.create({ ...input, userId });
}

async function listTasks(userId, query) {
    const filter = { userId };
    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    if (query.dueBefore || query.dueAfter) {
        filter.dueDate = mongoose.trusted({
            ...(query.dueBefore ? { $lte: query.dueBefore } : {}),
            ...(query.dueAfter ? { $gte: query.dueAfter } : {})
        });
    }
    if (query.search) {
        const escapedSearch = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.title = mongoose.trusted({ $regex: escapedSearch, $options: "i" });
    }

    const sortDirection = query.sortOrder === "asc" ? 1 : -1;
    const sort = query.sortBy === "dueDate"
        ? { dueDate: sortDirection, _id: 1 }
        : { createdAt: sortDirection, _id: 1 };
    const skip = (query.page - 1) * query.limit;
    const [tasks, total] = await Promise.all([
        Task.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),
        Task.countDocuments(filter)
    ]);

    return {
        tasks,
        meta: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
        }
    };
}

async function getTask(userId, taskId) {
    const task = await Task.findOne({ _id: taskId, userId }).lean();
    if (!task) throw new ApiError(404, "Task not found");
    return task;
}

async function updateTask(userId, taskId, updates) {
    const task = await Task.findOneAndUpdate(
        { _id: taskId, userId },
        { $set: updates },
        { new: true, runValidators: true }
    ).lean();
    if (!task) throw new ApiError(404, "Task not found");
    return task;
}

async function deleteTask(userId, taskId) {
    const result = await Task.deleteOne({ _id: taskId, userId });
    if (result.deletedCount === 0) throw new ApiError(404, "Task not found");
}

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
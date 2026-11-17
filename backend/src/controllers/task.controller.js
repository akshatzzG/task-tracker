const taskService = require("../services/task.service");
const ApiResponse = require("../utils/ApiResponse");

async function createTask(req, res) {
    const task = await taskService.createTask(req.user._id, req.body);
    const response = new ApiResponse(201, "Task created", task);
    return res.status(response.statusCode).json(response.body);
}

async function listTasks(req, res) {
    const { tasks, meta } = await taskService.listTasks(req.user._id, req.validatedQuery);
    const response = new ApiResponse(200, "Tasks retrieved", tasks, meta);
    return res.status(response.statusCode).json(response.body);
}

async function getTask(req, res) {
    const task = await taskService.getTask(req.user._id, req.params.id);
    const response = new ApiResponse(200, "Task retrieved", task);
    return res.status(response.statusCode).json(response.body);
}

async function updateTask(req, res) {
    const task = await taskService.updateTask(req.user._id, req.params.id, req.body);
    const response = new ApiResponse(200, "Task updated", task);
    return res.status(response.statusCode).json(response.body);
}

async function deleteTask(req, res) {
    await taskService.deleteTask(req.user._id, req.params.id);
    const response = new ApiResponse(200, "Task deleted");
    return res.status(response.statusCode).json(response.body);
}

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
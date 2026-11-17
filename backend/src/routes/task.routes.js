const express = require("express");
const taskController = require("../controllers/task.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const asyncHandler = require("../utils/asyncHandler");
const {
    createTaskSchema,
    updateTaskSchema,
    taskIdSchema,
    listTasksSchema
} = require("../validators/task.validator");

const router = express.Router();
router.use(authenticate);

router.route("/")
    .post(validate(createTaskSchema), asyncHandler(taskController.createTask))
    .get(validate(listTasksSchema), asyncHandler(taskController.listTasks));

router.route("/:id")
    .get(validate(taskIdSchema), asyncHandler(taskController.getTask))
    .patch(validate(updateTaskSchema), asyncHandler(taskController.updateTask))
    .delete(validate(taskIdSchema), asyncHandler(taskController.deleteTask));

module.exports = router;
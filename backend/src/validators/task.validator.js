const { z } = require("zod");
const sanitizeText = require("../utils/sanitizeText");

const titleSchema = z.string().trim().min(1).max(160).transform(sanitizeText).refine((value) => value.length > 0);
const descriptionSchema = z.string().max(5000).transform(sanitizeText);
const statusSchema = z.enum(["pending", "in-progress", "completed"]);
const prioritySchema = z.enum(["low", "medium", "high"]);
const dueDateSchema = z.string().datetime({ offset: true }).transform((value) => new Date(value)).nullable();
const dueDateFilterSchema = z.string().datetime({ offset: true }).transform((value) => new Date(value));

const createTaskSchema = z.object({
    body: z.object({
        title: titleSchema,
        description: descriptionSchema.optional(),
        status: statusSchema.optional(),
        priority: prioritySchema.optional(),
        dueDate: dueDateSchema.optional()
    }).strict()
}).strict();

const updateTaskSchema = z.object({
    params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }).strict(),
    body: z.object({
        title: titleSchema.optional(),
        description: descriptionSchema.optional(),
        status: statusSchema.optional(),
        priority: prioritySchema.optional(),
        dueDate: dueDateSchema.optional()
    }).strict().refine((body) => Object.keys(body).length > 0, "At least one task field must be provided")
}).strict();

const taskIdSchema = z.object({
    params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }).strict()
}).strict();

const listTasksSchema = z.object({
    query: z.object({
        status: statusSchema.optional(),
        priority: prioritySchema.optional(),
        dueBefore: dueDateFilterSchema.optional(),
        dueAfter: dueDateFilterSchema.optional(),
        search: z.string().trim().max(100).transform(sanitizeText).optional(),
        sortBy: z.enum(["createdAt", "dueDate"]).default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20)
    }).strict()
}).strict();

module.exports = { createTaskSchema, updateTaskSchema, taskIdSchema, listTasksSchema };
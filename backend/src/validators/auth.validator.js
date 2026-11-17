const { z } = require("zod");
const sanitizeText = require("../utils/sanitizeText");

const nameSchema = z.string().trim().min(2).max(80).transform(sanitizeText).refine((value) => value.length >= 2);
const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const passwordSchema = z.string().min(12).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/);

const registerSchema = z.object({
    body: z.object({ name: nameSchema, email: emailSchema, password: passwordSchema }).strict()
}).strict();

const loginSchema = z.object({
    body: z.object({ email: emailSchema, password: z.string().min(1).max(128) }).strict()
}).strict();

module.exports = { registerSchema, loginSchema };
import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Add a task title').max(160, 'Title must be 160 characters or fewer'),
  description: z.string().max(5000, 'Description must be 5000 characters or fewer').optional().default(''),
  status: z.enum(['pending', 'in-progress', 'completed']).default('pending'),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().optional().or(z.literal('')),
})
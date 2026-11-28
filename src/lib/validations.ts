import { z } from 'zod'

export const ticketSchema = z.object({
  category: z.string().trim().min(1, 'Выберите категорию обращения.'),
  course: z.string().optional(),
  description: z
    .string()
    .trim()
    .min(20, 'Опишите проблему подробнее (минимум 20 символов).')
    .max(4000, 'Описание не должно превышать 4000 символов.'),
})

export type TicketFormValues = z.infer<typeof ticketSchema>

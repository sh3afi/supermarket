import { z } from 'zod';

export const createSalaryAdvanceSchema = z.object({
  employeeId: z.number().int('رقم الموظف مطلوب'),
  amount: z.number().positive('المبلغ يجب أن يكون أكبر من صفر'),
  date: z.string().optional(),
  reason: z.string().optional(),
});

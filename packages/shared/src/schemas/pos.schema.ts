import { z } from 'zod';

export const openShiftSchema = z.object({
  startingFloat: z.number().positive('العهدة يجب أن تكون أكبر من صفر'),
});

export const closeShiftSchema = z.object({
  declaredCash: z.number().min(0, 'النقد الفعلي لا يمكن أن يكون سالباً'),
  declaredCard: z.number().min(0, 'الكارت الفعلي لا يمكن أن يكون سالباً'),
  supervisorNote: z.string().optional(),
});

export const cashDropSchema = z.object({
  cashierShiftId: z.number().int(),
  amount: z.number().positive('المبلغ يجب أن يكون أكبر من صفر'),
  reason: z.string().min(1, 'سبب السحب مطلوب'),
});

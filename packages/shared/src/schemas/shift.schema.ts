import { z } from 'zod';

export const createShiftSchema = z.object({
  name: z.string().min(1, 'اسم الوردية بالإنجليزية مطلوب'),
  nameAr: z.string().min(1, 'اسم الوردية بالعربية مطلوب'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'وقت البداية يجب أن يكون HH:mm'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'وقت النهاية يجب أن يكون HH:mm'),
  lateGrace: z.number().int().min(0).default(15),
});

export const assignShiftSchema = z.object({
  userId: z.number().int(),
  shiftId: z.number().int(),
  startDate: z.string().min(1),
  endDate: z.string().optional(),
});

export const clockSchema = z.object({
  type: z.enum(['CLOCK_IN', 'CLOCK_OUT']),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isOfflineSync: z.boolean().default(false),
});

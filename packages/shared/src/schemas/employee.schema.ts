import { z } from 'zod';

export const createEmployeeSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صالح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  fullName: z.string().min(2, 'الاسم الكامل مطلوب'),
  phone: z.string().optional(),
  role: z.enum(['ADMIN', 'HR', 'SUPERVISOR', 'CASHIER']),
  nationalId: z.string().min(1, 'رقم الهوية مطلوب'),
  jobTitle: z.string().min(1, 'المسمى الوظيفي مطلوب'),
  basicSalary: z.number().positive('الراتب يجب أن يكون أكبر من صفر'),
  hireDate: z.string().min(1, 'تاريخ التعيين مطلوب'),
  address: z.string().optional(),
});

export const updateEmployeeSchema = z.object({
  fullName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  role: z.enum(['ADMIN', 'HR', 'SUPERVISOR', 'CASHIER']).optional(),
  isActive: z.boolean().optional(),
  nationalId: z.string().optional(),
  jobTitle: z.string().optional(),
  basicSalary: z.number().positive().optional(),
  address: z.string().optional(),
});

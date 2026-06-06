import { prisma } from '../../utils/prisma';
import { comparePassword } from '../../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';

export class AuthService {
  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw Object.assign(new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة'), { statusCode: 401 });
    if (!user.isActive) throw Object.assign(new Error('هذا الحساب غير نشط، يرجى التواصل مع الإدارة'), { statusCode: 403 });

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) throw Object.assign(new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة'), { statusCode: 401 });

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id });

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, fullName: user.fullName, role: user.role, email: user.email },
    };
  }

  static async refresh(token: string) {
    try {
      const payload = verifyRefreshToken(token);
      const user = await prisma.user.findUnique({ where: { id: payload.userId } });
      if (!user || !user.isActive) throw new Error();
      const accessToken = signAccessToken({ userId: user.id, role: user.role });
      return { accessToken };
    } catch {
      throw Object.assign(new Error('رمز التحديث غير صالح أو منتهي الصلاحية'), { statusCode: 401 });
    }
  }

  static async me(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, fullName: true, email: true, phone: true, role: true, isActive: true },
    });
    if (!user) throw Object.assign(new Error('المستخدم غير موجود'), { statusCode: 404 });
    return user;
  }
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, Eye, EyeOff } from 'lucide-react';
import { useLogin } from '../../hooks/useAuth';

export default function Login() {
  const { t } = useTranslation();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-800 to-surface-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-500/20 mb-4">
            <ShoppingCart className="h-8 w-8 text-primary-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">{t('appName')}</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-surface-900 mb-6 text-center">
            {t('loginTitle')}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">{t('email')}</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@supermarket.com"
                required
                dir="ltr"
              />
            </div>

            <div>
              <label className="label">{t('password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full text-lg"
              disabled={login.isPending}
            >
              {login.isPending ? 'جاري تسجيل الدخول...' : t('loginBtn')}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-surface-100">
            <p className="text-xs text-surface-400 text-center mb-3">حسابات تجريبية:</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-surface-500">
              <div className="p-2 bg-surface-50 rounded-lg">
                <p className="font-medium text-surface-700">مدير</p>
                <p className="dir-ltr">admin@supermarket.com</p>
              </div>
              <div className="p-2 bg-surface-50 rounded-lg">
                <p className="font-medium text-surface-700">موارد بشرية</p>
                <p className="dir-ltr">hr@supermarket.com</p>
              </div>
              <div className="p-2 bg-surface-50 rounded-lg">
                <p className="font-medium text-surface-700">مشرف</p>
                <p className="dir-ltr">supervisor@supermarket.com</p>
              </div>
              <div className="p-2 bg-surface-50 rounded-lg">
                <p className="font-medium text-surface-700">كاشير</p>
                <p className="dir-ltr">cashier1@supermarket.com</p>
              </div>
            </div>
            <p className="text-xs text-surface-400 text-center mt-2">كلمة المرور للجميع: 123456</p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTheme } from 'next-themes';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNotifications } from '@/components/NotificationProvider';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: any) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { addNotification } = useNotifications();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const url = isLogin
        ? '/auth/login'
        : '/auth/register';

      const body = isLogin
        ? { email, password }
        : { email, username, password };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Ошибка при авторизации');
      }

localStorage.setItem('auth_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      onSuccess(data.access_token, data.user);
      onClose();

addNotification({
        type: 'success',
        title: isLogin ? 'Вход выполнен' : 'Регистрация успешна',
        message: isLogin
          ? `Добро пожаловать, ${data.user.username}!`
          : `Аккаунт создан для ${data.user.username}`,
      });

setEmail('');
      setUsername('');
      setPassword('');
    } catch (err: any) {
      setError(err.message || t.authModal.errorOccurred);
      addNotification({
        type: 'error',
        title: isLogin ? t.authModal.loginError : t.authModal.registrationError,
        message: err.message || t.authModal.errorOccurred,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-full max-w-md rounded-lg shadow-xl bg-card border border-border">
        {}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg transition-colors hover:bg-muted"
        >
          <X className="w-5 h-5" />
        </button>

        {}
        <div className="p-6 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground">
            {isLogin ? t.auth.login : t.auth.register}
          </h2>
          <p className="text-sm mt-1 text-muted-foreground">
            {isLogin
              ? t.auth.loginToAccount
              : t.auth.createAccount}
          </p>
        </div>

        {}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500 rounded text-red-500 text-sm">
              {error}
            </div>
          )}

          {!isLogin && (
            <div>
              <Label htmlFor="username">{t.auth.username}</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                required
                disabled={loading}
              />
            </div>
          )}

          <div>
            <Label htmlFor="email">{t.auth.email}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              required
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="password">{t.auth.password}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t.auth.loading : (isLogin ? t.auth.loginButton : t.auth.registerButton)}
          </button>

          <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-sm text-primary hover:underline"
          >
            {isLogin
              ? t.auth.noAccount
              : t.auth.hasAccount}
          </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;

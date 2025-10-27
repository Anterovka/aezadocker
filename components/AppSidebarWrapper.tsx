'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/components/NotificationProvider';
import { useEffect } from 'react';

export function AppSidebarWrapper() {
  const { user, logout, login } = useAuth();
  const { addNotification } = useNotifications();

  useEffect(() => {
    const handleAuthSuccess = (event: any) => {
      const { token, userData } = event.detail;
      login(userData);
    };

    window.addEventListener('authSuccess', handleAuthSuccess);
    return () => window.removeEventListener('authSuccess', handleAuthSuccess);
  }, [login]);

  const handleLogin = () => {
    window.dispatchEvent(new CustomEvent('openAuthModal'));
  };

  const handleLogout = () => {
    logout();
    addNotification({
      type: 'info',
      title: 'Выход выполнен',
      message: 'Вы успешно вышли из системы',
    });
  };

  const handleLoadProject = (schema: string) => {
    window.dispatchEvent(new CustomEvent('loadProject', { detail: schema }));
  };

  const handleNewProject = () => {
    window.dispatchEvent(new CustomEvent('newProject'));
  };

  const handleExport = () => {
    window.dispatchEvent(new CustomEvent('exportProject'));
  };

  const handleSettings = () => {
    window.dispatchEvent(new CustomEvent('openSettings'));
  };

  return (
    <AppSidebar
      user={user}
      onLogin={handleLogin}
      onLogout={handleLogout}
      onLoadProject={handleLoadProject}
      onNewProject={handleNewProject}
      onExport={handleExport}
      onSettings={handleSettings}
    />
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { X, Grid3x3, Save, Languages, User, Trash2, LogOut } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { projectsApi } from '@/lib/projects';
import { useLanguage } from '@/contexts/LanguageContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  gridEnabled: boolean;
  setGridEnabled: (value: boolean) => void;
  gridSize: number;
  setGridSize: (value: number) => void;
  autoSave: boolean;
  setAutoSave: (value: boolean) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  gridEnabled,
  setGridEnabled,
  gridSize,
  setGridSize,
  autoSave,
  setAutoSave
}) => {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'general' | 'profile'>('general');

const [localGridEnabled, setLocalGridEnabled] = useState(gridEnabled);
  const [localGridSize, setLocalGridSize] = useState(gridSize);
  const [localAutoSave, setLocalAutoSave] = useState(autoSave);

  const [settings, setSettings] = useState({
    snapToGrid: true,
    showGridNumbers: false,
  });
  const [deletingProjects, setDeletingProjects] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  useEffect(() => {

    const savedSettings = localStorage.getItem('app_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({
          snapToGrid: parsed.snapToGrid ?? true,
          showGridNumbers: parsed.showGridNumbers ?? false,
        });
      } catch (err) {
        console.error('Ошибка при загрузке настроек:', err);
      }
    }
  }, []);

useEffect(() => {
    if (isOpen) {
      setLocalGridEnabled(gridEnabled);
      setLocalGridSize(gridSize);
      setLocalAutoSave(autoSave);
    }
  }, [isOpen, gridEnabled, gridSize, autoSave]);

  const handleSave = () => {

    setGridEnabled(localGridEnabled);
    setGridSize(localGridSize);
    setAutoSave(localAutoSave);

localStorage.setItem('gridEnabled', JSON.stringify(localGridEnabled));
    localStorage.setItem('gridSize', localGridSize.toString());
    localStorage.setItem('autoSave', JSON.stringify(localAutoSave));

localStorage.setItem('app_settings', JSON.stringify(settings));
    onClose();
  };

  const handleCancel = () => {

    setLocalGridEnabled(gridEnabled);
    setLocalGridSize(gridSize);
    setLocalAutoSave(autoSave);
    onClose();
  };

  const handleReset = () => {
    if (confirm(t.settings.reset + '?')) {
      setLocalGridEnabled(true);
      setLocalGridSize(20);
      setLocalAutoSave(false);

      const defaultSettings = {
        snapToGrid: true,
        showGridNumbers: false,
      };
      setSettings(defaultSettings);
      localStorage.setItem('app_settings', JSON.stringify(defaultSettings));
    }
  };

  const handleDeleteAllProjects = async () => {
    if (!confirm('Вы уверены, что хотите удалить ВСЕ проекты? Это действие нельзя отменить.')) {
      return;
    }

    setDeletingProjects(true);
    try {
      const allProjects = await projectsApi.getAll();
      await Promise.all(allProjects.map(project => projectsApi.delete(project.id)));
      alert('Все проекты успешно удалены');
    } catch (err: any) {
      alert('Ошибка при удалении проектов: ' + err.message);
    } finally {
      setDeletingProjects(false);
    }
  };

  const handleDeleteAccountClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmationText !== 'УДАЛИТЬ') {
      alert(t.settingsModal.invalidPhrase);
      return;
    }

    setDeletingAccount(true);
    try {

      const allProjects = await projectsApi.getAll();
      await Promise.all(allProjects.map(project => projectsApi.delete(project.id)));

const response = await fetch('/auth/account', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Ошибка при удалении аккаунта');
      }

logout();
      onClose();
      alert('Аккаунт успешно удален');
    } catch (err: any) {
      alert('Ошибка при удалении аккаунта: ' + err.message);
    } finally {
      setDeletingAccount(false);
      setShowDeleteConfirm(false);
      setDeleteConfirmationText('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-full max-w-2xl rounded-lg shadow-xl bg-card border border-border">
        {}
        <div className="p-6 border-b border-border">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-foreground">{t.settings.title}</h2>
            <button
              onClick={handleCancel}
              className="p-1 rounded-lg transition-colors hover:bg-muted"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('general')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'general'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              {t.settings.general}
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'profile'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              {t.settings.profile}
            </button>
          </div>
        </div>

        {}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {activeTab === 'general' ? (
            <div className="space-y-6">
              {}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Grid3x3 className="w-5 h-5" />
                <h3 className="text-lg font-semibold text-foreground">{t.settings.grid}</h3>
              </div>

              <div className="space-y-3 pl-7">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localGridEnabled}
                    onChange={(e) => setLocalGridEnabled(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span>{t.settings.showGrid}</span>
                </label>

                <div>
                  <Label>{t.settings.gridSize}</Label>
                  <Input
                    type="number"
                    value={localGridSize}
                    onChange={(e) => setLocalGridSize(parseInt(e.target.value) || 20)}
                    min="10"
                    max="100"
                  />
                </div>
              </div>
            </div>

            {}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Save className="w-5 h-5" />
                <h3 className="text-lg font-semibold text-foreground">{t.settings.save}</h3>
              </div>

              <div className="pl-7">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localAutoSave}
                    onChange={(e) => setLocalAutoSave(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span>{t.settings.autoSave}</span>
                </label>
              </div>
            </div>

            {}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Languages className="w-5 h-5" />
                <h3 className="text-lg font-semibold text-foreground">{t.settings.language}</h3>
              </div>

              <div className="pl-7">
                <div>
                  <Label>{t.settings.selectLanguage}</Label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as 'ru' | 'en')}
                    className="w-full px-3 py-2 rounded-lg border bg-background border-border text-foreground"
                  >
                    <option value="ru">Русский</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>
            </div>
          ) : (
            <div className="space-y-6">
              {}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <h3 className="text-lg font-semibold text-foreground">{t.settings.accountInfo}</h3>
                </div>

                <div className="pl-7 space-y-3">
                  <div>
                    <Label>Имя пользователя</Label>
                    <Input value={user?.username || ''} disabled className="bg-muted" />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input value={user?.email || ''} disabled className="bg-muted" />
                  </div>
                </div>
              </div>

              {}
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-lg font-semibold text-red-500">{t.settings.dangerZone}</h3>

                <div className="space-y-3">
                  <div className={`p-4 rounded-lg border border-red-500/20 ${
                    theme === 'dark' ? 'bg-red-500/10' : 'bg-red-50'
                  }`}>
                    <h4 className="font-medium mb-2">{t.settings.deleteAllProjects}</h4>
                    <p className={`text-sm mb-3 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Удалить все ваши сохраненные проекты. Это действие нельзя отменить.
                    </p>
                    <button
                      onClick={handleDeleteAllProjects}
                      disabled={deletingProjects}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      {deletingProjects ? '...' : t.settings.deleteAllProjects}
                    </button>
                  </div>

                  <div className={`p-4 rounded-lg border border-red-500/20 ${
                    theme === 'dark' ? 'bg-red-500/10' : 'bg-red-50'
                  }`}>
                    <h4 className="font-medium mb-2">{t.settings.logout}</h4>
                    <p className={`text-sm mb-3 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Завершить текущий сеанс. Данные не будут удалены.
                    </p>
                    <button
                      onClick={() => {
                        logout();
                        onClose();
                      }}
                      className="px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-500/10 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Выйти
                    </button>
                  </div>

                  <div className={`p-4 rounded-lg border border-red-500/20 ${
                    theme === 'dark' ? 'bg-red-500/10' : 'bg-red-50'
                  }`}>
                    <h4 className="font-medium mb-2">Удалить аккаунт</h4>
                    <p className={`text-sm mb-3 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Безвозвратно удалить ваш аккаунт и все данные. Это действие нельзя отменить.
                    </p>
                    <button
                      onClick={handleDeleteAccountClick}
                      disabled={deletingAccount}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t.settings.deleteAccount}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className={`w-full max-w-md p-6 rounded-lg ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className="text-xl font-bold mb-2 text-red-500">Удаление аккаунта</h3>
              <p className={`mb-4 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Это действие необратимо. Все ваши данные будут безвозвратно удалены.
              </p>
              <p className="mb-4 font-medium">
                Для подтверждения введите: <span className="text-red-500 font-bold">УДАЛИТЬ</span>
              </p>
              <Input
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder={t.settingsModal.confirmPhrasePlaceholder}
                className="mb-4"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmationText('');
                  }}
                  className="flex-1 py-2 px-4 border rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deletingAccount || deleteConfirmationText !== 'УДАЛИТЬ'}
                  className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deletingAccount ? 'Удаление...' : 'Удалить'}
                </button>
              </div>
            </div>
          </div>
        )}

        {}
        <div className="p-6 border-t border-border flex justify-between">
          <button
            onClick={handleReset}
            className="px-4 py-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
          >
            {t.settings.reset}
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
            >
                  {t.settings.cancel}
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {t.settings.saveButton}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

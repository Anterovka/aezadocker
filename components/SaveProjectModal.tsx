'use client';

import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { projectsApi } from '@/lib/projects';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';

interface SaveProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const SaveProjectModal: React.FC<SaveProjectModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!name.trim()) {
      setError(t.projects.enterProjectName);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Получаем схему проекта
      const schema = await new Promise<string>((resolve) => {
        const handler = (event: any) => {
          resolve(event.detail);
        };
        window.addEventListener('projectSchemaResponse', handler);
        window.dispatchEvent(new CustomEvent('requestProjectSchema'));
        
        setTimeout(() => {
          window.removeEventListener('projectSchemaResponse', handler);
          resolve('{"blocks":[],"connections":[]}');
        }, 1000);
      });

      const project = await projectsApi.create(name, description, schema);
      setName('');
      setDescription('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || t.projects.saveError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-full max-w-md rounded-lg shadow-xl bg-card border border-border">
        {/* Заголовок */}
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-2xl font-bold text-foreground">{t.projects.saveProject}</h2>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors ${
              theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Форма */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500 rounded text-red-500 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">{t.projects.projectName}</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.projects.enterName}
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t.projects.descriptionOptional}</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.projects.enterDescription}
              disabled={loading}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2 px-4 border rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              {t.projects.cancel}
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? t.projects.saving : t.projects.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaveProjectModal;


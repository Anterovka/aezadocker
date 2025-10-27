'use client';

import React, { useState, useEffect } from 'react';
import { X, Trash2, Download, Loader2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { projectsApi, Project } from '@/lib/projects';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadProject: (schema: string) => void;
}

const ProjectsModal: React.FC<ProjectsModalProps> = ({ isOpen, onClose, onLoadProject }) => {
  const { theme } = useTheme();
  const { isAuth } = useAuth();
  const { t } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');

  useEffect(() => {
    if (isOpen && isAuth) {
      loadProjects();
    }
  }, [isOpen, isAuth]);

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectsApi.getAll();
      setProjects(data);
    } catch (err: any) {
      setError(err.message || 'Ошибка при загрузке проектов');
    } finally {
      setLoading(false);
    }
  };

  const handleLoad = async (project: Project) => {
    try {
      onLoadProject(project.schema);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Ошибка при загрузке проекта');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот проект?')) return;

    try {
      await projectsApi.delete(id);
      await loadProjects();
    } catch (err: any) {
      setError(err.message || 'Ошибка при удалении проекта');
    }
  };

  const handleSaveProject = async () => {
    if (!projectName.trim()) {
      setError('Введите название проекта');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Отправляем событие для получения схемы из главного компонента
      const schema = await new Promise<string>((resolve) => {
        const handler = (event: any) => {
          resolve(event.detail);
        };
        window.addEventListener('projectSchemaResponse', handler);
        window.dispatchEvent(new CustomEvent('requestProjectSchema'));
        
        // Timeout на случай если схема не придет
        setTimeout(() => {
          window.removeEventListener('projectSchemaResponse', handler);
          resolve('{"blocks":[],"connections":[]}');
        }, 1000);
      });

      await projectsApi.create(projectName, projectDescription, schema);
      setShowSaveDialog(false);
      setProjectName('');
      setProjectDescription('');
      await loadProjects();
    } catch (err: any) {
      setError(err.message || 'Ошибка при сохранении проекта');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className={`relative w-full max-w-2xl rounded-lg shadow-xl ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Заголовок */}
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-2xl font-bold">Мои проекты</h2>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors ${
              theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Контент */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded text-red-500 text-sm">
              {error}
            </div>
          )}

          {/* Кнопка сохранения */}
          <div className="mb-4">
            <button
              onClick={() => setShowSaveDialog(true)}
              className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Сохранить текущий проект
            </button>
          </div>

          {/* Список проектов */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              У вас пока нет сохраненных проектов
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className={`p-4 rounded-lg border flex items-center justify-between ${
                    theme === 'dark' ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex-1">
                    <h3 className="font-medium">{project.name}</h3>
                    {project.description && (
                      <p className={`text-sm mt-1 ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {project.description}
                      </p>
                    )}
                    <p className={`text-xs mt-1 ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      {new Date(project.updatedAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleLoad(project)}
                      className="p-2 rounded hover:bg-gray-700 transition-colors"
                      title={t.projectsModal.load}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="p-2 rounded hover:bg-red-500/20 transition-colors text-red-500"
                      title={t.projectsModal.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Диалог сохранения */}
        {showSaveDialog && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className={`w-full max-w-md p-6 rounded-lg ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className="text-xl font-bold mb-4">Сохранить проект</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Название проекта</label>
                  <Input
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder={t.projectsModal.namePlaceholder}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Описание (необязательно)</label>
                  <Input
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder={t.projectsModal.descriptionPlaceholder}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowSaveDialog(false);
                      setProjectName('');
                      setProjectDescription('');
                    }}
                    className="flex-1 py-2 px-4 border rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handleSaveProject}
                    disabled={loading}
                    className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Сохранение...' : 'Сохранить'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsModal;


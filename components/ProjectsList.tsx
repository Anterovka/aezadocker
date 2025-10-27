'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, FileText, Loader2, Plus, Trash2, Save } from 'lucide-react';
import { useTheme } from 'next-themes';
import { projectsApi, Project } from '@/lib/projects';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';

interface ProjectsListProps {
  onLoadProject: (schema: string) => void;
  onNewProject: () => void;
  onSaveProject: () => void;
}

export function ProjectsList({ onLoadProject, onNewProject, onSaveProject }: ProjectsListProps) {
  const { theme } = useTheme();
  const { isAuth } = useAuth();
  const { t } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (expanded && isAuth) {
      loadProjects();
    }
  }, [expanded, isAuth]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await projectsApi.getAll();
      setProjects(data);
    } catch (err) {
      console.error('Ошибка при загрузке проектов:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLoad = async (project: Project) => {
    try {
      onLoadProject(project.schema);
    } catch (err) {
      console.error('Ошибка при загрузке проекта:', err);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t.projects.deleteThisProject)) return;

    try {
      await projectsApi.delete(id);
      await loadProjects();
    } catch (err) {
      console.error('Ошибка при удалении проекта:', err);
    }
  };

  if (!isAuth) return null;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={() => setExpanded(!expanded)}
          className="cursor-pointer"
        >
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          <FileText className="w-4 h-4" />
          <span>{t.projects.myProjects}</span>
          {projects.length > 0 && (
            <span className={`ml-auto text-xs ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              {projects.length}
            </span>
          )}
        </SidebarMenuButton>

        {expanded && (
          <SidebarMenuSub>
            {}
            <SidebarMenuSubItem>
              <SidebarMenuSubButton onClick={onSaveProject} className="cursor-pointer">
                <Save className="w-4 h-4" />
                <span>{t.projects.saveProject}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>

            {}
            <SidebarMenuSubItem>
              <SidebarMenuSubButton onClick={onNewProject} className="cursor-pointer">
                <Plus className="w-4 h-4" />
                <span>{t.projects.newProject}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>

            {}
            {loading ? (
              <SidebarMenuSubItem>
                <div className="flex items-center gap-2 px-2 py-1">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">{t.auth.loading}</span>
                </div>
              </SidebarMenuSubItem>
            ) : projects.length === 0 ? (
              <SidebarMenuSubItem>
                <div className={`px-2 py-1 text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {t.projects.noProjects}
                </div>
              </SidebarMenuSubItem>
            ) : (
              projects.map((project) => (
                <SidebarMenuSubItem key={project.id}>
                  <SidebarMenuSubButton
                    onClick={() => handleLoad(project)}
                    className="cursor-pointer group"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="flex-1 text-left truncate">{project.name}</span>
                    <button
                      onClick={(e) => handleDelete(project.id, e)}
                      className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-500/20 ${
                        theme === 'dark' ? 'text-red-400' : 'text-red-600'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))
            )}
          </SidebarMenuSub>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

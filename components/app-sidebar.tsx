"use client"

import { ChevronRight, CloudUpload, Layout, UserCheck, Component, Shield } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import { ProjectsList } from "@/components/ProjectsList"
import { useLanguage } from "@/contexts/LanguageContext"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user?: {
    id: number;
    username: string;
    email: string;
  } | null;
  onLogin?: () => void;
  onLogout?: () => void;
  onLoadProject?: (schema: string) => void;
  onNewProject?: () => void;
  onSaveProject?: () => void;
  onExport?: () => void;
  onSettings?: () => void;
}

export function AppSidebar({ user, onLogin, onLogout, onLoadProject, onNewProject, onExport, onSettings, ...props }: AppSidebarProps) {
  const { t, isLoaded } = useLanguage();

  const data = {
    navMain: [
      {
        title: t.appSidebar.newScheme,
        url: "#",
        icon: Layout,
        items: [],
        onClick: () => window.dispatchEvent(new CustomEvent('clearCanvas')),
      },
      {
        title: t.appSidebar.templates,
        url: "#",
        icon: Layout,
        items: [
          {
            title: t.appSidebar.basicArchitecture,
            url: "#",
          },
          {
            title: t.appSidebar.microservices,
            url: "#",
          },
          {
            title: "CI/CD Pipeline",
            url: "#",
          },
          {
            title: t.appSidebar.monitoring,
            url: "#",
          },
        ],
      },
      {
        title: t.appSidebar.myComponents,
        url: "/component",
        icon: Component,
        items: [],
      },
    ],
    navSecondary: [
      {
        title: "SourceCraft",
        url: "https://sourcecraft.dev/nextlevel/aezadocker",
        icon: CloudUpload,
      },
    ],
  };

const dynamicData = {
    navMain: [
      {
        title: isLoaded ? t?.sidebar?.newScheme : t.appSidebar.newScheme,
        url: "#",
        icon: Layout,
        items: [],
        onClick: () => {
          if (confirm(t?.common?.confirmNewScheme || 'Вы уверены, что хотите создать новую схему? Все несохраненные изменения будут потеряны.')) {
            window.dispatchEvent(new CustomEvent('clearCanvas'));
          }
        },
      },
      {
        title: isLoaded ? t?.sidebar?.templates : t.appSidebar.templates,
        url: "#",
        icon: Layout,
        items: [
          {
            title: isLoaded ? t?.sidebar?.basicArchitecture : t.appSidebar.basicArchitecture,
            url: "#",
            onClick: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'basicArchitecture' } })),
          },
          {
            title: isLoaded ? t?.sidebar?.microservices : t.appSidebar.microservices,
            url: "#",
            onClick: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'microservices' } })),
          },
          {
            title: "CI/CD Pipeline",
            url: "#",
            onClick: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'cicdPipeline' } })),
          },
          {
            title: isLoaded ? t?.sidebar?.monitoring : t.appSidebar.monitoring,
            url: "#",
            onClick: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'monitoring' } })),
          },
        ],
      },

      ...(user ? [{
        title: isLoaded ? t?.sidebar?.myComponents : t.appSidebar.myComponents,
        url: "/component",
        icon: Component,
        items: [],
      }] : []),
    ],
    navSecondary: [
      ...data.navSecondary,

      ...(user && (user.username === 'admin' || user.email === 'admin@aeza.com') ? [{
        title: t.appSidebar.adminPanel,
        url: "/admin",
        icon: Shield,
      }] : []),
    ],
  };

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarContent>
        <NavMain items={dynamicData.navMain} />
        <ProjectsList
          onLoadProject={onLoadProject || (() => {})}
          onNewProject={onNewProject || (() => {})}
          onSaveProject={() => {
            if (!user) {
              window.dispatchEvent(new CustomEvent('openAuthModal'));
            } else {
              window.dispatchEvent(new CustomEvent('saveProject'));
            }
          }}
        />
        <NavSecondary items={dynamicData.navSecondary} className="mt-auto" />
      </SidebarContent>

      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: user.username,
              email: user.email,
              avatar: null as any
            }}
            onLogout={onLogout}
            onExport={onExport}
            onSettings={onSettings}
          />
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={onLogin} className="cursor-pointer">
                <UserCheck className="size-4" />
                <span>{isLoaded ? t.sidebar?.login || 'Войти' : 'Войти'}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
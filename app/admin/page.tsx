"use client"

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  Users,
  Component,
  Database,
  BarChart3,
  Shield,
  Activity,
  TrendingUp,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  X
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface AdminStats {
  totalUsers: number;
  totalComponents: number;
  totalProjects: number;
  activeUsers: number;
}

interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
  componentsCount: number;
  projectsCount: number;
}

interface Component {
  id: number;
  name: string;
  description?: string;
  category: string;
  createdAt: string;
  blocks?: any[];
  connections?: any[];
  user: {
    id: number;
    username: string;
  };
}

export default function AdminPage() {
  const { user, isAuth, isLoading } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalComponents: 0,
    totalProjects: 0,
    activeUsers: 0
  });
  const [users, setUsers] = useState<User[]>([]);
  const [components, setComponents] = useState<Component[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);
  const [showComponentModal, setShowComponentModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);

const isAdmin = user?.username === 'admin' || user?.email === 'admin@aeza.com';

  useEffect(() => {

    if (isLoading) return;

    if (!isAuth) {
      window.location.href = '/';
      return;
    }

    if (user && !isAdmin) {
      window.location.href = '/';
      return;
    }

    if (isAuth && isAdmin) {
      loadAdminData();
    }
  }, [isAuth, user, isAdmin, isLoading]);

useEffect(() => {
    if (isAuth && isAdmin) {
      loadAdminData();
    }
  }, [isAuth, isAdmin]);

  const loadAdminData = async () => {
    try {
      setLoading(true);

const statsResponse = await fetch('/admin/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

const usersResponse = await fetch('/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData);
      }

const componentsResponse = await fetch('/admin/components', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (componentsResponse.ok) {
        const componentsData = await componentsResponse.json();
        setComponents(componentsData);
      }

const projectsResponse = await fetch('/admin/projects', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json();
        setProjects(projectsData);
      } else {

        const fallbackResponse = await fetch('/projects', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          },
        });

        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          setProjects(fallbackData);
        }
      }

    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (userId: number, action: 'activate' | 'deactivate' | 'delete') => {
    try {
      const response = await fetch(`/admin/users/${userId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (response.ok) {
        await loadAdminData();
      }
    } catch (error) {
      console.error(`Error ${action} user:`, error);
    }
  };

  const handleComponentAction = async (componentId: number, action: 'delete') => {
    try {
      const response = await fetch(`/admin/components/${componentId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (response.ok) {
        await loadAdminData();
      }
    } catch (error) {
      console.error(`Error ${action} component:`, error);
    }
  };

  const handleViewComponent = (component: Component) => {
    setSelectedComponent(component);
    setShowComponentModal(true);
  };

  const handleViewProject = (project: any) => {
    setSelectedProject(project);
    setShowProjectModal(true);
  };

  const exportUsersData = () => {
    const csvContent = [
      ['ID', 'Username', 'Email', 'Created At', 'Last Login', 'Is Active', 'Components Count', 'Projects Count'],
      ...users.map(user => [
        user.id,
        user.username,
        user.email,
        new Date(user.createdAt).toLocaleDateString(),
        user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never',
        user.isActive ? 'Yes' : 'No',
        user.componentsCount || 0,
        user.projectsCount || 0
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `users_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>{t.admin.checkingAccess}</p>
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              {t.admin.accessDenied}
            </CardTitle>
            <CardDescription>
              {t.admin.noAccessMessage}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = '/'} className="w-full">
              {t.admin.returnHome}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user && !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              {t.admin.accessDenied}
            </CardTitle>
            <CardDescription>
              {t.admin.noAccessMessage}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = '/'} className="w-full">
              {t.admin.returnHome}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>{t.admin.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      {}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t.admin.title}</h1>
          <p className="text-muted-foreground text-sm md:text-base">{t.admin.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Shield className="w-3 h-3" />
            {t.admin.adminRole}
          </Badge>
        </div>
      </div>

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.admin.totalUsers}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">{stats.activeUsers}</span> {t.admin.activeUsers}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.admin.components}</CardTitle>
            <Component className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalComponents}</div>
            <p className="text-xs text-muted-foreground">
              {t.admin.userComponents}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.admin.projects}</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              {t.admin.savedSchemes}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.admin.activity}</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsers}</div>
            <p className="text-xs text-muted-foreground">
              {t.admin.onlineUsers}
            </p>
          </CardContent>
        </Card>
      </div>

      {}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mobile-tabs">
          <TabsTrigger value="overview" className="mobile-tab">{t.admin.overview}</TabsTrigger>
          <TabsTrigger value="users" className="mobile-tab">{t.admin.users}</TabsTrigger>
          <TabsTrigger value="components" className="mobile-tab">{t.admin.componentsTab}</TabsTrigger>
          <TabsTrigger value="projects" className="mobile-tab">{t.admin.projectsTab}</TabsTrigger>
        </TabsList>

        {}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5" />
                  {t.admin.recentUsers}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {users.slice(0, 5).map((user) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium">
                            {user.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{user.username}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <Badge variant={user.isActive ? "default" : "secondary"}>
                        {user.isActive ? t.admin.active : t.admin.inactive}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  {t.admin.popularComponents}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {components.slice(0, 5).map((component) => (
                    <div key={component.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Component className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{component.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {component.user.username}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">{component.category}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t.admin.userManagement}</CardTitle>
                  <CardDescription>
                    {t.admin.userManagementDescription}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportUsersData()}
                >
                  <Database className="w-4 h-4 mr-2" />
                  {t.admin.export}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-medium">
                          {user.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{user.username}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.admin.registration}: {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={user.isActive ? "default" : "secondary"}>
                        {user.isActive ? t.admin.active : t.admin.inactive}
                      </Badge>
                      <div className="text-sm text-muted-foreground">
                        {user.componentsCount} {t.admin.componentsCount}, {user.projectsCount} {t.admin.projectsCount}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem
                            onClick={() => handleUserAction(user.id, user.isActive ? 'deactivate' : 'activate')}
                          >
                            {user.isActive ? t.admin.deactivate : t.admin.activate}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleUserAction(user.id, 'delete')}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t.admin.deleteButton}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {}
        <TabsContent value="components" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.admin.componentManagement}</CardTitle>
              <CardDescription>
                {t.admin.componentManagementDescription}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {components.map((component) => (
                  <div key={component.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Component className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{component.name}</p>
                        <p className="text-sm text-muted-foreground">{component.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.admin.authorLabel}: {component.user.username} • {new Date(component.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{component.category}</Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleViewComponent(component)}>
                            <Eye className="w-4 h-4 mr-2" />
                            {t.admin.view}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleComponentAction(component.id, 'delete')}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t.admin.deleteButton}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {}
        <TabsContent value="projects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.admin.projectManagement}</CardTitle>
              <CardDescription>
                {t.admin.projectManagementDescription}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-medium">
                          {(project.name || project.title || 'П').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{project.name || project.title || `${t.admin.project} #${project.id}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {t.admin.authorLabel}: {project.user?.username || project.userId || t.admin.unknown}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t.admin.created}: {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : t.admin.unknown}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {project.blocks?.length || project.data?.blocks?.length || 0} {t.admin.blocks}
                      </Badge>
                      <Badge variant="secondary">
                        ID: {project.id}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleViewProject(project)}>
                            <Eye className="w-4 h-4 mr-2" />
                            {t.admin.view}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t.admin.deleteButton}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
                {projects.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    {t.admin.noProjectsFound}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {}
      {showComponentModal && selectedComponent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-4 md:p-6 max-w-2xl w-full mx-2 md:mx-4 max-h-[80vh] overflow-y-auto mobile-modal">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{t.admin.viewComponent}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowComponentModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">{t.admin.basicInfo}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.name}</p>
                    <p className="font-medium">{selectedComponent.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.category}</p>
                    <p className="font-medium">{selectedComponent.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.author}</p>
                    <p className="font-medium">{selectedComponent.user.username}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.creationDate}</p>
                    <p className="font-medium">{new Date(selectedComponent.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {selectedComponent.description && (
                <div>
                  <h4 className="font-medium mb-2">{t.admin.descriptionLabel}</h4>
                  <p className="text-sm">{selectedComponent.description}</p>
                </div>
              )}

              <div>
                <h4 className="font-medium mb-2">{t.admin.componentStructure}</h4>
                <div className="bg-muted p-4 rounded-lg">
                  <pre className="text-xs overflow-x-auto">
                    {JSON.stringify({
                      blocks: selectedComponent.blocks,
                      connections: selectedComponent.connections
                    }, null, 2)}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowComponentModal(false)}
              >
                {t.admin.close}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  handleComponentAction(selectedComponent.id, 'delete');
                  setShowComponentModal(false);
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Удалить
              </Button>
            </div>
          </div>
        </div>
      )}

      {}
      {showProjectModal && selectedProject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-4 md:p-6 max-w-2xl w-full mx-2 md:mx-4 max-h-[80vh] overflow-y-auto mobile-modal">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{t.admin.viewProject}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProjectModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">{t.admin.basicInfo}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.name}</p>
                    <p className="font-medium">{selectedProject.name || selectedProject.title || `${t.admin.project} #${selectedProject.id}`}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">ID</p>
                    <p className="font-medium">{selectedProject.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.author}</p>
                    <p className="font-medium">{selectedProject.user?.username || selectedProject.userId || t.admin.unknown}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.creationDate}</p>
                    <p className="font-medium">{selectedProject.createdAt ? new Date(selectedProject.createdAt).toLocaleDateString() : t.admin.unknown}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">{t.admin.statistics}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.blocksCount}</p>
                    <p className="font-medium">{selectedProject.blocks?.length || selectedProject.data?.blocks?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.admin.connectionsCount}</p>
                    <p className="font-medium">{selectedProject.connections?.length || selectedProject.data?.connections?.length || 0}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">{t.admin.projectStructure}</h4>
                <div className="bg-muted p-4 rounded-lg max-h-60 overflow-y-auto">
                  <pre className="text-xs overflow-x-auto">
                    {JSON.stringify(selectedProject.data || selectedProject, null, 2)}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowProjectModal(false)}
              >
                {t.admin.close}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

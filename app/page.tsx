"use client"
import '@/lib/konva-fix'; // Исправление проблемы с множественными экземплярами Konva
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Stage, Layer, Line, Rect, Text, Circle, Transformer, Group, Arrow, Shape } from 'react-konva';
import { 
  Trash, Link2, Download, Upload, Server, Box, Settings, Network, Scale, Shield, Database,
  Activity, HardDrive, Layers, MessageSquare, GitBranch, Lock, RouterIcon, UserCheck,
  FolderArchive, FileText, Package, Cloud, Workflow, Cpu, Zap, Radio,
  Building2, Factory, Settings2, Bug, Search, BarChart3, Terminal, Container, Library,
  ShieldCheck, Loader2, ChevronDown, ChevronRight, Undo2, Redo2, Trash2, 
  Minus, Plus, Monitor, Wrench, Cog, Eye, ChevronUp, ChevronLeft, 
  Menu, X, Save, FolderOpen, FolderPlus, Component
} from "lucide-react"
import { useTheme } from "next-themes"
import { Input } from "@/components/ui/input"
import BlockPropertiesPanel from "@/components/BlockPropertiesPanel"
import ExportModal from "@/components/ExportModal"
import ImportModal from "@/components/ImportModal"
import SchemaValidator from "@/components/SchemaValidator"
import Preloader from "@/components/Preloader"
import AuthModal from "@/components/AuthModal"
import ProjectsModal from "@/components/ProjectsModal"
import SaveProjectModal from "@/components/SaveProjectModal"
import SettingsModal from "@/components/SettingsModal"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import ConfirmModal from "@/components/ConfirmModal"
import ValidationModal from "@/components/ValidationModal"
import { QuickAccess } from "@/components/QuickAccess"
import { MobileToolbar } from "@/components/MobileToolbar"
import { MobilePropertiesPanel } from "@/components/MobilePropertiesPanel"
import { MobileNavigation } from "@/components/MobileNavigation"
import { MobileRestriction } from "@/components/MobileRestriction"
import { validateSchema, ValidationResult } from "@/lib/schemaValidator"
import { useIsMobile } from "@/hooks/use-mobile"   

type Point = {
  x: number;
  y: number;
};

type BlockType = 'process' | 'condition' | 'start_end' | 'input_output' | 'server' | 'container' | 'service' | 'network' | 'load-balancer' | 'firewall' | 'database' | 'monitoring' | 'object-storage' | 'cache' | 'message-queue' | 'cicd' | 'secrets' | 'api-gateway' | 'classifier' | 'volume' | 'config' | 'registry' | 'stack' | 'worker' | 'manager' | 'proxy' | 'logging' | 'tracing' | 'custom_component';

interface BlockProperties {
  // Server properties
  cpu?: number;
  memory?: number;
  storage?: number;
  os?: string;
  ip?: string;
  
  // Container properties
  image?: string;
  ports?: number[];
  environment?: Record<string, string>;
  volumes?: string[];
  privileged?: boolean;
  readOnly?: boolean;
  user?: string;
  networkMode?: string;
  encrypted?: boolean;
  isolated?: boolean;
  backup?: boolean;
  logging?: boolean;
  dropByDefault?: boolean;
  stateful?: boolean;
  logLevel?: string;
  sslTermination?: boolean;
  healthCheck?: boolean;
  stickySessions?: boolean;
  timeout?: number;
  maxConnections?: number;
  
  // Network properties
  subnet?: string;
  gateway?: string;
  driver?: string;
  
  // Database properties
  engine?: string;
  version?: string;
  
  // Load balancer properties
  algorithm?: string;
  
  // Firewall properties
  rules?: string[];
}

export interface Block {
  id: string;
  type: BlockType;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  isSelected: boolean;
  fontSize: number;
  color?: string; // Кастомный цвет блока
  properties?: BlockProperties;
  componentId?: number; // ID пользовательского компонента
  component?: any; // Данные пользовательского компонента
}

interface HistoryState {
  blocks: Block[];
  connections: Connection[];
}

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
}

interface DraggableTool {
  type: BlockType | string; // Разрешаем строки для пользовательских компонентов
  text: string;
  description: string;
  icon: React.ComponentType<any>;
  category?: 'flowchart' | 'compute' | 'network' | 'storage' | 'security' | 'monitoring' | 'cache' | 'integration' | 'devops' | 'docker' | 'orchestration' | 'observability' | 'custom';
  color?: string;
  component?: any; // Данные пользовательского компонента
}

export default function Home() {
  const { theme, resolvedTheme } = useTheme();
  const { user, isAuth, login, logout } = useAuth();
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const currentTheme = mounted ? (resolvedTheme || theme || 'light') : 'light';
  const [scale, setScale] = useState(5);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Point>({ x: 0, y: 0 });
  const [mousePosition, setMousePosition] = useState<Point>({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [selectedTool, setSelectedTool] = useState<BlockType | string | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);
  const [copiedBlocks, setCopiedBlocks] = useState<Block[]>([]);
  const [pasteOffset, setPasteOffset] = useState({ x: 20, y: 20 });
  const [showCopyNotification, setShowCopyNotification] = useState(false);
  const [showPastePreview, setShowPastePreview] = useState(false);
  const [isDraggingFromMenu, setIsDraggingFromMenu] = useState(false);
  const [dragPreview, setDragPreview] = useState<{ type: BlockType | string; x: number; y: number } | null>(null);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStart, setConnectionStart] = useState<string | null>(null);
  const [tempConnectionEnd, setTempConnectionEnd] = useState<Point | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editText, setEditText] = useState<string>('');
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null); // Добавил для отслеживания перетаскивания
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    compute: false,
    network: false,
    storage: false,
    security: false,
    monitoring: false,
    cache: false,
    integration: false,
    devops: false,
    docker: false,
    orchestration: false,
    observability: false
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showPropertiesPanel, setShowPropertiesPanel] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showValidator, setShowValidator] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProjectsModal, setShowProjectsModal] = useState(false);
  const [showSaveProjectModal, setShowSaveProjectModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  
  // Мобильные состояния
  const [showMobileProperties, setShowMobileProperties] = useState(false);
  
  // Пользовательские компоненты
  const [userComponents, setUserComponents] = useState<any[]>([]);
  const [loadingComponents, setLoadingComponents] = useState(false);
  
  // Настройки
  const [gridEnabled, setGridEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gridEnabled');
      return saved ? JSON.parse(saved) : true;
    }
    return true;
  });
  const [gridSize, setGridSize] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gridSize');
      return saved ? parseInt(saved) : 20;
    }
    return 20;
  });
  const [autoSave, setAutoSave] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('autoSave');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });
  
  // История для undo/redo (только блоки)
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Список доступных инструментов
  const draggableTools: DraggableTool[] = [
    // Инфраструктура - Compute
    {
      type: 'server',
      text: 'Server',
      description: 'Virtual Server',
      icon: Server,
      category: 'compute',
      color: '#3B82F6'
    },
    {
      type: 'container',
      text: 'Container',
      description: 'Docker Container',
      icon: Box,
      category: 'compute',
      color: '#10B981'
    },
    {
      type: 'service',
      text: 'Service',
      description: 'Microservice',
      icon: Settings,
      category: 'compute',
      color: '#8B5CF6'
    },
    // Network
    {
      type: 'network',
      text: 'Network',
      description: 'Docker Network',
      icon: Network,
      category: 'network',
      color: '#F59E0B'
    },
    {
      type: 'load-balancer',
      text: 'Load Balancer',
      description: 'Traefik / Nginx',
      icon: Scale,
      category: 'network',
      color: '#EF4444'
    },
    {
      type: 'api-gateway',
      text: 'API Gateway',
      description: 'Kong / Kong',
      icon: RouterIcon,
      category: 'network',
      color: '#EC4899'
    },
    // Security
    {
      type: 'firewall',
      text: 'Firewall',
      description: 'Security Rule',
      icon: Shield,
      category: 'security',
      color: '#DC2626'
    },
    {
      type: 'secrets',
      text: 'Secrets',
      description: 'Docker Secrets',
      icon: Lock,
      category: 'security',
      color: '#991B1B'
    },
    {
      type: 'classifier',
      text: 'Classifier',
      description: 'Access Control',
      icon: UserCheck,
      category: 'security',
      color: '#7C2D12'
    },
    // Storage
    {
      type: 'database',
      text: 'Database',
      description: 'PostgreSQL / MySQL',
      icon: Database,
      category: 'storage',
      color: '#059669'
    },
    {
      type: 'object-storage',
      text: 'Object Storage',
      description: 'MinIO / S3',
      icon: HardDrive,
      category: 'storage',
      color: '#047857'
    },
    // Monitoring
    {
      type: 'monitoring',
      text: 'Monitoring',
      description: 'Prometheus',
      icon: Activity,
      category: 'monitoring',
      color: '#7C3AED'
    },
    // Cache
    {
      type: 'cache',
      text: 'Cache',
      description: 'Redis',
      icon: Layers,
      category: 'cache',
      color: '#DC2626'
    },
    // Integration
    {
      type: 'message-queue',
      text: 'Message Queue',
      description: 'RabbitMQ',
      icon: MessageSquare,
      category: 'integration',
      color: '#0284C7'
    },
    // DevOps
    {
      type: 'cicd',
      text: 'CI/CD Pipeline',
      description: 'Jenkins / GitLab CI',
      icon: GitBranch,
      category: 'devops',
      color: '#14B8A6'
    },
    // Docker
    {
      type: 'volume',
      text: 'Volume',
      description: 'Docker Volume',
      icon: FolderArchive,
      category: 'docker',
      color: '#6366F1'
    },
    {
      type: 'config',
      text: 'Config',
      description: 'Docker Config',
      icon: FileText,
      category: 'docker',
      color: '#8B5CF6'
    },
    {
      type: 'registry',
      text: 'Registry',
      description: 'Docker Registry',
      icon: Library,
      category: 'docker',
      color: '#0EA5E9'
    },
    {
      type: 'stack',
      text: 'Stack',
      description: 'Docker Stack',
      icon: Package,
      category: 'docker',
      color: '#06B6D4'
    },
    // Orchestration
    {
      type: 'manager',
      text: 'Manager',
      description: 'Swarm Manager',
      icon: Building2,
      category: 'orchestration',
      color: '#3B82F6'
    },
    {
      type: 'worker',
      text: 'Worker',
      description: 'Swarm Worker',
      icon: Factory,
      category: 'orchestration',
      color: '#10B981'
    },
    {
      type: 'proxy',
      text: 'Proxy',
      description: 'Nginx / Traefik',
      icon: Radio,
      category: 'orchestration',
      color: '#F59E0B'
    },
    // Observability
    {
      type: 'logging',
      text: 'Logging',
      description: 'Elasticsearch',
      icon: Search,
      category: 'observability',
      color: '#EC4899'
    },
    {
      type: 'tracing',
      text: 'Tracing',
      description: 'Jaeger',
      icon: BarChart3,
      category: 'observability',
      color: '#8B5CF6'
    }
  ];

  // Сохранение состояния блоков в историю
  const saveToHistory = useCallback((newBlocks: Block[], newConnections?: Connection[]) => {
    setHistory((currentHistory) => {
      const newHistory = currentHistory.slice(0, historyIndex + 1);
      newHistory.push({
        blocks: JSON.parse(JSON.stringify(newBlocks)),
        connections: JSON.parse(JSON.stringify(newConnections || connections))
      });
      setHistoryIndex(newHistory.length - 1);
      return newHistory;
    });
  }, [historyIndex, connections]);

  // Undo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistory((currentHistory) => {
        const state = currentHistory[newIndex];
        setBlocks(JSON.parse(JSON.stringify(state.blocks)));
        setConnections(JSON.parse(JSON.stringify(state.connections)));
        setHistoryIndex(newIndex);
        setSelectedBlockId(null);
        setSelectedBlockIds([]);
        setShowPropertiesPanel(false);
        return currentHistory;
      });
    }
  }, [historyIndex]);

  // Redo
  const redo = useCallback(() => {
    setHistory((currentHistory) => {
      if (historyIndex < currentHistory.length - 1) {
        const newIndex = historyIndex + 1;
        const state = currentHistory[newIndex];
        setBlocks(JSON.parse(JSON.stringify(state.blocks)));
        setConnections(JSON.parse(JSON.stringify(state.connections)));
        setHistoryIndex(newIndex);
        setSelectedBlockId(null);
        setSelectedBlockIds([]);
        setShowPropertiesPanel(false);
      }
      return currentHistory;
    });
  }, [historyIndex]);

  // Удаление выбранных блоков
  const deleteSelectedBlocks = useCallback(() => {
    if (selectedBlockIds.length > 0) {
      const newBlocks = blocks.filter(block => !selectedBlockIds.includes(block.id));
      const newConnections = connections.filter(
        conn => !selectedBlockIds.includes(conn.sourceId) && !selectedBlockIds.includes(conn.targetId)
      );
      setBlocks(newBlocks);
      setConnections(newConnections);
      setSelectedBlockIds([]);
      setSelectedBlockId(null);
      setShowPropertiesPanel(false);
      saveToHistory(newBlocks, newConnections);
    } else if (selectedBlockId) {
      const newBlocks = blocks.filter(block => block.id !== selectedBlockId);
      const newConnections = connections.filter(
        conn => conn.sourceId !== selectedBlockId && conn.targetId !== selectedBlockId
      );
      setBlocks(newBlocks);
      setConnections(newConnections);
      setSelectedBlockId(null);
      setShowPropertiesPanel(false);
      saveToHistory(newBlocks, newConnections);
    }
  }, [selectedBlockIds, selectedBlockId, blocks, connections, saveToHistory]);

  // Копирование выбранных блоков
  const copySelectedBlocks = useCallback(() => {
    let blocksToCopy: Block[] = [];
    
    if (selectedBlockIds.length > 0) {
      blocksToCopy = blocks.filter(block => selectedBlockIds.includes(block.id));
    } else if (selectedBlockId) {
      const block = blocks.find(block => block.id === selectedBlockId);
      if (block) {
        blocksToCopy = [block];
      }
    }
    
    if (blocksToCopy.length > 0) {
      setCopiedBlocks(blocksToCopy);
      setShowCopyNotification(true);
      // Скрываем уведомление через 2 секунды
      setTimeout(() => setShowCopyNotification(false), 2000);
      console.log(`Скопировано ${blocksToCopy.length} блоков`);
    }
  }, [selectedBlockIds, selectedBlockId, blocks]);

  // Показываем превью вставки при движении мыши, если есть скопированные блоки
  useEffect(() => {
    if (copiedBlocks.length > 0) {
      setShowPastePreview(true);
    } else {
      setShowPastePreview(false);
    }
  }, [copiedBlocks]);

  // Определение темы после монтирования и загрузка приложения
  useEffect(() => {
    setMounted(true);
    
    // Симуляция загрузки приложения
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000); // 1 секунда для демонстрации
    
    return () => clearTimeout(timer);
  }, []);

  // Загрузка пользовательских компонентов при изменении авторизации
  useEffect(() => {
    loadUserComponents();
  }, [isAuth]);

  // Обработка событий из sidebar
  useEffect(() => {
    const handleOpenAuthModal = () => {
      setShowAuthModal(true);
    };

    const handleSaveProject = () => {
      // Валидируем схему перед сохранением
      const validation = validateSchema(blocks, connections);
      setValidationResult(validation);
      
      if (validation.isValid) {
        // Если схема валидна, открываем модальное окно сохранения
        setShowSaveProjectModal(true);
      } else {
        // Если есть ошибки, показываем модальное окно валидации
        setShowValidationModal(true);
      }
    };


    const handleLoadProject = (event: any) => {
      const schema = event.detail;
      try {
        const data = JSON.parse(schema);
        if (data.blocks) setBlocks(data.blocks);
        if (data.connections) setConnections(data.connections);
        
        // Центрируем камеру на загруженном проекте
        setTimeout(() => {
          centerCameraOnBlocks();
        }, 100);
      } catch (err) {
        console.error('Ошибка при загрузке проекта:', err);
      }
    };

  const handleNewProject = () => {
    setConfirmAction(() => () => {
      setBlocks([]);
      setConnections([]);
      setSelectedBlockId(null);
      setSelectedBlockIds([]);
    });
    setShowConfirmModal(true);
  };

    const handleExportProject = () => {
      setShowExportModal(true);
    };

    const handleRequestProjectSchema = () => {
      const schema = JSON.stringify({ blocks, connections });
      window.dispatchEvent(new CustomEvent('projectSchemaResponse', { detail: schema }));
    };

    const handleLoadTemplate = (event: CustomEvent) => {
      const templateName = event.detail.templateName;
      handleTemplateLoad(templateName);
    };

    const handleClearCanvas = () => {
      setBlocks([]);
      setConnections([]);
      setSelectedBlockId(null);
      setSelectedBlockIds([]);
      setEditingBlockId(null);
      setEditText('');
    };

    const handleOpenSettings = () => {
      setShowSettingsModal(true);
    };

    const handleComponentUpdated = () => {
      loadUserComponents();
    };

    window.addEventListener('openAuthModal', handleOpenAuthModal);
    window.addEventListener('saveProject', handleSaveProject);
    window.addEventListener('loadProject', handleLoadProject);
    window.addEventListener('newProject', handleNewProject);
    window.addEventListener('exportProject', handleExportProject);
    window.addEventListener('openSettings', handleOpenSettings);
    window.addEventListener('requestProjectSchema', handleRequestProjectSchema);
    window.addEventListener('loadTemplate', handleLoadTemplate as EventListener);
    window.addEventListener('clearCanvas', handleClearCanvas);
    window.addEventListener('componentUpdated', handleComponentUpdated);
    
    return () => {
      window.removeEventListener('openAuthModal', handleOpenAuthModal);
      window.removeEventListener('saveProject', handleSaveProject);
      window.removeEventListener('loadProject', handleLoadProject);
      window.removeEventListener('newProject', handleNewProject);
      window.removeEventListener('exportProject', handleExportProject);
      window.removeEventListener('openSettings', handleOpenSettings);
      window.removeEventListener('requestProjectSchema', handleRequestProjectSchema);
      window.removeEventListener('loadTemplate', handleLoadTemplate as EventListener);
      window.removeEventListener('clearCanvas', handleClearCanvas);
      window.removeEventListener('componentUpdated', handleComponentUpdated);
    };
  }, [blocks, connections]);

  // Функция импорта проекта
  const handleImportProject = (importedBlocks: any[], importedConnections: any[]) => {
    console.log('Importing blocks:', importedBlocks);
    console.log('Importing connections:', importedConnections);
    
    // Преобразуем импортированные блоки в формат приложения
    const convertedBlocks: Block[] = importedBlocks.map(block => ({
      ...block,
      isSelected: false,
      fontSize: 12,
      type: block.type as BlockType,
      properties: block.properties || {}
    }));
    
    // Преобразуем соединения
    const convertedConnections: Connection[] = importedConnections.map(conn => ({
      id: conn.id,
      sourceId: conn.sourceId || conn.source,
      targetId: conn.targetId || conn.target
    }));
    
    console.log('Converted blocks:', convertedBlocks);
    console.log('Converted connections:', convertedConnections);
    
    setBlocks(convertedBlocks);
    setConnections(convertedConnections);
    setSelectedBlockId(null);
    setSelectedBlockIds([]);
    
    // Центрируем камеру на импортированном проекте
    setTimeout(() => {
      centerCameraOnBlocks();
    }, 100);
  };

  // Автосохранение
  useEffect(() => {
    if (autoSave && blocks.length > 0) {
      const timer = setTimeout(() => {
        localStorage.setItem('autoSaveData', JSON.stringify({ blocks, connections }));
      }, 60000); // Сохраняем каждую минуту
      
      return () => clearTimeout(timer);
    }
  }, [blocks, connections, autoSave]);

  // Принудительное обновление иконок во время перетаскивания
  const [forceUpdate, setForceUpdate] = useState(0);
  useEffect(() => {
    if (draggingBlockId) {
      const interval = setInterval(() => {
        setForceUpdate(prev => prev + 1);
      }, 16); // ~60 FPS
      
      return () => clearInterval(interval);
    }
  }, [draggingBlockId]);

  // Инициализация размеров и центрирование
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        setStageSize({ width, height });
        
        setOffset({
          x: width / 2,
          y: height / 2
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    
    return () => {
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Сохранение начального состояния
  useEffect(() => {
    if (history.length === 0 && blocks.length === 0) {
      saveToHistory([], []);
    }
  }, [blocks.length, history.length]);

  // Глобальный обработчик drag для отслеживания движения мыши во время перетаскивания
  useEffect(() => {
    const handleGlobalDrag = (e: DragEvent) => {
      if (!isDraggingFromMenu) return;
      
      const container = containerRef.current;
      if (!container) return;
      
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const worldCoords = getWorldCoordinates(x, y);
      
      // Используем функциональное обновление состояния
      setDragPreview(prev => {
        if (!prev) return null;
        return {
          ...prev,
          x: worldCoords.x,
          y: worldCoords.y
        };
      });
    };

    if (isDraggingFromMenu) {
      document.addEventListener('dragover', handleGlobalDrag);
    }

    return () => {
      document.removeEventListener('dragover', handleGlobalDrag);
    };
  }, [isDraggingFromMenu]);

  // Фокус на input при начале редактирования
  useEffect(() => {
    if (editingBlockId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingBlockId]);

  // Обновление трансформера при выборе блоков
  useEffect(() => {
    if (transformerRef.current) {
      const stage = stageRef.current;
      const nodes: any[] = [];
      
      // Добавляем узлы для множественного выделения
      if (selectedBlockIds.length > 0) {
        selectedBlockIds.forEach(id => {
          const node = stage.findOne(`#${id}`);
          if (node) nodes.push(node);
        });
      } else if (selectedBlockId) {
        const node = stage.findOne(`#${selectedBlockId}`);
        if (node) nodes.push(node);
      }
      
      transformerRef.current.nodes(nodes);
    }
  }, [selectedBlockId, selectedBlockIds, blocks]);

  // Предотвращаем масштабирование браузера по колесо
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };

    document.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      document.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Обработчик колеса мыши для зума
  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    
    const zoomIntensity = 0.1;
    const zoom = e.evt.deltaY < 0 ? 1 + zoomIntensity : 1 - zoomIntensity;
    
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const worldX = (pointer.x - offset.x) / scale;
    const worldY = (pointer.y - offset.y) / scale;

    const newScale = Math.max(0.5, Math.min(25, scale * zoom));
    
    const newOffset = {
      x: pointer.x - worldX * newScale,
      y: pointer.y - worldY * newScale
    };

    setScale(newScale);
    setOffset(newOffset);
  };

  // Обработчики перемещения плоскости
  const handleMouseDown = (e: any) => {
    if (selectedTool || isDraggingFromMenu) return;
    
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    
    // Проверяем, кликнули ли на блок
    const clickedOnEmpty = e.target === e.target.getStage();
    
    // Правая кнопка мыши или средняя кнопка - перемещение плоскости
    if (e.evt.button === 2 || e.evt.button === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.evt.clientX - offset.x,
        y: e.evt.clientY - offset.y
      });
      return;
    }
    
    // Левая кнопка мыши (button === 0)
    // Если зажат Ctrl и клик на пустую область - перемещение камеры
    if ((e.evt.ctrlKey || e.evt.metaKey) && clickedOnEmpty) {
      setIsDragging(true);
      setDragStart({
        x: e.evt.clientX - offset.x,
        y: e.evt.clientY - offset.y
      });
      return;
    }
    
    // Если клик на пустую область без клавиш - начинаем выделение рамкой
    if (clickedOnEmpty && !e.evt.shiftKey) {
      setIsSelecting(true);
      setSelectionBox({
        x: pointer.x,
        y: pointer.y,
        width: 0,
        height: 0
      });
      setSelectedBlockId(null);
      setSelectedBlockIds([]);
      setShowPropertiesPanel(false); // Закрываем панель свойств при клике на пустую область
    }
  };

  const handleMouseMove = (e: any) => {
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    
    setMousePosition({ x: pointer.x, y: pointer.y });

    // Обновляем позицию временной стрелки соединения
    if (isConnecting && connectionStart) {
      setTempConnectionEnd({ x: pointer.x, y: pointer.y });
    }

    if (isSelecting && selectionBox) {
      // Обновляем рамку выделения
      const width = pointer.x - selectionBox.x;
      const height = pointer.y - selectionBox.y;
      setSelectionBox({
        ...selectionBox,
        width,
        height
      });
      
      // Проверяем, какие блоки попадают в выделение
      const selectedIds: string[] = [];
      blocks.forEach(block => {
        const screenCoords = getScreenCoordinates(block.x, block.y);
        const screenWidth = block.width * scale;
        const screenHeight = block.height * scale;
        
        const boxLeft = Math.min(selectionBox.x, selectionBox.x + width);
        const boxRight = Math.max(selectionBox.x, selectionBox.x + width);
        const boxTop = Math.min(selectionBox.y, selectionBox.y + height);
        const boxBottom = Math.max(selectionBox.y, selectionBox.y + height);
        
        const blockLeft = screenCoords.x;
        const blockRight = screenCoords.x + screenWidth;
        const blockTop = screenCoords.y;
        const blockBottom = screenCoords.y + screenHeight;
        
        // Проверяем пересечение
        if (!(blockRight < boxLeft || blockLeft > boxRight || blockBottom < boxTop || blockTop > boxBottom)) {
          selectedIds.push(block.id);
        }
      });
      
      setSelectedBlockIds(selectedIds);
      setShowPropertiesPanel(false); // Закрываем панель при множественном выделении
    } else if (isDragging && !selectedTool && !isDraggingFromMenu) {
      const newOffset = {
        x: e.evt.clientX - dragStart.x,
        y: e.evt.clientY - dragStart.y
      };
      setOffset(newOffset);
    }

    // Обновление превью теперь происходит через глобальный dragover обработчик
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsSelecting(false);
    setSelectionBox(null);
  };

  // Обработчик drop (HTML5 drag and drop как в pizdec)
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFromMenu(false);
    setDragPreview(null);

    try {
      const container = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - container.left;
      const y = e.clientY - container.top;

      const dragData = JSON.parse(e.dataTransfer.getData('application/json'));
      
      const worldCoords = getWorldCoordinates(x, y);
      
      let newBlock: Block;
      
      if (dragData.type === 'custom_component') {
        // Создаем блок из пользовательского компонента
        const component = dragData.component;
        newBlock = {
          id: `block-${Date.now()}`,
          type: 'custom_component',
          x: worldCoords.x,
          y: worldCoords.y,
          width: dragData.width,
          height: dragData.height,
          text: dragData.text,
          isSelected: false,
          fontSize: 7,
          componentId: dragData.componentId,
          component: component
        };
      } else {
        // Обычный блок
        newBlock = {
          id: `block-${Date.now()}`,
          type: dragData.type,
          x: worldCoords.x,
          y: worldCoords.y,
          width: dragData.width,
          height: dragData.height,
          text: dragData.text,
          isSelected: false,
          fontSize: 7
        };
      }

      const newBlocks = [...blocks, newBlock];
      setBlocks(newBlocks);
      setSelectedBlockId(newBlock.id);
      setShowPropertiesPanel(true); // Автоматически открываем панель свойств
      saveToHistory(newBlocks);
    } catch (error) {
      console.error('Error processing drop:', error);
    }
  };

  // Обработчик drag over (HTML5 drag and drop как в pizdec)
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Обработчик drag (слежение за курсором при перетаскивании)
  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    if (!isDraggingFromMenu) return;
    
    // Получаем позицию относительно контейнера
    const container = containerRef.current;
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const worldCoords = getWorldCoordinates(x, y);
    
    // Используем функциональное обновление состояния
    setDragPreview(prev => {
      if (!prev) return null;
      return {
        ...prev,
        x: worldCoords.x,
        y: worldCoords.y
      };
    });
  };

  // Обработчик drag end (очистка состояния при отмене перетаскивания)
  const handleToolDragEnd = () => {
    setIsDraggingFromMenu(false);
    setDragPreview(null);
  };

  // Начало перетаскивания из меню
  const handleToolDragStart = (e: React.DragEvent, toolType: string) => {
    // Проверяем, является ли это пользовательским компонентом
    const isCustomComponent = toolType.startsWith('custom_');
    let dragData;
    
    if (isCustomComponent) {
      // Для пользовательских компонентов используем данные из компонента
      const componentId = parseInt(toolType.replace('custom_', ''));
      const component = userComponents.find(c => c.id === componentId);
      
      if (!component) return;
      
      dragData = {
        type: 'custom_component',
        componentId: componentId,
        width: 200,
        height: 100,
        text: component.name,
        component: component
      };
    } else {
      // Для обычных инструментов
      dragData = {
        type: toolType as BlockType,
        width: getDefaultWidth(toolType as BlockType),
        height: getDefaultHeight(toolType as BlockType),
        text: getDefaultText(toolType as BlockType)
      };
    }
    
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
    e.dataTransfer.effectAllowed = 'copy';
    
    setIsDraggingFromMenu(true);
    setSelectedTool(null);
    
    // Создаем превью для перетаскивания
    const stage = stageRef.current;
    if (stage) {
      const pointer = stage.getPointerPosition();
      if (pointer) {
        const worldCoords = getWorldCoordinates(pointer.x, pointer.y);
        setDragPreview({
          type: isCustomComponent ? 'custom_component' : toolType as BlockType,
          x: worldCoords.x,
          y: worldCoords.y
        });
      }
    }
  };

  // Создание блока при клике на плоскость (старый способ)
  const handleStageClick = (e: any) => {
    if (!selectedTool || isDraggingFromMenu) return;

    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    
    const worldCoords = getWorldCoordinates(pointer.x, pointer.y);

    const newBlock: Block = {
      id: `block-${Date.now()}`,
      type: selectedTool as BlockType,
      x: worldCoords.x,
      y: worldCoords.y,
      width: getDefaultWidth(selectedTool),
      height: getDefaultHeight(selectedTool),
      text: getDefaultText(selectedTool),
      isSelected: false,
      fontSize: 7
    };

    const newBlocks = [...blocks, newBlock];
    setBlocks(newBlocks);
    setSelectedBlockId(newBlock.id);
    setShowPropertiesPanel(true); // Автоматически открываем панель свойств
    setSelectedTool(null);
    saveToHistory(newBlocks);
  };

  // Обработчик выбора блока
  const handleBlockSelect = (e: any, id: string) => {
    e.cancelBubble = true;
    
    // Режим соединения
    if (isConnecting) {
      if (connectionStart && connectionStart !== id) {
        // Создаем соединение
        const newConnection: Connection = {
          id: `connection-${Date.now()}`,
          sourceId: connectionStart,
          targetId: id
        };
        const newConnections = [...connections, newConnection];
        setConnections(newConnections);
        saveToHistory(blocks, newConnections);
        setConnectionStart(null);
        setIsConnecting(false);
        setTempConnectionEnd(null);
      } else {
        // Начинаем соединение
        setConnectionStart(id);
        const stage = e.target.getStage();
        const pointer = stage.getPointerPosition();
        if (pointer) {
          setTempConnectionEnd({ x: pointer.x, y: pointer.y });
        }
      }
      return;
    }
    
    // Если зажат Ctrl или Cmd, добавляем к выделению
    if (e.evt.ctrlKey || e.evt.metaKey) {
      if (selectedBlockIds.includes(id)) {
        // Убираем из выделения
        setSelectedBlockIds(selectedBlockIds.filter(selectedId => selectedId !== id));
      } else {
        // Добавляем к выделению
        setSelectedBlockIds([...selectedBlockIds, id]);
      }
      setSelectedBlockId(null);
      setShowPropertiesPanel(false); // Закрываем панель при множественном выделении
    } else {
      // Обычное выделение одного блока
      setSelectedBlockId(id);
      setSelectedBlockIds([]);
      setShowPropertiesPanel(true); // Автоматически открываем панель свойств
      
      // На мобильных устройствах открываем мобильную панель свойств
      if (window.innerWidth < 768) {
        setShowMobileProperties(true);
      }
    }
    
    setSelectedTool(null);
  };

  // Обработчик двойного клика для редактирования текста
  const handleBlockDoubleClick = (e: any, id: string) => {
    e.cancelBubble = true;
    const block = blocks.find(b => b.id === id);
    if (block) {
      setEditingBlockId(id);
      setEditText(block.text);
    }
  };

  // Сохранение отредактированного текста
  const handleSaveEdit = () => {
    if (editingBlockId) {
      const newBlocks = blocks.map(block => {
        if (block.id === editingBlockId) {
          // Вычисляем новый размер блока на основе длины текста
          const textLength = editText.length;
          const minWidth = block.width;
          const newWidth = Math.max(minWidth, textLength * 8); // ~8px на символ
          return { ...block, text: editText, width: newWidth };
        }
        return block;
      });
      setBlocks(newBlocks);
      saveToHistory(newBlocks);
      setEditingBlockId(null);
      setEditText('');
    }
  };

  // Отмена редактирования
  const handleCancelEdit = () => {
    setEditingBlockId(null);
    setEditText('');
  };

  // Обработчик изменения блока
  const handleBlockChange = (id: string, newProps: Partial<Block>) => {
    const newBlocks = blocks.map(block => 
      block.id === id ? { ...block, ...newProps } : block
    );
    setBlocks(newBlocks);
    // Сохраняем в историю если это изменение цвета или важных свойств
    if (newProps.color !== undefined) {
      saveToHistory(newBlocks);
    }
  };

  // Обработчик обновления блока из панели свойств
  const handleBlockUpdate = (updatedBlock: Block) => {
    const newBlocks = blocks.map(block => 
      block.id === updatedBlock.id ? updatedBlock : block
    );
    setBlocks(newBlocks);
    saveToHistory(newBlocks);
  };

  // Мобильные функции
  const handleMobileAddElement = (type: string) => {
    const centerX = stageSize.width / 2;
    const centerY = stageSize.height / 2;
    
    const newBlock: Block = {
      id: `block_${Date.now()}`,
      type: type as BlockType,
      x: centerX - 100,
      y: centerY - 50,
      width: 200,
      height: 100,
      text: type.charAt(0).toUpperCase() + type.slice(1),
      isSelected: false,
      fontSize: 14
    };
    
    setBlocks(prev => [...prev, newBlock]);
    saveToHistory([...blocks, newBlock]);
  };

  const handleMobileZoomIn = () => {
    setScale(prev => Math.min(prev + 1, 10));
  };

  const handleMobileZoomOut = () => {
    setScale(prev => Math.max(prev - 1, 1));
  };

  const handleMobileReset = () => {
    setScale(5);
    setOffset({ x: 0, y: 0 });
  };

  // Сохранение изменений блока в историю
  const handleBlockChangeEnd = () => {
    saveToHistory(blocks);
  };

  // Увеличение размера шрифта
  const increaseFontSize = () => {
    if (selectedBlockId) {
      const newBlocks = blocks.map(block => {
        if (block.id === selectedBlockId) {
          const newFontSize = Math.min(30, block.fontSize + 2);
          return { ...block, fontSize: newFontSize };
        }
        return block;
      });
      setBlocks(newBlocks);
      saveToHistory(newBlocks);
    }
  };

  // Уменьшение размера шрифта
  const decreaseFontSize = () => {
    if (selectedBlockId) {
      const newBlocks = blocks.map(block => {
        if (block.id === selectedBlockId) {
          const newFontSize = Math.max(4, block.fontSize - 2);
          return { ...block, fontSize: newFontSize };
        }
        return block;
      });
      setBlocks(newBlocks);
      saveToHistory(newBlocks);
    }
  };

  // Получение мировых координат
  const getWorldCoordinates = (screenX: number, screenY: number): Point => {
    return {
      x: (screenX - offset.x) / scale,
      y: (screenY - offset.y) / scale
    };
  };

  // Вставка скопированных блоков
  const pasteCopiedBlocks = useCallback(() => {
    if (copiedBlocks.length === 0) return;
    
    const newBlocks: Block[] = [];
    
    // Получаем мировые координаты текущей позиции курсора мыши
    const worldCoords = getWorldCoordinates(mousePosition.x, mousePosition.y);
    
    // Создаем новые блоки с новыми ID и позицией курсора мыши
    copiedBlocks.forEach((block, index) => {
      const newId = `${block.type}_${Date.now()}_${index}`;
      const newBlock: Block = {
        ...block,
        id: newId,
        x: worldCoords.x + (index * 30), // Небольшое смещение для каждого блока
        y: worldCoords.y + (index * 30),
      };
      newBlocks.push(newBlock);
    });
    
    // Добавляем новые блоки к существующим
    const updatedBlocks = [...blocks, ...newBlocks];
    
    // Выделяем вставленные блоки
    setSelectedBlockIds(newBlocks.map(block => block.id));
    setSelectedBlockId(null);
    
    setBlocks(updatedBlocks);
    saveToHistory(updatedBlocks, connections);
    
    console.log(`Вставлено ${newBlocks.length} блоков в позицию курсора`);
  }, [copiedBlocks, blocks, connections, mousePosition, getWorldCoordinates, saveToHistory]);

  // Обработчик клавиш
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Если редактируем текст, не обрабатываем горячие клавиши
      if (editingBlockId) {
        return;
      }

      // Отладочная информация для проверки кодов клавиш
      if (e.ctrlKey || e.metaKey) {
        console.log('Key pressed:', {
          key: e.key,
          code: e.code,
          keyCode: e.keyCode,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          shiftKey: e.shiftKey
        });
      }

      if (e.ctrlKey || e.metaKey) {
        // Используем keyCode как основной метод (более надежно работает с разными раскладками)
        // Также проверяем e.code для современных браузеров
        if ((e.keyCode === 90 || e.code === 'KeyZ') && !e.shiftKey) {
          e.preventDefault();
          undo();
        } else if ((e.keyCode === 89 || e.code === 'KeyY') || ((e.keyCode === 90 || e.code === 'KeyZ') && e.shiftKey)) {
          e.preventDefault();
          redo();
        } else if (e.keyCode === 67 || e.code === 'KeyC') {
          e.preventDefault();
          copySelectedBlocks();
        } else if (e.keyCode === 86 || e.code === 'KeyV') {
          e.preventDefault();
          pasteCopiedBlocks();
        }
      }
      
      // Обработка клавиши Delete (не зависит от раскладки)
      if ((e.code === 'Delete' || e.keyCode === 46) && (selectedBlockId || selectedBlockIds.length > 0)) {
        e.preventDefault();
        deleteSelectedBlocks();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, deleteSelectedBlocks, selectedBlockId, selectedBlockIds, editingBlockId, copySelectedBlocks, pasteCopiedBlocks]);

  // Получение экранных координат
  const getScreenCoordinates = (worldX: number, worldY: number): Point => {
    return {
      x: offset.x + worldX * scale,
      y: offset.y + worldY * scale
    };
  };

  // Функции для получения параметров блоков по умолчанию
  const getDefaultWidth = (type: BlockType | string): number => {
    switch (type) {
      case 'process': return 60;
      case 'condition': return 50;
      case 'start_end': return 40;
      case 'input_output': return 50;
      case 'server': return 60;
      case 'container': return 50;
      case 'service': return 55;
      case 'network': return 70;
      case 'load-balancer': return 65;
      case 'firewall': return 50;
      case 'database': return 45;
      case 'monitoring': return 60;
      case 'object-storage': return 65;
      case 'cache': return 50;
      case 'message-queue': return 70;
      case 'cicd': return 60;
      case 'secrets': return 55;
      case 'api-gateway': return 65;
      case 'classifier': return 60;
      case 'volume': return 50;
      case 'config': return 50;
      case 'registry': return 60;
      case 'stack': return 55;
      case 'manager': return 60;
      case 'worker': return 60;
      case 'proxy': return 55;
      case 'logging': return 60;
      case 'tracing': return 60;
      default: 
        // Для пользовательских компонентов возвращаем стандартный размер
        if (type.startsWith('custom_')) return 200;
        return 50;
    }
  };

  const getDefaultHeight = (type: BlockType | string): number => {
    switch (type) {
      case 'process': return 30;
      case 'condition': return 40;
      case 'start_end': return 20;
      case 'input_output': return 25;
      case 'server': return 40;
      case 'container': return 30;
      case 'service': return 35;
      case 'network': return 20;
      case 'load-balancer': return 30;
      case 'firewall': return 40;
      case 'database': return 45;
      case 'monitoring': return 40;
      case 'object-storage': return 40;
      case 'cache': return 40;
      case 'message-queue': return 40;
      case 'cicd': return 40;
      case 'secrets': return 40;
      case 'api-gateway': return 40;
      case 'classifier': return 40;
      case 'volume': return 40;
      case 'config': return 40;
      case 'registry': return 40;
      case 'stack': return 40;
      case 'manager': return 40;
      case 'worker': return 40;
      case 'proxy': return 40;
      case 'logging': return 40;
      case 'tracing': return 40;
      default: 
        // Для пользовательских компонентов возвращаем стандартный размер
        if (type.startsWith('custom_')) return 100;
        return 30;
    }
  };

  const getDefaultText = (type: BlockType | string): string => {
    switch (type) {
      case 'process': return 'Process';
      case 'condition': return 'Condition';
      case 'start_end': return 'Start';
      case 'input_output': return 'Input';
      case 'server': return 'Server';
      case 'container': return 'Container';
      case 'service': return 'Service';
      case 'network': return 'Network';
      case 'load-balancer': return 'Load Balancer';
      case 'firewall': return 'Firewall';
      case 'database': return 'Database';
      case 'monitoring': return 'Monitoring';
      case 'object-storage': return 'Object Storage';
      case 'cache': return 'Cache';
      case 'message-queue': return 'Message Queue';
      case 'cicd': return 'CI/CD Pipeline';
      case 'secrets': return 'Secrets';
      case 'api-gateway': return 'API Gateway';
      case 'classifier': return 'Classifier';
      case 'volume': return 'Volume';
      case 'config': return 'Config';
      case 'registry': return 'Registry';
      case 'stack': return 'Stack';
      case 'manager': return 'Manager';
      case 'worker': return 'Worker';
      case 'proxy': return 'Proxy';
      case 'logging': return 'Logging';
      case 'tracing': return 'Tracing';
      default: 
        // Для пользовательских компонентов возвращаем название компонента
        if (type.startsWith('custom_')) {
          const componentId = parseInt(type.replace('custom_', ''));
          const component = userComponents.find(c => c.id === componentId);
          return component?.name || 'Custom Component';
        }
        return 'Block';
    }
  };

  // Расчет размера текста - теперь зависит от масштаба
  const getTextFontSize = (block: Block) => {
    return block.fontSize * scale;
  };

  // Получение цвета из CSS переменных
  const getCSSColor = (variable: string): string => {
    if (typeof window === 'undefined') return '';
    const root = document.documentElement;
    const value = getComputedStyle(root).getPropertyValue(variable).trim();
    // Если значение пустое или в формате oklch (не поддерживается в некоторых контекстах), возвращаем пустую строку
    if (!value || value.startsWith('oklch') || value === '#000000') {
      return '';
    }
    return value;
  };

  // Получение цвета границы для блока
  const getBlockStrokeColor = (blockId: string) => {
    if (selectedBlockIds.includes(blockId)) {
      const color = getCSSColor('--color-ring');
      // Защита от черного цвета в production
      return color && color !== '#000000' ? color : '#2563eb';
    }
    if (selectedBlockId === blockId) {
      const color = getCSSColor('--color-ring');
      // Защита от черного цвета в production
      return color && color !== '#000000' ? color : '#2563eb';
    }
    const color = getCSSColor('--color-border');
    // Защита от черного цвета в production
    if (color && color !== '#000000') {
      return color;
    }
    // Возвращаем цвет по умолчанию в зависимости от темы
    return currentTheme === 'dark' ? '#e5e7eb' : '#d1d5db';
  };

  // Получение толщины границы для блока
  const getBlockStrokeWidth = (blockId: string) => {
    if (selectedBlockIds.includes(blockId) || selectedBlockId === blockId) {
      return 3; // Более толстая граница для выделенных блоков
    }
    return 2; // Обычная толщина
  };

  // Получение цвета фона блока
  const getBlockFillColor = (block?: Block) => {
    // Если у блока есть кастомный цвет, используем его
    if (block?.color) {
      return block.color;
    }
    
    // Используем правильные цвета для светлой и темной тем
    // Всегда используем белый фон для светлой темы
    if (currentTheme === 'light') {
      return '#ffffff';
    }
    
    // Для темной темы используем темно-серый цвет
    const darkColor = '#1f2937';
    
    if (block) {
      const tool = draggableTools.find(t => t.type === block.type);
      if (tool?.color) {
        // Добавляем легкий оттенок цвета инструмента
        const isSelected = selectedBlockId === block.id || selectedBlockIds.includes(block.id);
        
        // В темной теме используем accent цвет для выделенных элементов
        if (isSelected) {
          const accentColor = getCSSColor('--color-accent');
          // Защита от черного цвета в production
          return accentColor && accentColor !== '#000000' ? accentColor : '#3b82f6';
        } else {
          const mutedColor = getCSSColor('--color-muted');
          // Защита от черного цвета в production
          return mutedColor && mutedColor !== '#000000' ? mutedColor : darkColor;
        }
      }
    }
    return darkColor;
  };

  // Получение цвета текста блока
  const getBlockTextColor = () => {
    // В светлой теме используем темный текст, в темной - светлый
    if (currentTheme === 'dark') {
      const color = getCSSColor('--color-card-foreground');
      // Защита от черного цвета в production
      return color && color !== '#000000' ? color : '#f9fafb';
    }
    return '#1f2937'; // Темный текст для светлой темы
  };

  // Рендер блока процесса
  const renderProcessBlock = (block: Block) => {
    const screenCoords = getScreenCoordinates(block.x, block.y);
    
    return (
      <Group
        key={block.id}
        id={block.id}
        x={screenCoords.x}
        y={screenCoords.y}
        width={block.width * scale}
        height={block.height * scale}
        draggable
                 onDragStart={() => {
                   setSelectedBlockId(block.id);
                   setSelectedBlockIds([]);
                   setDraggingBlockId(block.id);
                 }}
                 onDragMove={(e) => {
                   // Обновляем позицию иконки в реальном времени
                   // Это будет обработано в useEffect ниже
                 }}
                 onDragEnd={(e) => {
                   const worldCoords = getWorldCoordinates(e.target.x(), e.target.y());
                   handleBlockChange(block.id, { x: worldCoords.x, y: worldCoords.y });
                   handleBlockChangeEnd();
                   setDraggingBlockId(null);
                 }}
                 onTransform={(e) => {
                   // Отмечаем блок как перетаскиваемый во время трансформации
                   if (!draggingBlockId) {
                     setDraggingBlockId(block.id);
                   }
                 }}
                 onTransformEnd={(e) => {
                   const node = e.target;
                   const scaleX = node.scaleX();
                   const scaleY = node.scaleY();
                   
                   handleBlockChange(block.id, {
                     width: Math.max(30, block.width * scaleX),
                     height: Math.max(20, block.height * scaleY),
                   });
                   
                   node.scaleX(1);
                   node.scaleY(1);
                   handleBlockChangeEnd();
                   setDraggingBlockId(null); // Сбрасываем состояние перетаскивания
                 }}
        onClick={(e) => handleBlockSelect(e, block.id)}
        onTap={(e) => handleBlockSelect(e, block.id)}
        onDblClick={(e) => handleBlockDoubleClick(e, block.id)}
        onDblTap={(e) => handleBlockDoubleClick(e, block.id)}
      >
        <Rect
          width={block.width * scale}
          height={block.height * scale}
          fill={getBlockFillColor(block)}
          stroke={getBlockStrokeColor(block.id)}
          strokeWidth={getBlockStrokeWidth(block.id)}
          cornerRadius={5}
          shadowBlur={selectedBlockId === block.id || selectedBlockIds.includes(block.id) ? 8 : 2}
          shadowColor={currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
          shadowOffsetX={0}
          shadowOffsetY={2}
        />
        {editingBlockId !== block.id && (
          <Text
            width={block.width * scale}
            height={block.height * scale}
            text={block.text}
            fontSize={getTextFontSize(block)}
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fill={getBlockTextColor()}
            align="center"
            verticalAlign="middle"
            listening={false}
          />
        )}
      </Group>
    );
  };

  // Рендер блока условия (ромб)
  const renderConditionBlock = (block: Block) => {
    const screenCoords = getScreenCoordinates(block.x, block.y);
    
    return (
      <Group
        key={block.id}
        id={block.id}
        x={screenCoords.x}
        y={screenCoords.y}
        width={block.width * scale}
        height={block.height * scale}
        draggable
                 onDragStart={() => {
                   setSelectedBlockId(block.id);
                   setSelectedBlockIds([]);
                   setDraggingBlockId(block.id);
                 }}
                 onDragMove={(e) => {
                   // Обновляем позицию иконки в реальном времени
                   // Это будет обработано в useEffect ниже
                 }}
                 onDragEnd={(e) => {
                   const worldCoords = getWorldCoordinates(e.target.x(), e.target.y());
                   handleBlockChange(block.id, { x: worldCoords.x, y: worldCoords.y });
                   handleBlockChangeEnd();
                   setDraggingBlockId(null);
                 }}
        onTransformEnd={(e) => {
          const node = e.target;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          
          handleBlockChange(block.id, {
            width: Math.max(30, block.width * scaleX),
            height: Math.max(30, block.height * scaleY),
          });
          
          node.scaleX(1);
          node.scaleY(1);
          handleBlockChangeEnd();
        }}
        onClick={(e) => handleBlockSelect(e, block.id)}
        onTap={(e) => handleBlockSelect(e, block.id)}
        onDblClick={(e) => handleBlockDoubleClick(e, block.id)}
        onDblTap={(e) => handleBlockDoubleClick(e, block.id)}
      >
        <Rect
          width={block.width * scale}
          height={block.height * scale}
          fill={getBlockFillColor(block)}
          stroke={getBlockStrokeColor(block.id)}
          strokeWidth={getBlockStrokeWidth(block.id)}
          rotation={45}
          offsetX={block.width * scale / 2}
          offsetY={block.height * scale / 2}
          x={block.width * scale / 2}
          y={block.height * scale / 2}
          shadowBlur={selectedBlockId === block.id || selectedBlockIds.includes(block.id) ? 8 : 2}
          shadowColor={currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
          shadowOffsetX={0}
          shadowOffsetY={2}
        />
        {editingBlockId !== block.id && (
          <Text
            width={block.width * scale}
            height={block.height * scale}
            text={block.text}
            fontSize={getTextFontSize(block)}
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fill={getBlockTextColor()}
            align="center"
            verticalAlign="middle"
            listening={false}
          />
        )}
      </Group>
    );
  };

  // Рендер блока начала/конца
  const renderStartEndBlock = (block: Block) => {
    const screenCoords = getScreenCoordinates(block.x, block.y);
    
    return (
      <Group
        key={block.id}
        id={block.id}
        x={screenCoords.x}
        y={screenCoords.y}
        width={block.width * scale}
        height={block.height * scale}
        draggable
                 onDragStart={() => {
                   setSelectedBlockId(block.id);
                   setSelectedBlockIds([]);
                   setDraggingBlockId(block.id);
                 }}
                 onDragMove={(e) => {
                   // Обновляем позицию иконки в реальном времени
                   // Это будет обработано в useEffect ниже
                 }}
                 onDragEnd={(e) => {
                   const worldCoords = getWorldCoordinates(e.target.x(), e.target.y());
                   handleBlockChange(block.id, { x: worldCoords.x, y: worldCoords.y });
                   handleBlockChangeEnd();
                   setDraggingBlockId(null);
                 }}
                 onTransform={(e) => {
                   // Отмечаем блок как перетаскиваемый во время трансформации
                   if (!draggingBlockId) {
                     setDraggingBlockId(block.id);
                   }
                 }}
                 onTransformEnd={(e) => {
                   const node = e.target;
                   const scaleX = node.scaleX();
                   const scaleY = node.scaleY();
                   
                   handleBlockChange(block.id, {
                     width: Math.max(30, block.width * scaleX),
                     height: Math.max(20, block.height * scaleY),
                   });
                   
                   node.scaleX(1);
                   node.scaleY(1);
                   handleBlockChangeEnd();
                   setDraggingBlockId(null); // Сбрасываем состояние перетаскивания
                 }}
        onClick={(e) => handleBlockSelect(e, block.id)}
        onTap={(e) => handleBlockSelect(e, block.id)}
        onDblClick={(e) => handleBlockDoubleClick(e, block.id)}
        onDblTap={(e) => handleBlockDoubleClick(e, block.id)}
      >
        <Rect
          width={block.width * scale}
          height={block.height * scale}
          fill={getBlockFillColor(block)}
          stroke={getBlockStrokeColor(block.id)}
          strokeWidth={getBlockStrokeWidth(block.id)}
          cornerRadius={20}
          shadowBlur={selectedBlockId === block.id || selectedBlockIds.includes(block.id) ? 8 : 2}
          shadowColor={currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
          shadowOffsetX={0}
          shadowOffsetY={2}
        />
        {editingBlockId !== block.id && (
          <Text
            width={block.width * scale}
            height={block.height * scale}
            text={block.text}
            fontSize={getTextFontSize(block)}
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fill={getBlockTextColor()}
            align="center"
            verticalAlign="middle"
            listening={false}
          />
        )}
      </Group>
    );
  };

  // Рендер блока ввода/вывода
  const renderInputOutputBlock = (block: Block) => {
    const screenCoords = getScreenCoordinates(block.x, block.y);
    
    return (
      <Group
        key={block.id}
        id={block.id}
        x={screenCoords.x}
        y={screenCoords.y}
        width={block.width * scale}
        height={block.height * scale}
        draggable
                 onDragStart={() => {
                   setSelectedBlockId(block.id);
                   setSelectedBlockIds([]);
                   setDraggingBlockId(block.id);
                 }}
                 onDragMove={(e) => {
                   // Обновляем позицию иконки в реальном времени
                   // Это будет обработано в useEffect ниже
                 }}
                 onDragEnd={(e) => {
                   const worldCoords = getWorldCoordinates(e.target.x(), e.target.y());
                   handleBlockChange(block.id, { x: worldCoords.x, y: worldCoords.y });
                   handleBlockChangeEnd();
                   setDraggingBlockId(null);
                 }}
                 onTransform={(e) => {
                   // Отмечаем блок как перетаскиваемый во время трансформации
                   if (!draggingBlockId) {
                     setDraggingBlockId(block.id);
                   }
                 }}
                 onTransformEnd={(e) => {
                   const node = e.target;
                   const scaleX = node.scaleX();
                   const scaleY = node.scaleY();
                   
                   handleBlockChange(block.id, {
                     width: Math.max(30, block.width * scaleX),
                     height: Math.max(20, block.height * scaleY),
                   });
                   
                   node.scaleX(1);
                   node.scaleY(1);
                   handleBlockChangeEnd();
                   setDraggingBlockId(null); // Сбрасываем состояние перетаскивания
                 }}
        onClick={(e) => handleBlockSelect(e, block.id)}
        onTap={(e) => handleBlockSelect(e, block.id)}
        onDblClick={(e) => handleBlockDoubleClick(e, block.id)}
        onDblTap={(e) => handleBlockDoubleClick(e, block.id)}
      >
        <Rect
          width={block.width * scale}
          height={block.height * scale}
          fill={getBlockFillColor(block)}
          stroke={getBlockStrokeColor(block.id)}
          strokeWidth={getBlockStrokeWidth(block.id)}
          shadowBlur={selectedBlockId === block.id || selectedBlockIds.includes(block.id) ? 8 : 2}
          shadowColor={currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
          shadowOffsetX={0}
          shadowOffsetY={2}
        />
        {editingBlockId !== block.id && (
          <Text
            width={block.width * scale}
            height={block.height * scale}
            text={block.text}
            fontSize={getTextFontSize(block)}
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fill={getBlockTextColor()}
            align="center"
            verticalAlign="middle"
            listening={false}
          />
        )}
      </Group>
    );
  };

  // Рендер превью при перетаскивании
  const renderDragPreview = () => {
    if (!dragPreview) return null;

    const screenCoords = getScreenCoordinates(dragPreview.x, dragPreview.y);
    const width = getDefaultWidth(dragPreview.type) * scale;
    const height = getDefaultHeight(dragPreview.type) * scale;

    return (
      <Group
        x={screenCoords.x}
        y={screenCoords.y}
        opacity={0.7}
      >
        <Rect
          width={width}
          height={height}
          fill={currentTheme === 'dark' ? "#334155" : "#e5e7eb"}
          stroke="#3b82f6"
          strokeWidth={2}
          dash={[5, 5]}
          cornerRadius={dragPreview.type === 'start_end' ? 20 : 5}
          rotation={dragPreview.type === 'condition' ? 45 : 0}
          offsetX={dragPreview.type === 'condition' ? width / 2 : 0}
          offsetY={dragPreview.type === 'condition' ? height / 2 : 0}
          x={dragPreview.type === 'condition' ? width / 2 : 0}
          y={dragPreview.type === 'condition' ? height / 2 : 0}
        />
        <Text
          width={width}
          height={height}
          text={getDefaultText(dragPreview.type)}
          fontSize={7}
          fontFamily="Inter, system-ui, -apple-system, sans-serif"
          fill={currentTheme === 'dark' ? "#94a3b8" : "#6b7280"}
          align="center"
          verticalAlign="middle"
          listening={false}
        />
      </Group>
    );
  };

  // Отрисовка рамки выделения
  const renderSelectionBox = () => {
    if (!selectionBox || !isSelecting) return null;
    
    return (
      <Rect
        x={selectionBox.x}
        y={selectionBox.y}
        width={selectionBox.width}
        height={selectionBox.height}
        fill="rgba(59, 130, 246, 0.1)"
        stroke="#3b82f6"
        strokeWidth={2}
        dash={[5, 5]}
        listening={false}
      />
    );
  };

  // Создание готовых шаблонов
  const createTemplate = (templateName: string) => {
    switch (templateName) {
      case 'basicArchitecture':
        return {
          blocks: [
            { id: '1', type: 'server' as BlockType, x: 100, y: 100, width: 80, height: 60, text: 'Web Server', isSelected: false, fontSize: 12 },
            { id: '2', type: 'database' as BlockType, x: 300, y: 100, width: 80, height: 60, text: 'Database', isSelected: false, fontSize: 12 },
            { id: '3', type: 'load-balancer' as BlockType, x: 200, y: 50, width: 80, height: 40, text: 'Load Balancer', isSelected: false, fontSize: 12 },
          ],
          connections: [
            { id: 'c1', sourceId: '3', targetId: '1' },
            { id: 'c2', sourceId: '1', targetId: '2' },
          ]
        };
      
      case 'microservices':
        return {
          blocks: [
            { id: '1', type: 'api-gateway' as BlockType, x: 200, y: 50, width: 80, height: 40, text: 'API Gateway', isSelected: false, fontSize: 12 },
            { id: '2', type: 'service' as BlockType, x: 100, y: 150, width: 80, height: 60, text: 'User Service', isSelected: false, fontSize: 12 },
            { id: '3', type: 'service' as BlockType, x: 300, y: 150, width: 80, height: 60, text: 'Order Service', isSelected: false, fontSize: 12 },
            { id: '4', type: 'database' as BlockType, x: 100, y: 250, width: 80, height: 60, text: 'User DB', isSelected: false, fontSize: 12 },
            { id: '5', type: 'database' as BlockType, x: 300, y: 250, width: 80, height: 60, text: 'Order DB', isSelected: false, fontSize: 12 },
            { id: '6', type: 'message-queue' as BlockType, x: 200, y: 200, width: 80, height: 40, text: 'Message Queue', isSelected: false, fontSize: 12 },
          ],
          connections: [
            { id: 'c1', sourceId: '1', targetId: '2' },
            { id: 'c2', sourceId: '1', targetId: '3' },
            { id: 'c3', sourceId: '2', targetId: '4' },
            { id: 'c4', sourceId: '3', targetId: '5' },
            { id: 'c5', sourceId: '2', targetId: '6' },
            { id: 'c6', sourceId: '3', targetId: '6' },
          ]
        };
      
      case 'cicdPipeline':
        return {
          blocks: [
            { id: '1', type: 'cicd' as BlockType, x: 100, y: 100, width: 80, height: 60, text: 'CI/CD Pipeline', isSelected: false, fontSize: 12 },
            { id: '2', type: 'registry' as BlockType, x: 300, y: 100, width: 80, height: 60, text: 'Container Registry', isSelected: false, fontSize: 12 },
            { id: '3', type: 'container' as BlockType, x: 200, y: 200, width: 80, height: 60, text: 'Production', isSelected: false, fontSize: 12 },
            { id: '4', type: 'monitoring' as BlockType, x: 200, y: 300, width: 80, height: 60, text: 'Monitoring', isSelected: false, fontSize: 12 },
          ],
          connections: [
            { id: 'c1', sourceId: '1', targetId: '2' },
            { id: 'c2', sourceId: '2', targetId: '3' },
            { id: 'c3', sourceId: '3', targetId: '4' },
          ]
        };
      
      case 'monitoring':
        return {
          blocks: [
            { id: '1', type: 'monitoring' as BlockType, x: 200, y: 100, width: 80, height: 60, text: 'Monitoring', isSelected: false, fontSize: 12 },
            { id: '2', type: 'logging' as BlockType, x: 100, y: 200, width: 80, height: 60, text: 'Logging', isSelected: false, fontSize: 12 },
            { id: '3', type: 'tracing' as BlockType, x: 300, y: 200, width: 80, height: 60, text: 'Tracing', isSelected: false, fontSize: 12 },
            { id: '4', type: 'object-storage' as BlockType, x: 200, y: 300, width: 80, height: 60, text: 'Storage', isSelected: false, fontSize: 12 },
          ],
          connections: [
            { id: 'c1', sourceId: '1', targetId: '2' },
            { id: 'c2', sourceId: '1', targetId: '3' },
            { id: 'c3', sourceId: '2', targetId: '4' },
            { id: 'c4', sourceId: '3', targetId: '4' },
          ]
        };
      
      default:
        return { blocks: [], connections: [] };
    }
  };

  // Плавное перемещение камеры к точке
  const animateCameraTo = (targetX: number, targetY: number, targetScale: number) => {
    const startX = offset.x;
    const startY = offset.y;
    const startScale = scale;
    const duration = 500; // 500ms анимация
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Используем easing функцию для плавности
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      
      setOffset({
        x: startX + (targetX - startX) * easeProgress,
        y: startY + (targetY - startY) * easeProgress
      });
      setScale(startScale + (targetScale - startScale) * easeProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  };
  // Центрирование камеры на всех блоках
  const centerCameraOnBlocks = () => {
    if (blocks.length === 0) return;
    
    const minX = Math.min(...blocks.map(b => b.x));
    const maxX = Math.max(...blocks.map(b => b.x + b.width));
    const minY = Math.min(...blocks.map(b => b.y));
    const maxY = Math.max(...blocks.map(b => b.y + b.height));
    
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    
    const templateWidth = maxX - minX;
    const templateHeight = maxY - minY;
    const canvasWidth = 800;
    const canvasHeight = 600;
    
    const scaleX = canvasWidth / (templateWidth + 100);
    const scaleY = canvasHeight / (templateHeight + 100);
    const newScale = Math.min(scaleX, scaleY, 1);
    const targetScale = Math.max(newScale, 0.3);
    
    animateCameraTo(centerX, centerY, targetScale);
  };
  const handleTemplateLoad = (templateName: string) => {
    const template = createTemplate(templateName);
    setBlocks(template.blocks);
    setConnections(template.connections);
    setSelectedBlockId(null);
    setSelectedBlockIds([]);
    
    // Автоматическое центрирование камеры на шаблоне
    setTimeout(() => {
      centerCameraOnBlocks();
    }, 100); // Небольшая задержка для обновления состояния
  };
  // Получение иконки из draggableTools для типа блока
  const getBlockIcon = (type: string) => {
    const tool = draggableTools.find(t => t.type === type);
    return tool?.icon || Box; // Fallback к Box если не найдено
  };

  // Загрузка пользовательских компонентов
  const loadUserComponents = async () => {
    if (!isAuth) {
      setUserComponents([]);
      return;
    }

    try {
      setLoadingComponents(true);
      const response = await fetch('/components', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (response.ok) {
        const components = await response.json();
        setUserComponents(components);
      } else {
        console.error('Failed to load user components');
        setUserComponents([]);
      }
    } catch (error) {
      console.error('Error loading user components:', error);
      setUserComponents([]);
    } finally {
      setLoadingComponents(false);
    }
  };

  // Рендер универсального блока (для инфраструктуры)
  const renderGenericBlock = (block: Block) => {
    const screenCoords = getScreenCoordinates(block.x, block.y);
    
    return (
      <Group
        key={block.id}
        id={block.id}
        x={screenCoords.x}
        y={screenCoords.y}
        width={block.width * scale}
        height={block.height * scale}
        draggable
                 onDragStart={() => {
                   setSelectedBlockId(block.id);
                   setSelectedBlockIds([]);
                   setDraggingBlockId(block.id);
                 }}
                 onDragMove={(e) => {
                   // Обновляем позицию иконки в реальном времени
                   // Это будет обработано в useEffect ниже
                 }}
                 onDragEnd={(e) => {
                   const worldCoords = getWorldCoordinates(e.target.x(), e.target.y());
                   handleBlockChange(block.id, { x: worldCoords.x, y: worldCoords.y });
                   handleBlockChangeEnd();
                   setDraggingBlockId(null);
                 }}
                 onTransform={(e) => {
                   // Отмечаем блок как перетаскиваемый во время трансформации
                   if (!draggingBlockId) {
                     setDraggingBlockId(block.id);
                   }
                 }}
                 onTransformEnd={(e) => {
                   const node = e.target;
                   const scaleX = node.scaleX();
                   const scaleY = node.scaleY();
                   
                   handleBlockChange(block.id, {
                     width: Math.max(30, block.width * scaleX),
                     height: Math.max(20, block.height * scaleY),
                   });
                   
                   node.scaleX(1);
                   node.scaleY(1);
                   handleBlockChangeEnd();
                   setDraggingBlockId(null); // Сбрасываем состояние перетаскивания
                 }}
        onClick={(e) => handleBlockSelect(e, block.id)}
        onTap={(e) => handleBlockSelect(e, block.id)}
        onDblClick={(e) => handleBlockDoubleClick(e, block.id)}
        onDblTap={(e) => handleBlockDoubleClick(e, block.id)}
      >
        <Rect
          width={block.width * scale}
          height={block.height * scale}
          fill={getBlockFillColor(block)}
          stroke={getBlockStrokeColor(block.id)}
          strokeWidth={getBlockStrokeWidth(block.id)}
          cornerRadius={block.type === 'database' ? 50 : 8}
          shadowBlur={selectedBlockId === block.id || selectedBlockIds.includes(block.id) ? 8 : 2}
          shadowColor={currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
          shadowOffsetX={0}
          shadowOffsetY={2}
        />
        {editingBlockId !== block.id && (
          <>
            {/* Текст */}
            <Text
              x={0}
              y={0}
              width={block.width * scale}
              height={block.height * scale}
              text={block.text}
              fontSize={getTextFontSize(block)}
              fontFamily="Inter, system-ui, -apple-system, sans-serif"
              fill={getBlockTextColor()}
              align="center"
              verticalAlign="middle"
              listening={false}
            />
          </>
        )}
      </Group>
    );
  };

  // Вычисление точки пересечения линии с границей блока
  const getIntersectionPoint = (
    centerX: number, centerY: number, 
    targetX: number, targetY: number,
    blockX: number, blockY: number, 
    blockWidth: number, blockHeight: number
  ): Point => {
    const dx = targetX - centerX;
    const dy = targetY - centerY;
    
    // Вычисляем точку пересечения с прямоугольником
    const t = Math.min(
      Math.abs(blockWidth / 2 / dx),
      Math.abs(blockHeight / 2 / dy)
    );
    
    return {
      x: centerX + dx * t,
      y: centerY + dy * t
    };
  };

  // Отрисовка соединений со стрелками
  const renderConnections = () => {
    return connections.map((connection) => {
      const sourceBlock = blocks.find(b => b.id === connection.sourceId);
      const targetBlock = blocks.find(b => b.id === connection.targetId);
      
      if (!sourceBlock || !targetBlock) return null;
      
      const sourceCoords = getScreenCoordinates(sourceBlock.x, sourceBlock.y);
      const targetCoords = getScreenCoordinates(targetBlock.x, targetBlock.y);
      
      const sourceCenterX = sourceCoords.x + sourceBlock.width * scale / 2;
      const sourceCenterY = sourceCoords.y + sourceBlock.height * scale / 2;
      const targetCenterX = targetCoords.x + targetBlock.width * scale / 2;
      const targetCenterY = targetCoords.y + targetBlock.height * scale / 2;
      
      // Точки на границах блоков
      const startPoint = getIntersectionPoint(
        sourceCenterX, sourceCenterY,
        targetCenterX, targetCenterY,
        sourceCoords.x, sourceCoords.y,
        sourceBlock.width * scale, sourceBlock.height * scale
      );
      
      const endPoint = getIntersectionPoint(
        targetCenterX, targetCenterY,
        sourceCenterX, sourceCenterY,
        targetCoords.x, targetCoords.y,
        targetBlock.width * scale, targetBlock.height * scale
      );
      
      return (
        <Arrow
          key={connection.id}
          points={[startPoint.x, startPoint.y, endPoint.x, endPoint.y]}
          stroke={currentTheme === 'dark' ? "#3b82f6" : "#2563eb"}
          strokeWidth={4}
          fill={currentTheme === 'dark' ? "#3b82f6" : "#2563eb"}
          pointerLength={15}
          pointerWidth={12}
          onClick={() => {
            // Удаление соединения по клику
            const newConnections = connections.filter(c => c.id !== connection.id);
            setConnections(newConnections);
            saveToHistory(blocks, newConnections);
          }}
        />
      );
    });
  };

  // Отрисовка временной стрелки соединения
  const renderTempConnection = () => {
    if (!isConnecting || !connectionStart || !tempConnectionEnd) return null;

    const sourceBlock = blocks.find(b => b.id === connectionStart);
    if (!sourceBlock) return null;

    const sourceCoords = getScreenCoordinates(sourceBlock.x, sourceBlock.y);
    const sourceCenterX = sourceCoords.x + sourceBlock.width * scale / 2;
    const sourceCenterY = sourceCoords.y + sourceBlock.height * scale / 2;

    const startPoint = getIntersectionPoint(
      sourceCenterX, sourceCenterY,
      tempConnectionEnd.x, tempConnectionEnd.y,
      sourceCoords.x, sourceCoords.y,
      sourceBlock.width * scale, sourceBlock.height * scale
    );

    return (
      <Arrow
        points={[startPoint.x, startPoint.y, tempConnectionEnd.x, tempConnectionEnd.y]}
        stroke={currentTheme === 'dark' ? "#3b82f6" : "#2563eb"}
        strokeWidth={4}
        fill={currentTheme === 'dark' ? "#3b82f6" : "#2563eb"}
        pointerLength={15}
        pointerWidth={12}
        dash={[10, 5]}
        opacity={0.7}
        listening={false}
      />
    );
  };

  // Отрисовка блоков
  const renderBlocks = () => {
    return blocks.map(block => {
      switch (block.type) {
        case 'process':
          return renderProcessBlock(block);
        case 'condition':
          return renderConditionBlock(block);
        case 'start_end':
          return renderStartEndBlock(block);
        case 'input_output':
          return renderInputOutputBlock(block);
        case 'server':
        case 'container':
        case 'service':
        case 'network':
        case 'load-balancer':
        case 'firewall':
        case 'database':
        case 'monitoring':
        case 'object-storage':
        case 'cache':
        case 'message-queue':
        case 'cicd':
        case 'secrets':
        case 'api-gateway':
        case 'classifier':
        case 'volume':
        case 'config':
        case 'registry':
        case 'stack':
        case 'manager':
        case 'worker':
        case 'proxy':
        case 'logging':
        case 'tracing':
        case 'custom_component':
          return renderGenericBlock(block);
        default:
          return null;
      }
    });
  };

  // Отрисовка сетки
  const renderGrid = () => {
    const gridElements: React.ReactElement[] = [];
    
    // Если сетка отключена, возвращаем пустой массив
    if (!gridEnabled) return gridElements;
    
    const gridStep = gridSize;
    const maxCoordinate = 1000;

    if (stageSize.width === 0 || stageSize.height === 0) return gridElements;

    const { width, height } = stageSize;

    const borderX1 = offset.x - maxCoordinate * scale;
    const borderY1 = offset.y - maxCoordinate * scale;
    const borderX2 = offset.x + maxCoordinate * scale;
    const borderY2 = offset.y + maxCoordinate * scale;

    gridElements.push(
      <Rect
        key="border"
        x={borderX1}
        y={borderY1}
        width={borderX2 - borderX1}
        height={borderY2 - borderY1}
        fillEnabled={false}
        stroke="#9ca3af"
        strokeWidth={2}
        dash={[5, 5]}
      />
    );

    const showSmallLines = scale >= 1.5;

    for (let i = -maxCoordinate / gridStep; i <= maxCoordinate / gridStep; i++) {
      const x = i * gridStep;
      const y = i * gridStep;

      if (i % 5 === 0) {
        const screenX = offset.x + x * scale;
        if (screenX >= borderX1 && screenX <= borderX2) {
          const lineY1 = Math.max(0, borderY1);
          const lineY2 = Math.min(height, borderY2);
          
          if (lineY1 < lineY2) {
            gridElements.push(
              <Line
                key={`v-${i}`}
                points={[screenX, lineY1, screenX, lineY2]}
                stroke="#dbd1d1a0"
                strokeWidth={1.5}
              />
            );
          }
        }

        const screenY = offset.y + y * scale;
        if (screenY >= borderY1 && screenY <= borderY2) {
          const lineX1 = Math.max(0, borderX1);
          const lineX2 = Math.min(width, borderX2);
          
          if (lineX1 < lineX2) {
            gridElements.push(
              <Line
                key={`h-${i}`}
                points={[lineX1, screenY, lineX2, screenY]}
                stroke="#dbd1d1a0"
                strokeWidth={1.5}
              />
            );
          }
        }
      }
      else if (showSmallLines) {
        const screenX = offset.x + x * scale;
        if (screenX >= borderX1 && screenX <= borderX2) {
          const lineY1 = Math.max(0, borderY1);
          const lineY2 = Math.min(height, borderY2);
          
          if (lineY1 < lineY2) {
            gridElements.push(
              <Line
                key={`v-${i}`}
                points={[screenX, lineY1, screenX, lineY2]}
                stroke="#e5e7eb49"
                strokeWidth={1}
              />
            );
          }
        }

        const screenY = offset.y + y * scale;
        if (screenY >= borderY1 && screenY <= borderY2) {
          const lineX1 = Math.max(0, borderX1);
          const lineX2 = Math.min(width, borderX2);
          
          if (lineX1 < lineX2) {
            gridElements.push(
              <Line
                key={`h-${i}`}
                points={[lineX1, screenY, lineX2, screenY]}
                stroke="#e5e7eb49"
                strokeWidth={1}
              />
            );
          }
        }
      }
    }

    return gridElements;
  };

  // Сброс масштаба и положения
  const resetView = () => {
    const newScale = 5;
    if (containerRef.current) {
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      const newOffset = {
        x: width / 2,
        y: height / 2
      };
      setScale(newScale);
      setOffset(newOffset);
    }
  };

  const worldCoords = getWorldCoordinates(mousePosition.x, mousePosition.y);
  const selectedBlock = selectedBlockId ? blocks.find(block => block.id === selectedBlockId) : null;

  // Проверка мобильного устройства
  if (isMobile) {
    return <MobileRestriction />;
  }

  return (
    <>
      <Preloader isLoading={isLoading} />
      <div className={`h-screen flex flex-col overflow-hidden ${isLoading ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}>
      {/* Панель управления - скрыта на мобильных */}
      <div className="bg-background border-b p-2 items-center justify-between shrink-0 flex-wrap gap-2 hidden md:flex">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              className="p-2 rounded-full border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title={`${t.sidebar.undo} (Ctrl+Z)`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
              </svg>
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="p-2 rounded-full border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title={`${t.sidebar.redo} (Ctrl+Y)`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs text-muted-foreground whitespace-nowrap">
            {Math.round(scale * 100 / 5)}%
          </div>
          {(selectedBlockId || selectedBlockIds.length > 0) && (
            <button
              onClick={deleteSelectedBlocks}
              className="p-1.5 rounded-md border border-transparent hover:bg-muted"
              title={t.sidebar.delete}
            >
              <Trash className="text-destructive w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setShowImportModal(true)}
            className="p-1.5 rounded-md border border-transparent hover:bg-muted"
            title={t.export.import}
          >
            <Upload className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowExportModal(true)}
            className="p-1.5 rounded-md border border-transparent hover:bg-muted"
            title={t.sidebar.export}
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={resetView}
            className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded-md border border-border hover:bg-muted/80 whitespace-nowrap"
          >
            {t.settings.reset}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Боковое меню - скрыто на мобильных */}
        <div className={`${isSidebarCollapsed ? 'w-16' : 'w-64'} bg-background border-r overflow-hidden transition-all duration-300 flex-col hidden md:flex`}>
          {/* Кнопка сворачивания и заголовок */}
          <div className="p-4 border-b flex items-center justify-between shrink-0">
            {!isSidebarCollapsed && <h3 className="font-semibold">{t.categories.elements}</h3>}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-2 rounded hover:bg-muted transition-colors"
              title={isSidebarCollapsed ? t.sidebar.expandMenu : t.sidebar.collapseMenu}
            >
              <span className="text-xl">{isSidebarCollapsed ? '›' : '‹'}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 overscroll-contain scrollbar-hide">
            {/* Группировка по категориям */}
            {['compute', 'network', 'storage', 'security', 'monitoring', 'cache', 'integration', 'devops', 'docker', 'orchestration', 'observability', 'custom'].map((category) => {
              let categoryTools = draggableTools.filter(t => t.category === category);
              
              // Для категории custom показываем пользовательские компоненты
              if (category === 'custom') {
                if (!isAuth || userComponents.length === 0) return null;
                
                categoryTools = userComponents.map(component => ({
                  type: `custom_${component.id}`,
                  text: component.name,
                  description: component.description || 'Пользовательский компонент',
                  icon: Component,
                  category: 'custom',
                  color: '#8B5CF6',
                  component: component
                }));
              }
              
              if (categoryTools.length === 0) return null;
              
              const categoryNames: Record<string, string> = {
                compute: t.categories.calculations,
                network: t.categories.network,
                storage: t.categories.storage,
                security: t.categories.security,
                monitoring: t.categories.monitoring,
                cache: t.categories.caching,
                integration: t.categories.integration,
                devops: t.categories.devops,
                docker: t.categories.docker,
                orchestration: t.categories.orchestration,
                observability: t.categories.observability,
                custom: t.categories.custom
              };
              
              const categoryIcons: Record<string, React.ComponentType<any>> = {
                compute: Cpu,
                network: Network,
                storage: HardDrive,
                security: Shield,
                monitoring: Monitor,
                cache: Zap,
                integration: Link2,
                devops: Wrench,
                docker: Container,
                orchestration: Cog,
                observability: Eye,
                custom: Component
              };
              
              return (
                <div key={category} className="mb-6">
                  {isSidebarCollapsed ? (
                    <button
                      onClick={() => setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }))}
                      className="w-full p-2 rounded hover:bg-muted transition-colors flex items-center justify-center"
                      title={categoryNames[category]}
                    >
                      <span className="text-2xl">
                        {React.createElement(categoryIcons[category], { className: "w-6 h-6" })}
                      </span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }))}
                      className="w-full flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase mb-2 hover:text-foreground transition-colors"
                    >
                      <span>{categoryNames[category]}</span>
                      <span className={`transition-transform ${expandedCategories[category] ? 'rotate-90' : ''}`}>
                        ›
                      </span>
                    </button>
                  )}
                  {expandedCategories[category] && (
                    <div className="space-y-2">
                      {categoryTools.map((tool) => (
                      <div
                        key={tool.type}
                        draggable
                        onDragStart={(e) => handleToolDragStart(e, tool.type)}
                        onDragEnd={handleToolDragEnd}
                        className={`w-full ${isSidebarCollapsed ? 'p-2' : 'p-3'} rounded-lg border-2 transition-colors cursor-grab active:cursor-grabbing ${
                          selectedTool === tool.type 
                            ? 'border-gray-400 bg-gray-100 dark:bg-gray-700 dark:text-gray-100' 
                            : 'border-border hover:bg-muted'
                        }`}
                        onClick={() => {
                          setSelectedTool(tool.type);
                          setIsDraggingFromMenu(false);
                        }}
                        title={isSidebarCollapsed ? tool.text : undefined}
                      >
                        <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                          {(() => {
                            const IconComponent = tool.icon;
                            return <IconComponent className="w-6 h-6" />;
                          })()}
                          {!isSidebarCollapsed && (
                            <div>
                              <div className={`font-medium ${selectedTool === tool.type ? 'dark:text-gray-100' : ''}`}>{tool.text}</div>
                              <div className={`text-sm ${selectedTool === tool.type ? 'text-gray-600 dark:text-gray-300' : 'text-muted-foreground'}`}>{tool.description}</div>
                            </div>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

          </div>
        </div>

        {/* Координатная плоскость */}
        <div 
          ref={containerRef}
          className="flex-1 relative bg-background overflow-hidden mobile-canvas"
          style={{ 
            cursor: isDraggingFromMenu 
              ? 'grabbing' 
              : selectedTool 
                ? 'crosshair' 
                : isSelecting
                  ? 'crosshair'
                : isDragging 
                  ? 'grabbing' 
                  : 'grab' 
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDrag={handleDrag}
        >
          <Stage
            width={stageSize.width}
            height={stageSize.height}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onClick={handleStageClick}
            onTap={handleStageClick}
            ref={stageRef}
          >
            <Layer>
              {renderGrid()}
              {renderConnections()}
              {renderTempConnection()}
              {renderBlocks()}
              {renderDragPreview()}
              {renderSelectionBox()}
              <Transformer
                ref={transformerRef}
                boundBoxFunc={(oldBox, newBox) => {
                  if (newBox.width < 30 || newBox.height < 20) {
                    return oldBox;
                  }
                  return newBox;
                }}
                rotateEnabled={false}
                resizeEnabled={true}
                enabledAnchors={[
                  'top-left',
                  'top-center',
                  'top-right',
                  'middle-right',
                  'bottom-right',
                  'bottom-center',
                  'bottom-left',
                  'middle-left'
                ]}
              />
            </Layer>
          </Stage>

          {/* HTML иконки для блоков */}
          {blocks.map(block => {
            const IconComponent = getBlockIcon(block.type);
            
            // Получаем текущие координаты блока (включая перетаскивание)
            let currentX = block.x;
            let currentY = block.y;
            let currentWidth = block.width;
            let currentHeight = block.height;
            
            // Если блок перетаскивается, используем текущие координаты из Konva
            if (draggingBlockId === block.id && stageRef.current) {
              const stage = stageRef.current;
              const blockNode = stage.findOne(`#${block.id}`);
              if (blockNode) {
                const screenPos = blockNode.getAbsolutePosition();
                const worldPos = getWorldCoordinates(screenPos.x, screenPos.y);
                currentX = worldPos.x;
                currentY = worldPos.y;
                
                // Получаем текущий масштаб блока
                const scaleX = blockNode.scaleX();
                const scaleY = blockNode.scaleY();
                currentWidth = block.width * scaleX;
                currentHeight = block.height * scaleY;
              }
            }
            
            const screenCoords = getScreenCoordinates(currentX, currentY);
            
            // Размер иконки зависит от размера блока и масштаба
            const iconSize = Math.min(currentWidth * scale * 0.15, 20); // Уменьшил размер для угла
            const iconPadding = 4; // Отступ от края блока
            
            return (
              <div
                key={`icon-${block.id}-${forceUpdate}`} // Добавляем forceUpdate для принудительного обновления
                style={{
                  position: 'absolute',
                  left: screenCoords.x + iconPadding,
                  top: screenCoords.y + iconPadding,
                  width: iconSize,
                  height: iconSize,
                  opacity: 0.4,
                  color: getBlockTextColor(),
                  pointerEvents: 'none',
                  zIndex: 1,
                  transition: draggingBlockId === block.id ? 'none' : 'all 0.1s ease'
                }}
              >
                <IconComponent size={iconSize} />
              </div>
            );
          })}

          {/* Информация о состоянии */}
          <div className={`absolute bottom-4 left-4 px-3 py-2 rounded-lg text-sm backdrop-blur-sm ${
            currentTheme === 'dark' 
              ? 'bg-black/80 text-white' 
              : 'bg-white/90 text-gray-900 border border-gray-200 shadow-lg'
          }`}>
            {isDraggingFromMenu
              ? `${t.canvas.draggingMode}: ${getDefaultText(dragPreview?.type || 'process')} - ${t.canvas.releaseToPlace}`
              : selectedTool 
                ? `${t.canvas.creationMode}: ${getDefaultText(selectedTool)} - ${t.canvas.clickToPlace}`
                : isSelecting
                  ? t.canvas.frameSelection
                : isDragging 
                  ? t.canvas.planeMovement
                  : `${t.hotkeys.mouseWheel}, ${t.hotkeys.lmb}, ${t.hotkeys.ctrlLmb}`
            }
          </div>

          {/* Кнопки быстрого доступа */}
          <div className="absolute top-4 left-4 z-10">
            <QuickAccess 
              onOpenComponents={() => window.open('/component', '_blank')}
            />
          </div>

          {/* Кнопка соединения */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button
              onClick={() => {
                setIsConnecting(!isConnecting);
                setConnectionStart(null);
                setTempConnectionEnd(null);
              }}
              className={`px-3 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
                isConnecting 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : currentTheme === 'dark'
                    ? 'bg-black/80 text-white border-white/20'
                    : 'bg-white/90 text-gray-900 border-gray-200 shadow-lg'
              }`}
              title={t.sidebar.connectMode}
            >
              <Link2 className="w-4 h-4" />
              <span className="text-sm font-medium">{isConnecting ? t.sidebar.connecting : t.sidebar.connect}</span>
            </button>
            
            <button
              onClick={() => setShowValidator(true)}
              className={`px-3 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
                currentTheme === 'dark'
                  ? 'bg-black/80 text-white border-white/20'
                  : 'bg-white/90 text-gray-900 border-gray-200 shadow-lg'
              }`}
              title={t.sidebar.validateSchema}
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="text-sm font-medium">{t.sidebar.validation}</span>
            </button>
            
            {/* Горячие клавиши */}
            <div className={`px-3 py-2 rounded-lg text-xs backdrop-blur-sm ${
              currentTheme === 'dark' 
                ? 'bg-black/80 text-white' 
                : 'bg-white/90 text-gray-900 border border-gray-200 shadow-lg'
            }`}>
              <div className="font-medium mb-1.5">{t.hotkeys.title}</div>
              <div className="space-y-0.5">
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Ctrl+Z</kbd> - {t.hotkeys.undo.split(' - ')[1]}</div>
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Ctrl+Y</kbd> - {t.hotkeys.redo.split(' - ')[1]}</div>
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Ctrl+C</kbd> - {t.hotkeys.copy.split(' - ')[1]}</div>
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Ctrl+V</kbd> - {t.hotkeys.paste.split(' - ')[1]}</div>
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Delete</kbd> - {t.hotkeys.delete.split(' - ')[1]}</div>
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Ctrl+Click</kbd> - {t.hotkeys.multiSelect.split(' - ')[1]}</div>
                <div><kbd className={`px-1.5 py-0.5 rounded ${
                  currentTheme === 'dark' ? 'bg-white/20' : 'bg-gray-100 text-gray-800'
                }`}>Ctrl+ЛКМ</kbd> - {t.hotkeys.moveCamera.split(' - ')[1]}</div>
              </div>
            </div>
          </div>

          {/* Мировые координаты */}
          <div className={`absolute bottom-4 right-4 px-3 py-2 rounded-lg text-sm backdrop-blur-sm ${
            currentTheme === 'dark' 
              ? 'bg-black/80 text-white' 
              : 'bg-white/90 text-gray-900 border border-gray-200 shadow-lg'
          }`}>
            <div>X: {worldCoords.x.toFixed(1)} Y: {worldCoords.y.toFixed(1)}</div>
            {showPastePreview && (
              <div className="text-green-500 font-medium mt-1">
                {t.copyPaste.readyToPaste}: {copiedBlocks.length} {t.copyPaste.blocksCopied}
              </div>
            )}
          </div>

          {/* Input для редактирования текста */}
          {editingBlockId && (() => {
            const block = blocks.find(b => b.id === editingBlockId);
            if (!block) return null;
            const screenCoords = getScreenCoordinates(block.x, block.y);
            return (
              <div
                style={{
                  position: 'absolute',
                  left: `${screenCoords.x}px`,
                  top: `${screenCoords.y}px`,
                  width: `${block.width * scale}px`,
                  height: `${block.height * scale}px`,
                  pointerEvents: 'auto',
                }}
              >
                <Input
                  ref={inputRef}
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveEdit();
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      handleCancelEdit();
                    }
                  }}
                  onBlur={handleSaveEdit}
                  className="h-full w-full text-center border-2 border-blue-500"
                  style={{
                    fontSize: `${getTextFontSize(block)}px`,
                  }}
                />
              </div>
            );
          })()}

          {/* Панель редактирования блока */}
          {selectedBlock && (
            <div className={`absolute bottom-16 right-4 flex flex-col gap-2 p-3 rounded-lg backdrop-blur-sm ${
              currentTheme === 'dark'
                ? 'bg-black/90 text-white border border-white/20'
                : 'bg-white/95 text-gray-900 border border-gray-200 shadow-lg'
            }`}>
              {/* Кнопки изменения размера шрифта */}
              <div className="flex gap-2">
                <button
                  onClick={decreaseFontSize}
                  className={`p-2 rounded-lg transition-colors ${
                    currentTheme === 'dark'
                      ? 'hover:bg-white/10'
                      : 'hover:bg-gray-100'
                  }`}
                  title={t.sidebar.decreaseFont}
                >
                  <div className="flex items-center gap-1 text-xs">
                    <span>A</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>
                <button
                  onClick={increaseFontSize}
                  className={`p-2 rounded-lg transition-colors ${
                    currentTheme === 'dark'
                      ? 'hover:bg-white/10'
                      : 'hover:bg-gray-100'
                  }`}
                  title={t.sidebar.increaseFont}
                >
                  <div className="flex items-center gap-1 text-xs">
                    <span>A</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  </div>
                </button>
              </div>

              {/* Палитра цветов */}
              <div className="border-t pt-2">
                <div className="text-xs font-medium mb-2 opacity-70">Цвет блока:</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { name: 'Светлый', light: '#ffffff', dark: '#374151' },
                    { name: 'Красный', light: '#fee2e2', dark: '#7f1d1d' },
                    { name: 'Оранжевый', light: '#fed7aa', dark: '#7c2d12' },
                    { name: 'Желтый', light: '#fef9c3', dark: '#713f12' },
                    { name: 'Зеленый', light: '#dcfce7', dark: '#14532d' },
                    { name: 'Синий', light: '#dbeafe', dark: '#1e3a8a' },
                    { name: 'Фиолетовый', light: '#f3e8ff', dark: '#581c87' },
                    { name: 'Розовый', light: '#fce7f3', dark: '#831843' },
                  ].map((color) => {
                    const isActive = selectedBlock.color === (currentTheme === 'dark' ? color.dark : color.light);
                    return (
                      <button
                        key={color.name}
                        onClick={() => {
                          const newColor = currentTheme === 'dark' ? color.dark : color.light;
                          handleBlockChange(selectedBlock.id, { color: newColor });
                        }}
                        className={`w-7 h-7 rounded border-2 transition-all ${
                          isActive
                            ? 'border-primary scale-110'
                            : 'border-border hover:border-primary/50'
                        }`}
                        style={{ backgroundColor: currentTheme === 'dark' ? color.dark : color.light }}
                        title={color.name}
                      />
                    );
                  })}
                </div>
                <button
                  onClick={() => {
                    handleBlockChange(selectedBlock.id, { color: undefined });
                  }}
                  className="mt-2 w-full px-2 py-1 text-xs border border-border rounded hover:bg-muted transition-colors"
                >
                  {t.settings.reset}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Панель свойств - скрыта на мобильных */}
      {showPropertiesPanel && selectedBlock && (
        <div className={`absolute top-24 z-10 ${isSidebarCollapsed ? 'left-20' : 'left-68'} hidden md:block`}>
          <BlockPropertiesPanel
            block={selectedBlock}
            onClose={() => setShowPropertiesPanel(false)}
            onUpdate={handleBlockUpdate}
          />
        </div>
      )}

      {/* Модальное окно экспорта */}
      {showExportModal && (
        <ExportModal
          blocks={blocks}
          connections={connections}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {/* Модальное окно импорта */}
      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onImport={handleImportProject}
        />
      )}

      {/* Валидатор схемы */}
      {showValidator && (
        <SchemaValidator
          blocks={blocks}
          connections={connections}
          onClose={() => setShowValidator(false)}
        />
      )}

      {/* Модальное окно авторизации */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
        }}
        onSuccess={(token, userData) => {
          login(userData);
          window.dispatchEvent(new CustomEvent('authSuccess', { detail: { token, userData } }));
          setShowAuthModal(false);
        }}
      />

      {/* Модальное окно проектов */}
      <ProjectsModal
        isOpen={showProjectsModal}
        onClose={() => setShowProjectsModal(false)}
        onLoadProject={(schema) => {
          try {
            const data = JSON.parse(schema);
            if (data.blocks) setBlocks(data.blocks);
            if (data.connections) setConnections(data.connections);
            setShowProjectsModal(false);
          } catch (err) {
            console.error('Ошибка при загрузке проекта:', err);
          }
        }}
      />

      {/* Модальное окно сохранения проекта */}
      <SaveProjectModal
        isOpen={showSaveProjectModal}
        onClose={() => setShowSaveProjectModal(false)}
        onSuccess={() => {
          setShowProjectsModal(true);
        }}
      />

      {/* Модальное окно настроек */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        gridEnabled={gridEnabled}
        setGridEnabled={setGridEnabled}
        gridSize={gridSize}
        setGridSize={setGridSize}
        autoSave={autoSave}
        setAutoSave={setAutoSave}
      />

      {/* Модальное окно подтверждения */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={() => {
          if (confirmAction) {
            confirmAction();
          }
        }}
        message={t.projects.createNewConfirm}
        variant="default"
      />

      {/* Модальное окно валидации */}
      {showValidationModal && validationResult && (
        <ValidationModal
          validationResult={validationResult}
          blocks={blocks}
          connections={connections}
          onClose={() => setShowValidationModal(false)}
          onSaveAnyway={() => {
            setShowValidationModal(false);
            setShowSaveProjectModal(true);
          }}
          onApplyFix={(fix) => {
            // Здесь можно добавить логику автоматического исправления
            console.log('Applying fix:', fix);
            // Пока просто закрываем модальное окно
            setShowValidationModal(false);
          }}
        />
      )}

      {/* Уведомление о копировании */}
      {showCopyNotification && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <span>{copiedBlocks.length} {t.copyPaste.blocksCopied}</span>
        </div>
      )}

      {/* Мобильные компоненты */}
      <MobileToolbar
        onUndo={undo}
        onRedo={redo}
        onDelete={deleteSelectedBlocks}
        onImport={() => setShowImportModal(true)}
        onExport={() => setShowExportModal(true)}
        onReset={handleMobileReset}
        onZoomIn={handleMobileZoomIn}
        onZoomOut={handleMobileZoomOut}
        onAddElement={handleMobileAddElement}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        hasSelection={!!(selectedBlockId || selectedBlockIds.length > 0)}
        scale={scale}
      />

      <MobilePropertiesPanel
        block={selectedBlock || null}
        isOpen={showMobileProperties}
        onClose={() => setShowMobileProperties(false)}
        onUpdate={(blockId, updates) => {
          const updatedBlock = blocks.find(b => b.id === blockId);
          if (updatedBlock) {
            handleBlockUpdate({ ...updatedBlock, ...updates });
          }
        }}
      />

      <MobileNavigation
        user={user}
        onLogin={() => setShowAuthModal(true)}
        onLogout={logout}
        onLoadProject={(schema) => {
          try {
            const data = JSON.parse(schema);
            if (data.blocks) setBlocks(data.blocks);
            if (data.connections) setConnections(data.connections);
          } catch (err) {
            console.error('Ошибка при загрузке проекта:', err);
          }
        }}
        onNewProject={() => {
          if (confirm(t?.common?.confirmNewScheme || 'Вы уверены, что хотите создать новую схему?')) {
            setBlocks([]);
            setConnections([]);
            setSelectedBlockId(null);
            setSelectedBlockIds([]);
          }
        }}
        onSaveProject={() => {
          if (!user) {
            setShowAuthModal(true);
          } else {
            setShowSaveProjectModal(true);
          }
        }}
        onExport={() => setShowExportModal(true)}
        onSettings={() => setShowSettingsModal(true)}
      />
    </div>
    </>
  );
}
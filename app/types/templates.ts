export interface CustomIcon {
  id: string;
  name: string;
  svgPath: string;
  category: string;
  createdAt: Date;
}

export interface CustomComponent {
  id: string;
  name: string;
  description: string;
  icon: string;
  blocks: BlockTemplate[];
  connections: ConnectionTemplate[];
  category: string;
  tags: string[];
  isPublic: boolean;
  authorId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlockTemplate {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color?: string;
  fontSize?: number;
  isSelected?: boolean;
}

export interface ConnectionTemplate {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  blocks: BlockTemplate[];
  connections: ConnectionTemplate[];
  thumbnail?: string;
  isPublic: boolean;
  authorId?: string;
  createdAt: Date;
  updatedAt: Date;
  downloads: number;
  rating?: number;
}

export interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface UserTemplate extends Template {
  isFavorite: boolean;
  lastUsed?: Date;
}

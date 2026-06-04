export interface ServiceItem {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export interface ServiceCategory {
  category: string;
  items: ServiceItem[];
}

export type ComponentType = 'service' | 'box' | 'text' | 'note';
export type ConnectionStyle = 'sync' | 'async';
export type ConnectionDirection = 'forward' | 'reverse' | 'both';
export type PortPosition = 'n' | 'e' | 's' | 'w';
export type ContextTarget = { type: 'component' | 'connection'; id: string | number };

export interface DiagramComponent {
  id: string;
  type: ComponentType;
  serviceId: string | null;
  name: string;
  category: string | null;
  icon: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Connection {
  id: number;
  sourceId: string;
  sourcePort: PortPosition;
  targetId: string;
  targetPort: PortPosition;
  style: ConnectionStyle;
  label: string;
  direction: ConnectionDirection;
}

export interface DragData {
  type: 'service' | 'shape';
  serviceId?: string;
  shapeType?: string;
  name: string;
  category?: string;
  icon?: string;
}

export interface Point {
  x: number;
  y: number;
}

export type ContextMenuItem = {
  label: string;
  action: () => void;
  danger?: boolean;
  divider?: boolean;
};

import React from 'react';
import * as LucideIcons from 'lucide-react';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
export type IconVariant = 'default' | 'muted' | 'success' | 'failure' | 'warning' | 'primary' | 'inherit';

export interface IconProps {
  icon?: React.ComponentType<{ style?: React.CSSProperties; className?: string; size?: number | string }>;
  name?: keyof typeof LucideIcons;
  size?: IconSize;
  variant?: IconVariant;
  className?: string;
  style?: React.CSSProperties;
}

const SIZE_MAP: Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
};

const VARIANT_CLASS_MAP: Record<IconVariant, string> = {
  default: 'text-zinc-900 dark:text-white',
  muted: 'text-zinc-500 dark:text-zinc-400',
  success: 'text-emerald-600 dark:text-emerald-400',
  failure: 'text-rose-600 dark:text-rose-400',
  warning: 'text-amber-600 dark:text-amber-400',
  primary: 'text-zinc-900 dark:text-white',
  inherit: 'text-inherit',
};

export function Icon({
  icon: IconComponent,
  name,
  size = 'md',
  variant = 'inherit',
  className = '',
  style,
}: IconProps) {
  if (React.isValidElement(IconComponent)) {
    return IconComponent;
  }

  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size] || 16;

  // Resolve component from name if icon prop is not directly provided
  const Component = IconComponent || (name ? (LucideIcons[name] as React.ComponentType<{ style?: React.CSSProperties; className?: string; size?: number | string }>) : null);

  if (!Component) {
    return null;
  }

  const variantClass = VARIANT_CLASS_MAP[variant] || '';

  return (
    <Component
      style={{
        width: `${pixelSize}px`,
        height: `${pixelSize}px`,
        minWidth: `${pixelSize}px`,
        minHeight: `${pixelSize}px`,
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        boxSizing: 'border-box',
        ...style,
      }}
      className={`${variantClass} ${className}`.trim()}
    />
  );
}

// Re-export standard Lucide icon types and common institutional icons
export {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Clock,
  Calendar,
  CalendarCheck,
  GraduationCap,
  BookOpen,
  Users,
  Building,
  CreditCard,
  FileText,
  FileSpreadsheet,
  Download,
  Upload,
  Search,
  Filter,
  Plus,
  Trash2,
  Eye,
  Settings,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Server,
  Headphones,
  Receipt,
  Banknote,
  Database,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Check,
  X,
  Menu,
  Sun,
  Moon,
  LogOut,
  RefreshCw,
  ExternalLink,
  MoreVertical,
  HelpCircle,
} from 'lucide-react';

export default Icon;

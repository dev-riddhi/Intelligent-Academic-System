import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  Users,
  Building,
  Layers,
  BookOpen,
  Calendar,
  Clock,
  Settings,
  Database,
  DoorOpen,
  ShieldCheck,
  CalendarCheck,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '@/pages/auth';
import { PortalShell, type PortalNavItem } from '@/components/common';

const ADMIN_NAV_ITEMS: PortalNavItem[] = [
  { name: 'Dashboard', url: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Users', url: '/admin/users', icon: Users },
  { name: 'Roles & Permissions', url: '/admin/roles', icon: ShieldCheck },
  { name: 'Departments', url: '/admin/departments', icon: Building },
  { name: 'Buildings & Rooms', url: '/admin/rooms', icon: DoorOpen },
  { name: 'Programs', url: '/admin/programs', icon: Layers },
  { name: 'Batches', url: '/admin/batches', icon: Layers },
  { name: 'Classes', url: '/admin/classes', icon: GraduationCap },
  { name: 'Courses', url: '/admin/courses', icon: BookOpen },
  { name: 'Timetable', url: '/admin/timetable', icon: Clock },
  { name: 'Attendance', url: '/admin/attendance', icon: CalendarCheck },
  { name: 'Academic Years', url: '/admin/years', icon: Calendar },
  { name: 'Settings', url: '/admin/settings', icon: Settings },
  { name: 'Backups', url: '/admin/backups', icon: Database },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <PortalShell
      brandTitle="Admin"
      brandSubtitle="Control Panel"
      brandIcon={<ShieldAlert style={{ width: '16px', height: '16px', flexShrink: 0 }} />}
      navItems={ADMIN_NAV_ITEMS}
      userName={user?.name || 'Administrator'}
      userSubtitle={user?.email || 'admin@academia.edu'}
      userInitials={user?.avatarInitials || 'AD'}
      headerTitle="Administration"
      onLogout={handleLogout}
    />
  );
}

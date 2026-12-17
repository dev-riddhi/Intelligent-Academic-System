import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  Calendar,
  CheckCircle2,
  FileText,
  CreditCard,
  Award,
  NotebookPen,
} from 'lucide-react';
import { useAuth } from '@/pages/auth';
import { Badge, PortalShell, type PortalNavItem } from '@/components/common';
import { StudentProvider, useStudent } from '../provider';

const studentNavItems: PortalNavItem[] = [
  { name: 'Portal', url: '/student/portal', icon: LayoutDashboard },
  { name: 'Schedule', url: '/student/schedule', icon: Calendar },
  { name: 'Marks', url: '/student/marks', icon: Award },
  { name: 'Notes', url: '/student/notes', icon: NotebookPen },
  { name: 'Attendance', url: '/student/attendance', icon: CheckCircle2 },
  { name: 'Tuition', url: '/student/tuition', icon: CreditCard },
  { name: 'Documents', url: '/student/documents', icon: FileText },
];

export function StudentLayoutContent() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { portalData } = useStudent();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <PortalShell
      brandTitle="Scholar"
      brandSubtitle="Student"
      brandIcon={<GraduationCap style={{ width: '16px', height: '16px', flexShrink: 0 }} />}
      navItems={studentNavItems}
      userName={user?.name || 'Student'}
      userSubtitle={user?.email || '—'}
      userInitials={user?.avatarInitials || 'ST'}
      headerTitle="Student Portal"
      headerActions={
        portalData?.cumulativeGpa !== undefined ? (
          <Badge variant="success" size="md" icon={<Award style={{ width: '13px', height: '13px', flexShrink: 0 }} />}>
            CGPA {portalData.cumulativeGpa.toFixed(2)}
          </Badge>
        ) : undefined
      }
      onLogout={handleLogout}
    />
  );
}

export default function StudentLayout() {
  return (
    <StudentProvider>
      <StudentLayoutContent />
    </StudentProvider>
  );
}

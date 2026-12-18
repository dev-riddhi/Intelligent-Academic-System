import { Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, ShieldCheck, Building, DoorOpen, Layers, BookOpen, Calendar, Clock, CalendarDays, CalendarCheck, ClipboardList, Award, NotebookPen, Receipt, Banknote, FileSpreadsheet, Server, ShieldAlert, Headphones, FileCheck, Settings, Database } from 'lucide-react';
import { useStaffAccess } from '../provider/StaffAccess';
import { AdminDashboard } from '@/pages/admin/features/dashboard';
import { AdminUsers } from '@/pages/admin/features/users';
import { AdminStudents } from '@/pages/admin/features/students';
import { AdminRoles } from '@/pages/admin/features/roles';
import { AdminDepartments } from '@/pages/admin/features/departments';
import { AdminRooms } from '@/pages/admin/features/rooms';
import { AdminPrograms } from '@/pages/admin/features/programs';
import { AdminBatches } from '@/pages/admin/features/batches';
import { AdminClasses } from '@/pages/admin/features/classes';
import { AdminCourses } from '@/pages/admin/features/courses';
import { AdminYears } from '@/pages/admin/features/years';
import { AdminTimetable } from '@/pages/admin/features/timetable';
import { TeacherSections } from '@/pages/employee/features/sections';
import { TeacherTimetable } from '@/pages/employee/features/timetable';
import { AdminAttendance } from '@/pages/admin/features/attendance';
import StaffExams from './exams/StaffExams';
import { StaffMarks } from '@/pages/employee/features/marks';
import { StaffNotes } from '@/pages/employee/features/notes';
import { AccountsFees } from '@/pages/employee/features/fees';
import { AccountsPayroll } from '@/pages/employee/features/payroll';
import { AccountsLedgers } from '@/pages/employee/features/ledgers';
import { ITInfrastructure } from '@/pages/employee/features/infrastructure';
import { ITSecurity } from '@/pages/employee/features/security';
import { ITTickets } from '@/pages/employee/features/tickets';
import { AdminAccreditation } from '@/pages/admin/features/accreditation';
import { AdminSettings } from '@/pages/admin/features/settings';
import { AdminBackups } from '@/pages/admin/features/backups';

// Both portals use these pages. The menu and direct URL guard share the same grants.
export const staffPages = [
  { path: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, component: AdminDashboard, permission: 'dashboard:read' },
  { path: 'users', name: 'Users', icon: Users, component: AdminUsers, permission: 'users:read' },
  { path: 'students', name: 'Students', icon: GraduationCap, component: AdminStudents, permission: 'users:read' },
  { path: 'roles', name: 'Roles & Permissions', icon: ShieldCheck, component: AdminRoles, permission: 'roles:read' },
  { path: 'departments', name: 'Departments', icon: Building, component: AdminDepartments, permission: 'academics:read' },
  { path: 'rooms', name: 'Buildings & Rooms', icon: DoorOpen, component: AdminRooms, permission: 'academics:read' },
  { path: 'programs', name: 'Programs', icon: Layers, component: AdminPrograms, permission: 'academics:read' },
  { path: 'batches', name: 'Batches', icon: Layers, component: AdminBatches, permission: 'academics:read' },
  { path: 'classes', name: 'Classes', icon: GraduationCap, component: AdminClasses, permission: 'academics:read' },
  { path: 'courses', name: 'Courses', icon: BookOpen, component: AdminCourses, permission: 'academics:read' },
  { path: 'years', name: 'Academic Years', icon: Calendar, component: AdminYears, permission: 'academics:read' },
  { path: 'timetable', name: 'Timetable', icon: Clock, component: AdminTimetable, permission: 'academics:read' },
  { path: 'sections', name: 'Sections', icon: BookOpen, component: TeacherSections, permission: 'sections:read' },
  { path: 'my-timetable', name: 'Teaching schedule', icon: CalendarDays, component: TeacherTimetable, permission: 'timetable:read' },
  { path: 'attendance', name: 'Attendance', icon: CalendarCheck, component: AdminAttendance, permission: 'attendance:read' },
  { path: 'exams', name: 'Examinations', icon: ClipboardList, component: StaffExams, permission: 'exams:read' },
  { path: 'marks', name: 'Student marks', icon: Award, component: StaffMarks, permission: 'marks:read' },
  { path: 'notes', name: 'Class notes', icon: NotebookPen, component: StaffNotes, permission: 'notes:read' },
  { path: 'fees', name: 'Tuition & Fees', icon: Receipt, component: AccountsFees, permission: 'fees:read' },
  { path: 'payroll', name: 'Payroll', icon: Banknote, component: AccountsPayroll, permission: 'payroll:read' },
  { path: 'ledgers', name: 'General Ledger', icon: FileSpreadsheet, component: AccountsLedgers, permission: 'ledgers:read' },
  { path: 'infrastructure', name: 'Infrastructure', icon: Server, component: ITInfrastructure, permission: 'infrastructure:read' },
  { path: 'security', name: 'Security', icon: ShieldAlert, component: ITSecurity, permission: 'security:read' },
  { path: 'tickets', name: 'Tickets', icon: Headphones, component: ITTickets, permission: 'tickets:read' },
  { path: 'accreditation', name: 'Accreditation', icon: FileCheck, component: AdminAccreditation, permission: 'accreditation:read' },
  { path: 'settings', name: 'Settings', icon: Settings, component: AdminSettings, permission: 'settings:read' },
  { path: 'backups', name: 'Backups', icon: Database, component: AdminBackups, permission: 'backups:read' },
];

const employeeOnly = new Set(['sections', 'my-timetable', 'ledgers']);
export const adminPages = staffPages.filter(page => !employeeOnly.has(page.path));

export function StaffPage({ page }: { page: typeof staffPages[number] }) {
  const { can } = useStaffAccess();
  const Component = page.component;
  return can(page.permission) ? <Component /> : <Navigate to="/employee/dashboard" replace />;
}

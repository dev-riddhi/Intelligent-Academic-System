import { Routes, Route, Navigate } from 'react-router-dom';

import {
  Login,
  HomeRedirect,
  ProtectedRoute,
  PublicAuthRoute,
} from '@/pages/auth';

import {
  StudentLayout,
  StudentPortal,
  StudentSchedule,
  StudentAttendance,
  StudentDocuments,
  StudentTuition,
} from '@/pages/student';

import {
  EmployeeLayout,
  EmployeeDashboard,
  TeacherSections,
  TeacherTimetable,
  TeacherAttendance,
  TeacherGradebook,
  ITInfrastructure,
  ITSecurity,
  ITTickets,
  AccountsFees,
  AccountsPayroll,
  AccountsLedgers,
} from '@/pages/employee';

import {
  AdminLayout,
  AdminDashboard,
  AdminUsers,
  AdminDepartments,
  AdminPrograms,
  AdminBatches,
  AdminRooms,
  AdminCourses,
  AdminTimetable,
  AdminClasses,
  AdminAttendance,
  AdminYears,
  AdminAccreditation,
  AdminSettings,
  AdminBackups,
  AdminRoles,
} from '@/pages/admin';

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicAuthRoute>
            <Login />
          </PublicAuthRoute>
        }
      />

      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/portal" replace />} />
        <Route path="portal" element={<StudentPortal />} />
        <Route path="schedule" element={<StudentSchedule />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="documents" element={<StudentDocuments />} />
        <Route path="tuition" element={<StudentTuition />} />
      </Route>

      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRoles={['employee']}>
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/employee/dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboard />} />

        <Route path="sections" element={<TeacherSections />} />
        <Route path="timetable" element={<TeacherTimetable />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="gradebook" element={<TeacherGradebook />} />

        <Route path="infrastructure" element={<ITInfrastructure />} />
        <Route path="security" element={<ITSecurity />} />
        <Route path="tickets" element={<ITTickets />} />

        <Route path="fees" element={<AccountsFees />} />
        <Route path="payroll" element={<AccountsPayroll />} />
        <Route path="ledgers" element={<AccountsLedgers />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="roles" element={<AdminRoles />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="programs" element={<AdminPrograms />} />
        <Route path="batches" element={<AdminBatches />} />
        <Route path="rooms" element={<AdminRooms />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="timetable" element={<AdminTimetable />} />
        <Route path="classes" element={<AdminClasses />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="years" element={<AdminYears />} />
        <Route path="accreditation" element={<AdminAccreditation />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="backups" element={<AdminBackups />} />
      </Route>

      <Route path="/" element={<HomeRedirect />} />

      <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/students" element={<Navigate to="/admin/users" replace />} />
      <Route path="/faculty" element={<Navigate to="/admin/departments" replace />} />
      <Route path="/courses" element={<Navigate to="/admin/courses" replace />} />
      <Route path="/attendance" element={<Navigate to="/employee/attendance" replace />} />
      <Route path="/documents" element={<Navigate to="/student/documents" replace />} />
      <Route path="/settings" element={<Navigate to="/admin/settings" replace />} />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

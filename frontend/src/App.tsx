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

import { EmployeeLayout, EmployeeDashboard } from '@/pages/employee';
import { AdminLayout } from '@/pages/admin';
import { adminPages, StaffPage, staffPages } from '@/pages/employee/features/staffPages';
import StudentMarks from '@/pages/student/features/marks/StudentMarks';
import StudentNotes from '@/pages/student/features/notes/StudentNotes';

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
        <Route path="marks" element={<StudentMarks />} />
        <Route path="notes" element={<StudentNotes />} />
        <Route path="exams" element={<Navigate to="/student/marks" replace />} />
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

        <Route path="gradebook" element={<Navigate to="/employee/marks" replace />} />
        {staffPages.map(page => (
          <Route key={page.path} path={page.path === 'dashboard' ? 'overview' : page.path}
            element={<StaffPage page={page} />} />
        ))}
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
        {adminPages.map(page => (
          <Route key={page.path} path={page.path} element={<StaffPage page={page} />} />
        ))}
      </Route>

      <Route path="/" element={<HomeRedirect />} />

      <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/faculty" element={<Navigate to="/admin/departments" replace />} />
      <Route path="/courses" element={<Navigate to="/admin/courses" replace />} />
      <Route path="/attendance" element={<Navigate to="/employee/attendance" replace />} />
      <Route path="/documents" element={<Navigate to="/student/documents" replace />} />
      <Route path="/settings" element={<Navigate to="/admin/settings" replace />} />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

import { Routes, Route, Navigate } from 'react-router-dom';

import {
  Login,
  HomeRedirect,
  ProtectedRoute,
  PublicAuthRoute,
} from '@/features/auth';

import {
  StudentLayout,
  StudentPortal,
  StudentSchedule,
  StudentAttendance,
  StudentDocuments,
  StudentTuition,
  StudentExams,
  StudentRegistrations,
  StudentLibrary,
} from '@/features/student';

import {
  EmployeeLayout,
  EmployeeDashboard,
  TeacherSections,
  TeacherAttendance,
  TeacherGradebook,
  TeacherQuestionPapers,
  ITInfrastructure,
  ITSecurity,
  ITTickets,
  AccountsFees,
  AccountsInvoices,
  AccountsPayroll,
  AccountsLedgers,
  RegistrarWorkspace,
  CoeWorkspace,
  DeanWorkspace,
  HodWorkspace,
  CoordinatorWorkspace,
  ModerationWorkspace,
  LibraryWorkspace,
} from '@/features/employee';

import {
  AdminLayout,
  AdminDashboard,
  AdminUsers,
  AdminRoles,
  AdminEmployeeAttendance,
  AdminDepartments,
  AdminInstitutes,
  AdminRooms,
  AdminPrograms,
  AdminCourses,
  AdminYears,
  AdminSettings,
  AdminBackups,
} from '@/features/admin';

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
        <Route path="registrations" element={<StudentRegistrations />} />
        <Route path="exams" element={<StudentExams />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="documents" element={<StudentDocuments />} />
        <Route path="tuition" element={<StudentTuition />} />
        <Route path="library" element={<StudentLibrary />} />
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

        <Route path="sections" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['teacher', 'ta_lab_instructor']}><TeacherSections /></ProtectedRoute>} />
        <Route path="attendance" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['teacher', 'ta_lab_instructor']}><TeacherAttendance /></ProtectedRoute>} />
        <Route path="gradebook" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['teacher', 'ta_lab_instructor']}><TeacherGradebook /></ProtectedRoute>} />
        <Route path="question-papers" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['teacher', 'hod']}><TeacherQuestionPapers /></ProtectedRoute>} />

        <Route path="infrastructure" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['it']}><ITInfrastructure /></ProtectedRoute>} />
        <Route path="security" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['it']}><ITSecurity /></ProtectedRoute>} />
        <Route path="tickets" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['it']}><ITTickets /></ProtectedRoute>} />

        <Route path="fees" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['accounts']}><AccountsFees /></ProtectedRoute>} />
        <Route path="invoices" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['accounts']}><AccountsInvoices /></ProtectedRoute>} />
        <Route path="payroll" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['accounts']}><AccountsPayroll /></ProtectedRoute>} />
        <Route path="ledgers" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['accounts']}><AccountsLedgers /></ProtectedRoute>} />

        <Route path="registrar" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['registrar', 'vc', 'pro_vc']}><RegistrarWorkspace /></ProtectedRoute>} />
        <Route path="coe" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['coe']}><CoeWorkspace /></ProtectedRoute>} />
        <Route path="dean" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['dean', 'vc', 'pro_vc']}><DeanWorkspace /></ProtectedRoute>} />
        <Route path="hod" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['hod', 'dean', 'vc', 'pro_vc']}><HodWorkspace /></ProtectedRoute>} />
        <Route path="coordinator" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['program_coordinator', 'hod']}><CoordinatorWorkspace /></ProtectedRoute>} />
        <Route path="moderation" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['external_examiner', 'hod', 'teacher']}><ModerationWorkspace /></ProtectedRoute>} />
        <Route path="library" element={<ProtectedRoute allowedRoles={['employee', 'admin']} allowedEmployeeTypes={['librarian']}><LibraryWorkspace /></ProtectedRoute>} />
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
        <Route path="employee-attendance" element={<AdminEmployeeAttendance />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="institutes" element={<AdminInstitutes />} />
        <Route path="rooms" element={<AdminRooms />} />
        <Route path="programs" element={<AdminPrograms />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="years" element={<AdminYears />} />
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

import { relations } from "drizzle-orm";
import {
  users,
  userRefreshTokens,
  departments,
  programs,
  academicYears,
  semesters,
  batches,
  sections,
  courses,
  subjects,
  curriculums,
  curriculumSubjects,
  employees,
  facultyAssignments,
  timetables,
  students,
  studentEnrollments,
  studentGuardians,
  studentDocuments,
  attendance,
  exams,
  examResults,
  feePayments,
  studentFees,
  notifications,
  roles,
  permissions,
  rolePermissions,
  userRoles,
  employeeRoles,
  buildings,
  rooms,
  classes,
  employeeAttendance,
} from "./table/index";

export const usersRelations = relations(users, ({ one, many }) => ({
  employee: one(employees, {
    fields: [users.id],
    references: [employees.userId],
  }),
  student: one(students, {
    fields: [users.id],
    references: [students.userId],
  }),
  refreshTokens: many(userRefreshTokens),
  notifications: many(notifications),
  userRoles: many(userRoles),
}));

export const userRefreshTokensRelations = relations(
  userRefreshTokens,
  ({ one }) => ({
    user: one(users, {
      fields: [userRefreshTokens.userId],
      references: [users.id],
    }),
  })
);

export const departmentsRelations = relations(departments, ({ many }) => ({
  programs: many(programs),
  employees: many(employees),
  subjects: many(subjects),
  courses: many(courses),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  department: one(departments, {
    fields: [programs.departmentId],
    references: [departments.id],
  }),
  batches: many(batches),
  enrollments: many(studentEnrollments),
}));

export const academicYearsRelations = relations(academicYears, ({ many }) => ({
  batches: many(batches),
  curriculums: many(curriculums),
  facultyAssignments: many(facultyAssignments),
  exams: many(exams),
  enrollments: many(studentEnrollments),
}));

export const semestersRelations = relations(semesters, ({ one, many }) => ({
  batch: one(batches, {
    fields: [semesters.batchId],
    references: [batches.id],
  }),
  curriculumSubjects: many(curriculumSubjects),
  facultyAssignments: many(facultyAssignments),
  attendanceRecords: many(attendance),
}));

export const batchesRelations = relations(batches, ({ one, many }) => ({
  program: one(programs, {
    fields: [batches.programId],
    references: [programs.id],
  }),
  academicYear: one(academicYears, {
    fields: [batches.academicYearId],
    references: [academicYears.id],
  }),
  sections: many(sections),
  semesters: many(semesters),
  facultyAssignments: many(facultyAssignments),
  enrollments: many(studentEnrollments),
}));

export const sectionsRelations = relations(sections, ({ one }) => ({
  batch: one(batches, {
    fields: [sections.batchId],
    references: [batches.id],
  }),
}));

export const coursesRelations = relations(courses, ({ one }) => ({
  department: one(departments, {
    fields: [courses.departmentId],
    references: [departments.id],
  }),
  batch: one(batches, {
    fields: [courses.batchId],
    references: [batches.id],
  }),
  semester: one(semesters, {
    fields: [courses.semesterId],
    references: [semesters.id],
  }),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  department: one(departments, {
    fields: [subjects.departmentId],
    references: [departments.id],
  }),
  curriculumSubjects: many(curriculumSubjects),
  facultyAssignments: many(facultyAssignments),
  timetables: many(timetables),
  exams: many(exams),
  attendanceRecords: many(attendance),
}));

export const curriculumsRelations = relations(curriculums, ({ one, many }) => ({
  program: one(programs, {
    fields: [curriculums.programId],
    references: [programs.id],
  }),
  academicYear: one(academicYears, {
    fields: [curriculums.academicYearId],
    references: [academicYears.id],
  }),
  curriculumSubjects: many(curriculumSubjects),
}));

export const curriculumSubjectsRelations = relations(
  curriculumSubjects,
  ({ one }) => ({
    curriculum: one(curriculums, {
      fields: [curriculumSubjects.curriculumId],
      references: [curriculums.id],
    }),
    subject: one(subjects, {
      fields: [curriculumSubjects.subjectId],
      references: [subjects.id],
    }),
    semester: one(semesters, {
      fields: [curriculumSubjects.semesterId],
      references: [semesters.id],
    }),
  })
);

export const employeesRelations = relations(employees, ({ one, many }) => ({
  user: one(users, {
    fields: [employees.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [employees.departmentId],
    references: [departments.id],
  }),
  facultyAssignments: many(facultyAssignments),
  timetables: many(timetables),
  notifications: many(notifications),
  employeeRoles: many(employeeRoles),
}));

export const facultyAssignmentsRelations = relations(
  facultyAssignments,
  ({ one }) => ({
    employee: one(employees, {
      fields: [facultyAssignments.employeeId],
      references: [employees.id],
    }),
    subject: one(subjects, {
      fields: [facultyAssignments.subjectId],
      references: [subjects.id],
    }),
    batch: one(batches, {
      fields: [facultyAssignments.batchId],
      references: [batches.id],
    }),
    semester: one(semesters, {
      fields: [facultyAssignments.semesterId],
      references: [semesters.id],
    }),
    academicYear: one(academicYears, {
      fields: [facultyAssignments.academicYearId],
      references: [academicYears.id],
    }),
  })
);

export const timetablesRelations = relations(timetables, ({ one }) => ({
  class: one(classes, {
    fields: [timetables.classId],
    references: [classes.id],
  }),
  batch: one(batches, {
    fields: [timetables.batchId],
    references: [batches.id],
  }),
  semester: one(semesters, {
    fields: [timetables.semesterId],
    references: [semesters.id],
  }),
  subject: one(subjects, {
    fields: [timetables.subjectId],
    references: [subjects.id],
  }),
  faculty: one(employees, {
    fields: [timetables.facultyId],
    references: [employees.id],
  }),
  room: one(rooms, {
    fields: [timetables.roomId],
    references: [rooms.id],
  }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, {
    fields: [students.userId],
    references: [users.id],
  }),
  enrollments: many(studentEnrollments),
  guardians: many(studentGuardians),
  documents: many(studentDocuments),
  attendanceRecords: many(attendance),
  examResults: many(examResults),
  feePayments: many(feePayments),
  notifications: many(notifications),
}));

export const studentEnrollmentsRelations = relations(
  studentEnrollments,
  ({ one }) => ({
    student: one(students, {
      fields: [studentEnrollments.studentId],
      references: [students.id],
    }),
    program: one(programs, {
      fields: [studentEnrollments.programId],
      references: [programs.id],
    }),
    academicYear: one(academicYears, {
      fields: [studentEnrollments.academicYearId],
      references: [academicYears.id],
    }),
    batch: one(batches, {
      fields: [studentEnrollments.batchId],
      references: [batches.id],
    }),
    class: one(classes, {
      fields: [studentEnrollments.classId],
      references: [classes.id],
    }),
  })
);

export const studentGuardiansRelations = relations(
  studentGuardians,
  ({ one }) => ({
    student: one(students, {
      fields: [studentGuardians.studentId],
      references: [students.id],
    }),
  })
);

export const studentDocumentsRelations = relations(
  studentDocuments,
  ({ one }) => ({
    student: one(students, {
      fields: [studentDocuments.studentId],
      references: [students.id],
    }),
  })
);

export const attendanceRelations = relations(attendance, ({ one }) => ({
  student: one(students, {
    fields: [attendance.studentId],
    references: [students.id],
  }),
  batch: one(batches, {
    fields: [attendance.batchId],
    references: [batches.id],
  }),
  semester: one(semesters, {
    fields: [attendance.semesterId],
    references: [semesters.id],
  }),
  subject: one(subjects, {
    fields: [attendance.subjectId],
    references: [subjects.id],
  }),
  timetable: one(timetables, {
    fields: [attendance.timetableId],
    references: [timetables.id],
  }),
}));

export const examsRelations = relations(exams, ({ one, many }) => ({
  batch: one(batches, { fields: [exams.batchId], references: [batches.id] }),
  class: one(classes, { fields: [exams.classId], references: [classes.id] }),
  semester: one(semesters, { fields: [exams.semesterId], references: [semesters.id] }),
  subject: one(subjects, {
    fields: [exams.subjectId],
    references: [subjects.id],
  }),
  academicYear: one(academicYears, {
    fields: [exams.academicYearId],
    references: [academicYears.id],
  }),
  examResults: many(examResults),
}));

export const examResultsRelations = relations(examResults, ({ one }) => ({
  exam: one(exams, {
    fields: [examResults.examId],
    references: [exams.id],
  }),
  student: one(students, {
    fields: [examResults.studentId],
    references: [students.id],
  }),
}));

export const feePaymentsRelations = relations(feePayments, ({ one }) => ({
  student: one(students, {
    fields: [feePayments.studentId],
    references: [students.id],
  }),
}));

export const studentFeesRelations = relations(studentFees, ({ one }) => ({
  student: one(students, {
    fields: [studentFees.studentId],
    references: [students.id],
  }),
  batch: one(batches, {
    fields: [studentFees.batchId],
    references: [batches.id],
  }),
  semester: one(semesters, {
    fields: [studentFees.semesterId],
    references: [semesters.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  student: one(students, {
    fields: [notifications.studentId],
    references: [students.id],
  }),
  employee: one(employees, {
    fields: [notifications.employeeId],
    references: [employees.id],
  }),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  rolePermissions: many(rolePermissions),
  userRoles: many(userRoles),
  employeeRoles: many(employeeRoles),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  rolePermissions: many(rolePermissions),
}));

export const rolePermissionsRelations = relations(
  rolePermissions,
  ({ one }) => ({
    role: one(roles, {
      fields: [rolePermissions.roleId],
      references: [roles.id],
    }),
    permission: one(permissions, {
      fields: [rolePermissions.permissionId],
      references: [permissions.id],
    }),
  })
);

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, {
    fields: [userRoles.userId],
    references: [users.id],
  }),
  role: one(roles, {
    fields: [userRoles.roleId],
    references: [roles.id],
  }),
}));

export const employeeRolesRelations = relations(employeeRoles, ({ one }) => ({
  employee: one(employees, {
    fields: [employeeRoles.employeeId],
    references: [employees.id],
  }),
  role: one(roles, {
    fields: [employeeRoles.roleId],
    references: [roles.id],
  }),
}));

export const buildingsRelations = relations(buildings, ({ many }) => ({
  rooms: many(rooms),
}));

export const roomsRelations = relations(rooms, ({ one }) => ({
  building: one(buildings, {
    fields: [rooms.buildingId],
    references: [buildings.id],
  }),
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
  program: one(programs, {
    fields: [classes.programId],
    references: [programs.id],
  }),
  batch: one(batches, {
    fields: [classes.batchId],
    references: [batches.id],
  }),
  timetables: many(timetables),
}));

export const employeeAttendanceRelations = relations(
  employeeAttendance,
  ({ one }) => ({
    employee: one(employees, {
      fields: [employeeAttendance.employeeId],
      references: [employees.id],
    }),
  })
);

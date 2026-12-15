import { relations } from "drizzle-orm";
import {
  employeeRefreshTokens,
  studentRefreshTokens,
  departments,
  programs,
  academicYears,
  semesters,
  batches,
  sections,
  classes,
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
  employeeAttendance,
  studentAttendance,
  exams,
  examResults,
  feePayments,
  feeInvoices,
  notifications,
  roles,
  permissions,
  rolePermissions,
  employeeRoles,
  rooms,
  buildings,
  examQuestionPapers,
  examModerationCommittees,
  examSchedules,
  examAdmitCards,
  studentCourseRegistrations,
  libraryBooks,
  libraryBorrowings,
} from "./table/index";

export const employeeRefreshTokensRelations = relations(
  employeeRefreshTokens,
  ({ one }) => ({
    employee: one(employees, {
      fields: [employeeRefreshTokens.employeeId],
      references: [employees.id],
    }),
  })
);

export const studentRefreshTokensRelations = relations(
  studentRefreshTokens,
  ({ one }) => ({
    student: one(students, {
      fields: [studentRefreshTokens.studentId],
      references: [students.id],
    }),
  })
);

export const departmentsRelations = relations(departments, ({ many }) => ({
  programs: many(programs),
  employees: many(employees),
  subjects: many(subjects),
  courses: many(courses),
  moderationCommittees: many(examModerationCommittees),
  employeeRoles: many(employeeRoles),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  department: one(departments, {
    fields: [programs.departmentId],
    references: [departments.id],
  }),
  students: many(students),
  classes: many(classes),
  courses: many(courses),
  batches: many(batches),
  enrollments: many(studentEnrollments),
}));

export const academicYearsRelations = relations(academicYears, ({ many }) => ({
  classes: many(classes),
  batches: many(batches),
  curriculums: many(curriculums),
  facultyAssignments: many(facultyAssignments),
  timetables: many(timetables),
  exams: many(exams),
  enrollments: many(studentEnrollments),
}));

export const semestersRelations = relations(semesters, ({ many }) => ({
  curriculumSubjects: many(curriculumSubjects),
  classes: many(classes),
  enrollments: many(studentEnrollments),
  feePayments: many(feePayments),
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
}));

export const sectionsRelations = relations(sections, ({ one, many }) => ({
  batch: one(batches, {
    fields: [sections.batchId],
    references: [batches.id],
  }),
  classes: many(classes),
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
  program: one(programs, {
    fields: [classes.programId],
    references: [programs.id],
  }),
  academicYear: one(academicYears, {
    fields: [classes.academicYearId],
    references: [academicYears.id],
  }),
  semesterRef: one(semesters, {
    fields: [classes.semesterId],
    references: [semesters.id],
  }),
  sectionRef: one(sections, {
    fields: [classes.sectionId],
    references: [sections.id],
  }),
  enrollments: many(studentEnrollments),
  facultyAssignments: many(facultyAssignments),
  timetables: many(timetables),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  department: one(departments, {
    fields: [courses.departmentId],
    references: [departments.id],
  }),
  program: one(programs, {
    fields: [courses.programId],
    references: [programs.id],
  }),
  studentAttendanceRecords: many(studentAttendance),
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
  department: one(departments, {
    fields: [employees.departmentId],
    references: [departments.id],
  }),
  employeeRoles: many(employeeRoles),
  refreshTokens: many(employeeRefreshTokens),
  attendanceRecords: many(employeeAttendance),
  facultyAssignments: many(facultyAssignments),
  timetables: many(timetables),
  notifications: many(notifications),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  program: one(programs, {
    fields: [students.programId],
    references: [programs.id],
  }),
  refreshTokens: many(studentRefreshTokens),
  enrollments: many(studentEnrollments),
  guardians: many(studentGuardians),
  documents: many(studentDocuments),
  attendanceRecords: many(studentAttendance),
  examResults: many(examResults),
  feePayments: many(feePayments),
  feeInvoices: many(feeInvoices),
  notifications: many(notifications),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  rolePermissions: many(rolePermissions),
  employeeRoles: many(employeeRoles),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  rolePermissions: many(rolePermissions),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolePermissions.roleId],
    references: [roles.id],
  }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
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
  department: one(departments, {
    fields: [employeeRoles.departmentId],
    references: [departments.id],
  }),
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

export const studentAttendanceRelations = relations(
  studentAttendance,
  ({ one }) => ({
    student: one(students, {
      fields: [studentAttendance.studentId],
      references: [students.id],
    }),
    course: one(courses, {
      fields: [studentAttendance.courseId],
      references: [courses.id],
    }),
    markedByEmployee: one(employees, {
      fields: [studentAttendance.markedByEmployeeId],
      references: [employees.id],
    }),
  })
);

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
    class: one(classes, {
      fields: [facultyAssignments.classId],
      references: [classes.id],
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
  subject: one(subjects, {
    fields: [timetables.subjectId],
    references: [subjects.id],
  }),
  faculty: one(employees, {
    fields: [timetables.facultyId],
    references: [employees.id],
  }),
  academicYear: one(academicYears, {
    fields: [timetables.academicYearId],
    references: [academicYears.id],
  }),
  room: one(rooms, {
    fields: [timetables.roomId],
    references: [rooms.id],
  }),
}));

export const studentEnrollmentsRelations = relations(
  studentEnrollments,
  ({ one, many }) => ({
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
    semester: one(semesters, {
      fields: [studentEnrollments.semesterId],
      references: [semesters.id],
    }),
    class: one(classes, {
      fields: [studentEnrollments.classId],
      references: [classes.id],
    }),
    courseRegistrations: many(studentCourseRegistrations),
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

export const examsRelations = relations(exams, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [exams.subjectId],
    references: [subjects.id],
  }),
  academicYear: one(academicYears, {
    fields: [exams.academicYearId],
    references: [academicYears.id],
  }),
  examResults: many(examResults),
  questionPapers: many(examQuestionPapers),
  schedules: many(examSchedules),
  moderationCommittees: many(examModerationCommittees),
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
  invoice: one(feeInvoices, {
    fields: [feePayments.invoiceId],
    references: [feeInvoices.id],
  }),
}));

export const feeInvoicesRelations = relations(feeInvoices, ({ one, many }) => ({
  student: one(students, {
    fields: [feeInvoices.studentId],
    references: [students.id],
  }),
  payments: many(feePayments),
}));

export const buildingsRelations = relations(buildings, ({ many }) => ({
  rooms: many(rooms),
}));

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  buildingRef: one(buildings, {
    fields: [rooms.buildingId],
    references: [buildings.id],
  }),
  timetables: many(timetables),
  examSchedules: many(examSchedules),
}));

export const examQuestionPapersRelations = relations(
  examQuestionPapers,
  ({ one }) => ({
    exam: one(exams, {
      fields: [examQuestionPapers.examId],
      references: [exams.id],
    }),
    subject: one(subjects, {
      fields: [examQuestionPapers.subjectId],
      references: [subjects.id],
    }),
    submittedByEmployee: one(employees, {
      fields: [examQuestionPapers.submittedBy],
      references: [employees.id],
    }),
  })
);

export const examModerationCommitteesRelations = relations(
  examModerationCommittees,
  ({ one }) => ({
    department: one(departments, {
      fields: [examModerationCommittees.departmentId],
      references: [departments.id],
    }),
    academicYear: one(academicYears, {
      fields: [examModerationCommittees.academicYearId],
      references: [academicYears.id],
    }),
    exam: one(exams, {
      fields: [examModerationCommittees.examId],
      references: [exams.id],
    }),
    employee: one(employees, {
      fields: [examModerationCommittees.employeeId],
      references: [employees.id],
    }),
  })
);

export const examSchedulesRelations = relations(examSchedules, ({ one }) => ({
  exam: one(exams, {
    fields: [examSchedules.examId],
    references: [exams.id],
  }),
  class: one(classes, {
    fields: [examSchedules.classId],
    references: [classes.id],
  }),
  room: one(rooms, {
    fields: [examSchedules.roomId],
    references: [rooms.id],
  }),
  invigilator: one(employees, {
    fields: [examSchedules.invigilatorId],
    references: [employees.id],
  }),
}));

export const studentCourseRegistrationsRelations = relations(
  studentCourseRegistrations,
  ({ one }) => ({
    enrollment: one(studentEnrollments, {
      fields: [studentCourseRegistrations.enrollmentId],
      references: [studentEnrollments.id],
    }),
    subject: one(subjects, {
      fields: [studentCourseRegistrations.subjectId],
      references: [subjects.id],
    }),
  })
);

export const examAdmitCardsRelations = relations(examAdmitCards, ({ one }) => ({
  student: one(students, {
    fields: [examAdmitCards.studentId],
    references: [students.id],
  }),
  academicYear: one(academicYears, {
    fields: [examAdmitCards.academicYearId],
    references: [academicYears.id],
  }),
  semester: one(semesters, {
    fields: [examAdmitCards.semesterId],
    references: [semesters.id],
  }),
}));

export const libraryBooksRelations = relations(libraryBooks, ({ many }) => ({
  borrowings: many(libraryBorrowings),
}));

export const libraryBorrowingsRelations = relations(
  libraryBorrowings,
  ({ one }) => ({
    book: one(libraryBooks, {
      fields: [libraryBorrowings.bookId],
      references: [libraryBooks.id],
    }),
  })
);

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

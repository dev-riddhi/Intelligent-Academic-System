import { pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role_enum", [
  "ADMIN",
  "EMPLOYEE",
  "STUDENT",
]);

export const roleTypeEnum = pgEnum("role_type_enum", [
  "TEACHER",
  "IT",
  "ACCOUNTS",
  "STAFF",
  "VC",
  "PRO_VC",
  "REGISTRAR",
  "COE",
  "DEAN",
  "HOD",
  "PROGRAM_COORDINATOR",
  "LIBRARIAN",
  "TA_LAB_INSTRUCTOR",
  "EXTERNAL_EXAMINER",
]);

export const employmentTypeEnum = pgEnum("employment_type_enum", [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "ADJUNCT",
]);

export const subjectTypeEnum = pgEnum("subject_type_enum", [
  "THEORY",
  "PRACTICAL",
  "LAB",
  "PROJECT",
]);

export const dayOfWeekEnum = pgEnum("day_of_week_enum", [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);

export const examTypeEnum = pgEnum("exam_type_enum", [
  "MIDTERM",
  "FINAL",
  "QUIZ",
  "ASSIGNMENT",
  "PRACTICAL",
]);

export const paymentMethodEnum = pgEnum("payment_method_enum", [
  "CASH",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "BANK_TRANSFER",
  "UPI",
  "ONLINE",
]);

export const paymentStatusEnum = pgEnum("payment_status_enum", [
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
]);

export const notificationTypeEnum = pgEnum("notification_type_enum", [
  "INFO",
  "WARNING",
  "ALERT",
  "SYSTEM",
  "ACADEMIC",
  "FEE",
]);

export const genderEnum = pgEnum("gender_enum", [
  "MALE",
  "FEMALE",
  "OTHER",
]);

export const enrollmentStatusEnum = pgEnum("enrollment_status_enum", [
  "ACTIVE",
  "COMPLETED",
  "DROPPED",
  "SUSPENDED",
]);

export const attendanceStatusEnum = pgEnum("attendance_status_enum", [
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
]);

export const assignmentRoleEnum = pgEnum("assignment_role_enum", [
  "PRIMARY_FACULTY",
  "CO_FACULTY",
  "TA",
  "LAB_INSTRUCTOR",
]);

export const routineStatusEnum = pgEnum("routine_status_enum", [
  "DRAFT",
  "PENDING_HOD_APPROVAL",
  "APPROVED",
  "REJECTED",
]);

export const questionPaperStatusEnum = pgEnum("question_paper_status_enum", [
  "DRAFT",
  "SUBMITTED_FOR_MODERATION",
  "REVISION_REQUESTED",
  "MODERATED",
  "COE_APPROVED",
  "PUBLISHED",
]);

export const examStatusEnum = pgEnum("exam_status_enum", [
  "DRAFT",
  "SCHEDULED",
  "MARKS_SUBMITTED",
  "COE_VERIFIED",
  "PUBLISHED",
]);

export const examScheduleStatusEnum = pgEnum("exam_schedule_status_enum", [
  "DRAFT",
  "PUBLISHED",
  "CANCELLED",
]);

export const roomTypeEnum = pgEnum("room_type_enum", [
  "CLASSROOM",
  "LAB",
  "EXAM_HALL",
  "AUDITORIUM",
]);

export const courseRegistrationStatusEnum = pgEnum(
  "course_registration_status_enum",
  [
    "ADVISOR_PENDING",
    "ADVISOR_APPROVED",
    "REGISTERED",
    "DROPPED",
    "CREDIT_TRANSFERRED",
  ]
);

export const moderatorRoleEnum = pgEnum("moderator_role_enum", [
  "INTERNAL_MODERATOR",
  "EXTERNAL_EXAMINER",
]);

export const invoiceStatusEnum = pgEnum("invoice_status_enum", [
  "UNPAID",
  "PARTIALLY_PAID",
  "PAID",
  "WAIVED",
  "CANCELLED",
]);

export const employeeAttendanceStatusEnum = pgEnum(
  "employee_attendance_status_enum",
  ["PRESENT", "ABSENT", "LEAVE", "LATE"]
);

export const studentAttendanceStatusEnum = pgEnum(
  "student_attendance_status_enum",
  ["PRESENT", "ABSENT", "LATE"]
);

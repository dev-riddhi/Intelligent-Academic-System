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

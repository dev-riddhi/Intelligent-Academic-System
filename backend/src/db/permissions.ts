// Only expose write grants for features that actually have mutation routes.
export const employeeFeatures = {
  sections: ["View assigned sections"],
  timetable: ["View personal teaching schedule"],
  attendance: ["View attendance records", "Mark and update attendance"],
  exams: ["View examinations", "Create examinations"],
  marks: ["View student marks", "Manage student marks"],
  notes: ["View class notes", "Publish and manage class notes"],
  fees: ["View tuition payments", "Record fee payments"],
  payroll: ["View payroll", "Manage payroll and employee salaries"],
  ledgers: ["View general ledgers"],
  infrastructure: ["View IT infrastructure"],
  security: ["View security activity"],
  tickets: ["View support tickets", "Create and update tickets"],
} as const;

export type EmployeeFeature = keyof typeof employeeFeatures;

export const SEED_PERMISSIONS = [
  { name: "users:read", description: "View users and directory", module: "Users" },
  { name: "users:write", description: "Create and edit users", module: "Users" },
  { name: "users:delete", description: "Delete users", module: "Users" },
  { name: "students:read", description: "View students directory", module: "Students" },
  { name: "students:write", description: "Create and edit students", module: "Students" },
  { name: "enrollments:read", description: "View student enrollments", module: "Enrollments" },
  { name: "enrollments:write", description: "Manage student enrollments", module: "Enrollments" },
  { name: "employees:read", description: "View employees directory", module: "Employees" },
  { name: "employees:write", description: "Create and edit employees", module: "Employees" },
  { name: "roles:read", description: "View roles and permissions", module: "Roles" },
  { name: "roles:write", description: "Create, edit, and assign roles", module: "Roles" },
  { name: "academics:read", description: "View all academic structure modules", module: "Academics" },
  { name: "academics:write", description: "Manage all academic structure modules", module: "Academics" },
  { name: "departments:read", description: "View departments", module: "Departments" },
  { name: "departments:write", description: "Create and manage departments", module: "Departments" },
  { name: "programs:read", description: "View academic programs", module: "Programs" },
  { name: "programs:write", description: "Create and manage academic programs", module: "Programs" },
  { name: "courses:read", description: "View courses", module: "Courses" },
  { name: "courses:write", description: "Create and manage courses", module: "Courses" },
  { name: "academic_years:read", description: "View academic years", module: "Academic Years" },
  { name: "academic_years:write", description: "Create and manage academic years", module: "Academic Years" },
  { name: "batches:read", description: "View batches", module: "Batches" },
  { name: "batches:write", description: "Create and manage batches", module: "Batches" },
  { name: "classes:read", description: "View classes", module: "Classes" },
  { name: "classes:write", description: "Create and manage classes", module: "Classes" },
  { name: "semesters:read", description: "View semesters", module: "Semesters" },
  { name: "semesters:write", description: "Create and manage semesters", module: "Semesters" },
  { name: "buildings:read", description: "View buildings", module: "Buildings" },
  { name: "buildings:write", description: "Create and manage buildings", module: "Buildings" },
  { name: "rooms:read", description: "View rooms", module: "Rooms" },
  { name: "rooms:write", description: "Create and manage rooms", module: "Rooms" },
  { name: "timetable:write", description: "Create and manage batch timetables", module: "Timetable" },
  ...Object.entries(employeeFeatures).flatMap(([feature, [read, write]]) => {
    const module = feature[0].toUpperCase() + feature.slice(1);
    const grants: { name: string; description: string; module: string }[] = [{ name: feature + ":read", description: read, module }];
    if (write) grants.push({ name: feature + ":write", description: write, module });
    return grants;
  }),
  { name: "dashboard:read", description: "View institutional statistics", module: "Dashboard" },
  { name: "accreditation:read", description: "View accreditation", module: "Accreditation" },
  { name: "accreditation:write", description: "Manage accreditation standards", module: "Accreditation" },
  { name: "settings:read", description: "View system settings", module: "Settings" },
  { name: "settings:write", description: "Manage system settings", module: "Settings" },
  { name: "backups:read", description: "View backups", module: "Backups" },
  { name: "backups:write", description: "Create backups", module: "Backups" },
];

import { requireEmployeeType } from "../../../middleware/employee.middleware";

export const requireTeacher = requireEmployeeType(
  "teacher",
  "ta_lab_instructor",
  "hod"
);

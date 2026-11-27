import { requireEmployeeType } from "../../../middleware/employee.middleware";

export const requireIT = requireEmployeeType("it");

import { requireEmployeeType } from "../../../middleware/employee.middleware";

export const requireAccounts = requireEmployeeType("accounts");

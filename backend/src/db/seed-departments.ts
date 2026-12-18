import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { departments } from "./schema/index";

const DEFAULT_DEPARTMENTS = [
  {
    name: "Computer Science & Engineering",
    code: "CSE",
    description: "Department of Computer Science and Engineering",
  },
  {
    name: "Electrical & Electronic Engineering",
    code: "EEE",
    description: "Department of Electrical and Electronic Engineering",
  },
  {
    name: "Business Administration",
    code: "BBA",
    description: "Department of Business Administration",
  },
  {
    name: "Civil Engineering",
    code: "CE",
    description: "Department of Civil Engineering",
  },
  {
    name: "English & Humanities",
    code: "ENG",
    description: "Department of English and Humanities",
  },
  {
    name: "Mathematics & Natural Sciences",
    code: "MNS",
    description: "Department of Mathematics and Natural Sciences",
  },
];

export async function seedDepartments() {
  console.log("Seeding default departments...");

  for (const dept of DEFAULT_DEPARTMENTS) {
    const existing = await db.query.departments.findFirst({
      where: eq(departments.code, dept.code),
    });

    if (!existing) {
      await db.insert(departments).values(dept);
      console.log(`Created department: ${dept.code} - ${dept.name}`);
    } else {
      console.log(`Department ${dept.code} already exists.`);
    }
  }
}

const isDirectRun = process.argv[1]?.endsWith("seed-departments.ts");
if (isDirectRun) {
  seedDepartments()
    .catch((err) => {
      console.error("Failed to seed departments:", err);
      process.exit(1);
    })
    .finally(async () => {
      await client.end();
    });
}

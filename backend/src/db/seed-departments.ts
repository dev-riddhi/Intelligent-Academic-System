import "dotenv/config";
import { db, client } from "./index";
import { departments } from "./schema/index";

const SEED_DEPARTMENTS = [
  {
    name: "Computer Science & Engineering",
    code: "CSE",
    description: "Department of Computer Science and Software Engineering",
  },
  {
    name: "Electrical & Electronics Engineering",
    code: "EEE",
    description: "Department of Electrical and Electronics Engineering",
  },
  {
    name: "Mechanical Engineering",
    code: "ME",
    description: "Department of Mechanical and Manufacturing Engineering",
  },
  {
    name: "Business Administration",
    code: "BBA",
    description: "School of Business and Management",
  },
];

export async function seedDepartments() {
  console.log("Seeding departments...");
  await db.insert(departments).values(SEED_DEPARTMENTS).onConflictDoNothing();
  const all = await db.select().from(departments);
  console.log(`Departments ready (${all.length} total).`);
  return all;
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

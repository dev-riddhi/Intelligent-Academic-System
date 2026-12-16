import "dotenv/config";
import { client } from "./index";
import { seedRolesAndPermissions } from "./seed-roles";
import { seedDepartments } from "./seed-departments";
import { seedAdmin } from "./seed-admin";
import { seedUsers } from "./seed-users";

async function main() {
  console.log("Starting database seed...");
  await seedRolesAndPermissions();
  await seedDepartments();
  await seedAdmin();
  await seedUsers();
  console.log("All seeds completed successfully.");
}

main()
  .catch((err) => {
    console.error("Database seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await client.end();
  });

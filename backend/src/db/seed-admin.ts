import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { users } from "./schema/index";

export async function seedAdmin() {
  console.log("Seeding default admin user...");
  const passwordHash = await bcrypt.hash("Admin@123", 10);

  const existing = await db.query.users.findFirst({
    where: eq(users.email, "admin@academia.edu"),
  });

  if (!existing) {
    const [created] = await db
      .insert(users)
      .values({
        userName: "admin",
        email: "admin@academia.edu",
        passwordHash,
        userType: "ADMIN",
        isActive: true,
        isVerified: true,
        firstName: "System",
        lastName: "Administrator",
      } as any)
      .returning();
    console.log("Created admin@academia.edu (password: Admin@123)");
    return created;
  }

  console.log("Admin user admin@academia.edu already exists.");
  return existing;
}

const isDirectRun = process.argv[1]?.endsWith("seed-admin.ts");
if (isDirectRun) {
  seedAdmin()
    .catch((err) => {
      console.error("Failed to seed admin:", err);
      process.exit(1);
    })
    .finally(async () => {
      await client.end();
    });
}

import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { env } from "../config/env";
import { users } from "./schema/index";

export async function seedAdmin() {
  console.log("Seeding default admin user...");
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);

  const existing = await db.query.users.findFirst({
    where: eq(users.email, env.ADMIN_EMAIL),
  });

  if (!existing) {
    const [created] = await db
      .insert(users)
      .values({
        userName: env.ADMIN_USERNAME,
        email: env.ADMIN_EMAIL,
        passwordHash,
        userType: "ADMIN",
        isActive: true,
        isVerified: true,
        firstName: env.ADMIN_FIRST_NAME,
        lastName: env.ADMIN_LAST_NAME,
      } as any)
      .returning();
    console.log(`Created ${env.ADMIN_EMAIL}`);
    return created;
  }

  console.log(`Admin user ${env.ADMIN_EMAIL} already exists.`);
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

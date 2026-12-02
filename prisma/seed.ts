import { config } from "dotenv";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../src/lib/auth/crypto";

// Same precedence as Next: .env.local wins over .env.
config({ path: [".env.local", ".env"] });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function upsertUser(
  email: string | undefined,
  password: string | undefined,
  name: string | undefined,
  role: "OWNER" | "STAFF",
) {
  if (!email || !password) {
    console.log(`⏭  Skipping ${role}: SEED_${role}_EMAIL / SEED_${role}_PASSWORD not set.`);
    return;
  }
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name: name ?? role, role, passwordHash, isActive: true },
    create: { email, name: name ?? role, role, passwordHash },
  });
  console.log(`✔  ${role} ${user.email} (${user.id})`);
}

async function main() {
  await upsertUser(
    process.env.SEED_OWNER_EMAIL,
    process.env.SEED_OWNER_PASSWORD,
    process.env.SEED_OWNER_NAME,
    "OWNER",
  );
  await upsertUser(
    process.env.SEED_STAFF_EMAIL,
    process.env.SEED_STAFF_PASSWORD,
    process.env.SEED_STAFF_NAME,
    "STAFF",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

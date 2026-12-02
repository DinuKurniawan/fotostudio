import { execSync } from "node:child_process";

/** Vercel runs `vercel-build` instead of `build`. Migrations are applied only
 *  for production deployments so preview builds never touch the live schema. */
if (process.env.VERCEL_ENV === "production") {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}

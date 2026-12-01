import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const target = ".env.local";
if (existsSync(target)) {
  console.log(".env.local già presente: nessuna modifica.");
  process.exit(0);
}

writeFileSync(
  target,
  [
    "NEXT_PUBLIC_SUPABASE_URL=",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY=",
    "SUPABASE_SERVICE_ROLE_KEY=",
    `TOKEN_ENCRYPTION_KEY=${randomBytes(32).toString("hex")}`,
    "",
  ].join("\n"),
);
console.log("Creato .env.local con TOKEN_ENCRYPTION_KEY generata in locale.");

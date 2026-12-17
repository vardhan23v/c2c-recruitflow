// Demo seed for Postgres mode: npx prisma db seed (requires DATABASE_URL).
// The Next.js demo runs without a database using lib/seed.ts instead.
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  await prisma.candidate.createMany({ data: [
    { fullName: "Arjun Mehta", email: "arjun.mehta@email.com", location: "Dallas, TX", workAuth: "H1B (EAD)", primaryTech: "Java", secondaryTechs: ["Spring Boot", "Kafka", "PostgreSQL"], targetRoles: ["Java Developer"] },
    { fullName: "Sofia Bennett", email: "sofia.bennett@email.com", location: "Austin, TX", workAuth: "US Citizen", primaryTech: "Java", secondaryTechs: ["Spring Boot", "Docker"], targetRoles: ["Java Developer"] },
  ]});
  console.log("Seeded candidates");
}
main().then(() => prisma.$disconnect()).catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });

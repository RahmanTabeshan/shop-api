import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { env } from "./env.js";

// Configure optimized PostgreSQL connection pool and Prisma 7 driver adapter
export const pool = new pg.Pool({
    connectionString: env.databaseUrl,
    max: 20, // High-performance pool sizing
    idleTimeoutMillis: 30000, // Evict idle clients after 30s
    connectionTimeoutMillis: 5000, // Fail fast after 5s if DB is unreachable
});
const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });

export default prisma;

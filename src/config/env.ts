import "dotenv/config";
import { z } from "zod";

const emptyToUndefined = (value: unknown): unknown => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
};

const normalizeBaseUrl = (value: string | undefined): string => {
    if (!value) return "";
    return (value.startsWith("/") ? value : `/${value}`).replace(/\/+$/, "");
};

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    BASE_URL: z.preprocess(emptyToUndefined, z.string().optional()).transform(normalizeBaseUrl),

    DATABASE_USER: z.string().trim().min(1, "DATABASE_USER is required"),
    DATABASE_PASS: z.string().default(""),
    DATABASE_HOST: z.string().trim().min(1).default("localhost"),
    DATABASE_PORT: z.coerce.number().int().positive().default(5432),
    DATABASE_NAME: z.string().trim().min(1, "DATABASE_NAME is required"),

    JWT_SECRET: z.string().trim().min(1, "JWT_SECRET is required"),
    JWT_EXPIRES_IN: z.string().trim().min(1).default("7d"),
    COOKIE_SECRET: z.string().trim().min(1, "COOKIE_SECRET is required"),
    COOKIE_DOMAIN: z.preprocess(emptyToUndefined, z.string().optional()),

    ALLOWED_ORIGINS: z
        .string()
        .default("")
        .transform((val) =>
            val
                .split(",")
                .map((origin) => origin.trim().replace(/\/$/, ""))
                .filter(Boolean),
        ),
}).superRefine((data, ctx) => {
    if (data.NODE_ENV === "production") {
        if (data.JWT_SECRET.length < 32) {
            ctx.addIssue({
                code: "custom",
                path: ["JWT_SECRET"],
                message: "JWT_SECRET must be at least 32 characters in production",
            });
        }
        if (data.COOKIE_SECRET.length < 32) {
            ctx.addIssue({
                code: "custom",
                path: ["COOKIE_SECRET"],
                message: "COOKIE_SECRET must be at least 32 characters in production",
            });
        }
    }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error("❌ Invalid environment variables:");
    for (const issue of parsed.error.issues) {
        console.error(`  - ${issue.path.join(".") || "env"}: ${issue.message}`);
    }
    process.exit(1);
}

const data = parsed.data;

export const env = {
    ...data,
    isProduction: data.NODE_ENV === "production",
    isDevelopment: data.NODE_ENV === "development",
    databaseUrl: `postgresql://${encodeURIComponent(data.DATABASE_USER)}:${encodeURIComponent(data.DATABASE_PASS)}@${encodeURIComponent(data.DATABASE_HOST)}:${data.DATABASE_PORT}/${encodeURIComponent(data.DATABASE_NAME)}`,
} as const;

export default env;

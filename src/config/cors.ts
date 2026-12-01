import type { CorsOptions } from "cors";
import { forbidden } from "../errors/app-error.js";
import { env } from "./env.js";

/**
 * Enterprise Production-Ready CORS Options
 */
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // 1. In development mode, permit all incoming origins
    if (env.isDevelopment) {
      return callback(null, true);
    }

    // 2. Permit non-browser server-to-server or API client requests (where origin is undefined)
    if (!origin) {
      return callback(null, true);
    }

    // 3. In production mode, strictly validate against ALLOWED_ORIGINS whitelist
    const normalizedOrigin = origin.replace(/\/$/, "");

    if (env.ALLOWED_ORIGINS.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(
      forbidden(`CORS policy violation: Origin '${origin}' is not allowed by policy`)
    );
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  exposedHeaders: ["Set-Cookie"],
  maxAge: 86400, // Caches Preflight OPTIONS response for up to 24 hours in the browser
  optionsSuccessStatus: 204, // 204 No Content for clean preflight responses
};

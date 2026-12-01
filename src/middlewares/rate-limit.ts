import crypto from "node:crypto";
import type { CookieOptions, NextFunction, Request, Response } from "express";
import rateLimit, {
    ipKeyGenerator,
    type Options,
    type RateLimitRequestHandler,
} from "express-rate-limit";
import { env } from "../config/env.js";

export const COOKIE_DEVICE_ID = "device_id";
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

const getDeviceCookieOptions = (): CookieOptions => ({
    signed: true,
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR_MS,
    ...(env.isProduction && env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
});

/**
 * Issues a signed HttpOnly device_id cookie if the client does not already have one
 */
export const ensureDeviceCookie = (
    req: Request,
    res: Response,
    next: NextFunction,
): void => {
    const existingDeviceId = req.signedCookies?.[COOKIE_DEVICE_ID];
    if (typeof existingDeviceId !== "string" || existingDeviceId.length === 0) {
        const deviceId = crypto.randomUUID();
        res.cookie(COOKIE_DEVICE_ID, deviceId, getDeviceCookieOptions());
    }
    next();
};

const getNormalizedClientIp = (req: Request): string =>
    ipKeyGenerator(req.ip || "127.0.0.1");

const createOtpLimiter = (config: {
    limit: number;
    identifier: string;
    message: string;
    keyGenerator: Options["keyGenerator"];
}): RateLimitRequestHandler =>
    rateLimit({
        windowMs: FIFTEEN_MINUTES_MS,
        limit: config.limit,
        identifier: config.identifier,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        statusCode: 429,
        keyGenerator: config.keyGenerator,
        message: {
            success: false,
            statusCode: 429,
            message: config.message,
        },
        handler: (_req, res, _next, options) => {
            res.status(options.statusCode).json(options.message);
        },
    });

/**
 * Per-device OTP send rate limiter: max 5 OTP requests per 15 minutes per signed device_id cookie
 * (Falls back to normalized IP if the client did not present a signed device_id cookie)
 */
export const otpDeviceLimiter = createOtpLimiter({
    limit: 5,
    identifier: "otp-device-limiter",
    message:
        "تعداد درخواست‌های ارسال کد تأیید از این دستگاه بیش از حد مجاز است (حداکثر ۵ درخواست در ۱۵ دقیقه). لطفاً ۱۵ دقیقه دیگر تلاش فرمایید",
    keyGenerator: (req) => {
        const deviceId = req.signedCookies?.[COOKIE_DEVICE_ID];
        if (typeof deviceId === "string" && deviceId.length > 0) {
            return `device:${deviceId}`;
        }
        return `ip:${getNormalizedClientIp(req)}`;
    },
});

/**
 * Protective IP ceiling for OTP endpoints: mitigates cookie deletion or cookie-less script abuse
 */
export const otpIpLimiter = createOtpLimiter({
    limit: 50,
    identifier: "otp-ip-limiter",
    message:
        "تعداد درخواست‌های ارسال کد تأیید از این شبکه بیش از حد مجاز است. لطفاً ۱۵ دقیقه دیگر تلاش فرمایید",
    keyGenerator: (req) => getNormalizedClientIp(req),
});

export const otpLimiters = [otpIpLimiter, otpDeviceLimiter];

export default otpLimiters;

import type { NextFunction, Request, Response } from "express";
import { unauthorized } from "../../errors/app-error.js";
import { clearUserCookies, setUserCookies } from "./auth.utils.js";
import {
    changePassword,
    getCurrentUser,
    loginWithPassword,
    sendChangePasswordOtp,
    sendOtp,
    setPassword,
    verifyOtp,
} from "./auth.service.js";
import type {
    ChangePasswordDto,
    LoginPasswordDto,
    SendOtpDto,
    SetPasswordDto,
    VerifyOtpDto,
} from "./auth.types.js";

const requireAuthenticatedUserId = (req: Request, message: string): string => {
    const userId = req.user?.id;
    if (!userId) {
        throw unauthorized(message);
    }
    return userId;
};

/**
 * Functional Request Handler: POST /auth/login-password
 */
export const loginPasswordHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const payload = req.body as LoginPasswordDto;
        const { user, token } = await loginWithPassword(payload);
        setUserCookies(res, token);

        res.status(200).json({
            success: true,
            message: "ورود با رمز عبور با موفقیت انجام شد",
            data: { user },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: POST /auth/send-otp
 */
export const sendOtpHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const payload = req.body as SendOtpDto;
        const { message, ...data } = await sendOtp(payload);

        res.status(200).json({
            success: true,
            message,
            data,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: POST /auth/verify-otp
 */
export const verifyOtpHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const payload = req.body as VerifyOtpDto;
        const { user, token } = await verifyOtp(payload);
        setUserCookies(res, token);

        res.status(200).json({
            success: true,
            message: "کد تأیید با موفقیت بررسی شد و ورود انجام شد",
            data: { user },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: POST /auth/set-password
 */
export const setPasswordHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const payload = req.body as SetPasswordDto;
        const userId = requireAuthenticatedUserId(
            req,
            "برای ثبت یا تغییر رمز عبور ابتدا باید وارد حساب کاربری خود شوید",
        );

        const result = await setPassword(userId, payload);

        res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: POST /auth/change-password/send-otp
 */
export const sendChangePasswordOtpHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const userId = requireAuthenticatedUserId(
            req,
            "برای تغییر رمز عبور ابتدا باید وارد حساب کاربری خود شوید",
        );

        const { message, ...data } = await sendChangePasswordOtp(userId);

        res.status(200).json({
            success: true,
            message,
            data,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: POST /auth/change-password
 */
export const changePasswordHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const payload = req.body as ChangePasswordDto;
        const userId = requireAuthenticatedUserId(
            req,
            "برای تغییر رمز عبور ابتدا باید وارد حساب کاربری خود شوید",
        );

        const result = await changePassword(userId, payload);

        res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: POST /auth/logout
 */
export const logoutHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        clearUserCookies(res);

        res.status(200).json({
            success: true,
            message: "با موفقیت از حساب کاربری خارج شدید",
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Functional Request Handler: GET /auth/me
 */
export const meHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const userId = requireAuthenticatedUserId(req, "احراز هویت انجام نشده است");

        const user = await getCurrentUser(userId);

        res.status(200).json({
            success: true,
            message: "اطلاعات حساب کاربر جاری",
            data: { user },
        });
    } catch (error) {
        next(error);
    }
};

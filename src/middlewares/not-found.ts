import type { Request, Response } from "express";

export const notFoundHandler = (_req: Request, res: Response): void => {
    res.status(404).json({
        success: false,
        statusCode: 404,
        message: "صفحه مورد نظر یافت نشد",
    });
};

export default notFoundHandler;
import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { corsOptions } from "../config/cors.js";
import { env } from "../config/env.js";

export const applyMiddlewares = (app: Express): void => {
    app.use(helmet());
    app.use(cors(corsOptions));
    app.use(cookieParser(env.COOKIE_SECRET));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
};

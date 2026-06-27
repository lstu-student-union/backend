import {ErrorRequestHandler} from "express";
import {HttpError} from "../errors/HttpError";
import {StatusCodes} from "http-status-codes";

export const errorMiddleware: ErrorRequestHandler = (
    error,
    req,
    res,
    next
) => {

    if (res.headersSent) {
        return next(error);
    }
    
    if (error instanceof HttpError) {
        return res.status(error.statusCode).json({
            message: error.message,
        })
    }

    console.error("[Unhandled Error]:", error)

    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: "Внутренняя ошибка сервера"
    });
}
import {RequestHandler} from "express";
import {AuthenticatedRequest} from "./Auth.guard";
import {StatusCodes} from "http-status-codes";
import {student_role} from "../../../generated/prisma/enums";

export const adminGuard: RequestHandler = (
    req: AuthenticatedRequest,
    res,
    next
) => {
    if (!req.user) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
            message: "Пользователь не идентифицирован"
        })
    }

    if (req.user.role !== student_role.admin) {
        return res.status(StatusCodes.FORBIDDEN).json({
            message: "Доступ запрещен: недостаточно прав"
        })
    }

    return next();
}